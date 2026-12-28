import { logger } from "@common/utilities/logging/logger.ts";
import type { DatabaseNotes } from "@common/utilities/storage/database.ts";
import { DEFAULT_STORAGE, getDefaultStorage } from "@common/utilities/storage/default-database.ts";
import { createIndexedDBStore } from "@common/utilities/storage/idb.ts";
import { browser } from "wxt/browser";

const store = createIndexedDBStore("tt-notes", "notes", 1);

const SIDEBAR_KEY = "sidebar";
const PROFILE_PREFIX = "profile:";

export const NOTES_VERSION_KEY = "notesVersion";
export const FALLBACK_NOTES_KEY = "notes-fallback";

type StoredNote = DatabaseNotes["sidebar"];

interface StoredNoteEntry {
	key: string;
	notes: StoredNote;
}

let notesVersionCounter = 0;

/** Note records that were dropped because they could not be read. */
let unreadableNotes: string[] = [];

export async function bumpNotesVersion(): Promise<void> {
	await browser.storage.local.set({ [NOTES_VERSION_KEY]: `${Date.now()}-${++notesVersionCounter}` });
}

function flattenNotes(notes: DatabaseNotes): Map<string, StoredNote> {
	const entries = new Map<string, StoredNote>([[SIDEBAR_KEY, notes.sidebar]]);
	for (const [userId, note] of Object.entries(notes.profile)) {
		entries.set(`${PROFILE_PREFIX}${userId}`, note);
	}
	return entries;
}

export function toNotes(entries: StoredNoteEntry[]): DatabaseNotes {
	const notes = getDefaultStorage({ notes: DEFAULT_STORAGE.notes }).notes as DatabaseNotes;
	notes.profile = {};

	for (const { key, notes: note } of entries) {
		if (key === SIDEBAR_KEY) notes.sidebar = note;
		else if (key.startsWith(PROFILE_PREFIX)) notes.profile[key.slice(PROFILE_PREFIX.length)] = note;
	}

	return notes;
}

function sameNote(left: StoredNote | undefined, right: StoredNote): boolean {
	return left?.text === right.text && left?.height === right.height;
}

export function planNoteChanges(existing: StoredNoteEntry[], notes: DatabaseNotes) {
	const entries = flattenNotes(notes);
	const existingNotes = new Map(existing.map(({ key, notes: note }) => [key, note]));

	const updates = Array.from(entries)
		.filter(([key, note]) => !sameNote(existingNotes.get(key), note))
		.map(([key, notes]) => ({ key, notes }) satisfies StoredNoteEntry);
	const removals = Array.from(existingNotes.keys()).filter((key) => !entries.has(key));

	return { updates, removals };
}

export async function getNotes(): Promise<DatabaseNotes | undefined> {
	try {
		const entries = await store.run("readonly", (notesStore) => notesStore.getAll() as IDBRequest<StoredNoteEntry[]>);
		if (entries.length) return toNotes(entries);
	} catch {
		return await recoverNotes();
	}

	return await fallbackNotes();
}

async function fallbackNotes(): Promise<DatabaseNotes | undefined> {
	return (await browser.storage.local.get(FALLBACK_NOTES_KEY))[FALLBACK_NOTES_KEY] as DatabaseNotes | undefined;
}

/**
 * A single corrupt record fails the whole read, so the records are read one by one and the database is rebuilt without the dead ones.
 */
async function recoverNotes(): Promise<DatabaseNotes | undefined> {
	if (!store.isAvailable) return await fallbackNotes();

	unreadableNotes = [];

	let entries: StoredNoteEntry[];
	try {
		const keys = await store.run("readonly", (notesStore) => notesStore.getAllKeys() as IDBRequest<IDBValidKey[]>);

		entries = [];
		for (const key of keys) {
			try {
				const record = await store.run("readonly", (notesStore) => notesStore.get(key) as IDBRequest<StoredNoteEntry | undefined>);
				if (record) entries.push(record);
				else unreadableNotes.push(String(key));
			} catch {
				unreadableNotes.push(String(key));
			}
		}
	} catch {
		await store.destroy();
		return await fallbackNotes();
	}

	if (unreadableNotes.length) {
		logger.warn(`Discarded unreadable notes: ${unreadableNotes.join(", ")}`);

		try {
			await store.destroy();
			await setNotes(toNotes(entries));
		} catch {
			// The readable notes are still returned; the dead records stay on disk until the next successful write.
		}
	}

	return entries.length ? toNotes(entries) : await fallbackNotes();
}

export async function setNotes(notes: DatabaseNotes): Promise<void> {
	try {
		await store.run("readwrite", (notesStore) => {
			const request = notesStore.getAll() as IDBRequest<StoredNoteEntry[]>;
			request.addEventListener("success", () => {
				const { updates, removals } = planNoteChanges(request.result, notes);

				for (const { key, notes: note } of updates) notesStore.put({ key, notes: note }, key);
				for (const key of removals) notesStore.delete(key);
			});

			return request;
		});
	} catch (error) {
		if (store.isAvailable) throw error;
		await browser.storage.local.set({ [FALLBACK_NOTES_KEY]: notes });
	}
}

export async function removeNotes(): Promise<void> {
	try {
		await store.run("readwrite", (notesStore) => notesStore.clear());
	} catch (error) {
		if (store.isAvailable) throw error;
	}

	await browser.storage.local.remove(FALLBACK_NOTES_KEY);
}
