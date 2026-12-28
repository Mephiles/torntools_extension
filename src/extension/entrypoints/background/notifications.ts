import { hasInteractionSupport, hasSilentSupport } from "@common/utilities/compatibility/browser.ts";
import { ttStorage } from "@common/utilities/context.ts";
import { logger } from "@common/utilities/logging/logger.ts";
import { isMuteActive } from "@common/utilities/notification-mute.ts";
import { ttCache } from "@common/utilities/storage/cache.ts";
import { setNotificationHistory, settings } from "@common/utilities/storage/database.ts";
import type { TTFullNotification, TTNotification } from "@common/utilities/storage/default-database.ts";
import { isSpeechSynthesisAvailable, sleep, speakText, TO_MILLIS, noop } from "@common/utilities/utilities.ts";
import type { OffscreenMessage } from "@extension/entrypoints/offscreen/offscreen.ts";

class AudioPlayer {
	private _src = "";
	private _volume = 0;
	private audio: HTMLAudioElement | undefined;

	set src(src: string) {
		this._src = src;
	}

	set volume(volume: number) {
		this._volume = volume;
	}

	async play() {
		if (!this._src) throw new Error("No sound src set.");

		if (typeof Audio !== "undefined") {
			if (!this.audio) this.audio = new Audio(this._src);
			else if (this.audio.src !== this._src) this.audio.src = this._src;

			this.audio.volume = this._volume;
			this.audio.currentTime = 0;

			void this.audio.play();

			return;
		}

		try {
			await setupAudioPlayerDocument();

			await browser.runtime.sendMessage({
				offscreen: "audio",
				src: this._src,
				volume: this._volume,
			} satisfies OffscreenMessage);
		} catch {
			// Offscreen document may have been destroyed by the browser.
			logger.to("local").warn("Audio playback unavailable (offscreen document not ready).");
		}
	}

	async pause() {
		this.audio?.pause();
	}
}

let creatingOffscreen: Promise<void> | null = null;

async function setupAudioPlayerDocument() {
	const existingContexts = await browser.runtime.getContexts({ contextTypes: ["OFFSCREEN_DOCUMENT"] });
	if (existingContexts.length > 0) return;

	if (!creatingOffscreen) {
		creatingOffscreen = browser.offscreen.createDocument({
			url: "/offscreen.html",
			reasons: ["AUDIO_PLAYBACK"],
			justification: "To play notification alert sound and TTS.",
		});

		await creatingOffscreen;
		creatingOffscreen = null;
	} else {
		await creatingOffscreen;
	}
}

const notificationPlayer = new AudioPlayer();
export const notificationTestPlayer = new AudioPlayer();

let notificationSound: string | undefined, notificationWorker: ServiceWorkerRegistration | undefined;

let backoffUntil = 0;
const backoffQueue: TTFullNotification[] = [];
let backoffTimer: ReturnType<typeof setTimeout> | null = null;

export function initializeBackoff(durationMs = TO_MILLIS.SECONDS * 3) {
	backoffUntil = Date.now() + durationMs;

	if (backoffTimer) clearTimeout(backoffTimer);
	backoffTimer = setTimeout(() => {
		void drainStartupQueue();
	}, durationMs);
}

export async function dispatchNotification(notification: TTFullNotification) {
	if (Date.now() < backoffUntil) {
		backoffQueue.push(notification);
		return;
	}

	await notifyUser(notification.title, notification.message, notification.url);
	notification.seen = true;
	await storeNotification(notification);
}

export async function drainStartupQueue(): Promise<void> {
	backoffUntil = 0;
	if (backoffTimer) {
		clearTimeout(backoffTimer);
		backoffTimer = null;
	}

	for (const notification of backoffQueue) {
		await notifyUser(notification.title, notification.message, notification.url);
		notification.seen = true;
		await storeNotification(notification);

		await sleep(250);
	}
}

export async function cleanupNotifications() {
	await ttStorage.update("notifications", (notifications) => {
		for (const notifs of Object.values(notifications)) {
			for (const key in notifs) {
				const notification: TTNotification = notifs[key];
				if ("combined" in notification) continue;

				if (Date.now() - notification.date > 3 * TO_MILLIS.DAYS) {
					delete notifs[key];
				}
			}
		}
	});
}

async function notifyUser(title: string, message: string, url?: string) {
	if (isMuteActive(settings.notifications.mutedUntil)) return;

	await setupSoundPlayer();

	const icon = browser.runtime.getURL("/images/icon_128.png");
	const requireInteraction = hasInteractionSupport() && settings.notifications.requireInteraction;
	const silent = hasSilentSupport() && notificationSound !== "default";

	if (settings.notifications.tts) {
		readMessage(title + message)
			.then(noop)
			.catch(logger.error);
	}

	try {
		await notifyNative();
	} catch (errorNative) {
		try {
			await notifyService();
		} catch (errorService) {
			logger.error("Failed to send notification.", { native: errorNative, service: errorService });
		}
	}

	async function setupSoundPlayer() {
		if (notificationSound !== settings.notifications.sound) {
			const sound = getNotificationSound(settings.notifications.sound);

			if (sound) {
				notificationPlayer.src = sound;
			}

			notificationSound = settings.notifications.sound;
		}
		notificationPlayer.volume = settings.notifications.volume / 100;
	}

	async function notifyNative() {
		const options: any = { type: "basic", iconUrl: icon, title, message };
		if (silent) options.silent = true;
		if (requireInteraction) options.requireInteraction = true;
		const id = await browser.notifications.create(options);

		if (notificationSound !== "default" && notificationSound !== "mute") notificationPlayer.play().catch(logger.error);

		if (settings.notifications.link) {
			const relation: NotificationRelation = { link: url };

			ttCache.set({ [id]: relation }, TO_MILLIS.DAYS * 3, "notification-relations");
		}
	}

	async function notifyService() {
		const options: any = {
			icon,
			body: message,
			requireInteraction,
			data: { settings: {} },
		};
		if (silent) options.silent = true;

		if (settings.notifications.link) {
			options.data.link = url;
		}

		if (!notificationWorker) {
			// Set up the service worker.
			await navigator.serviceWorker.register("scripts/service-worker.js").then(async (registration) => {
				notificationWorker = registration;
				await registration.update();
			});
		}

		const worker = notificationWorker;
		if (!worker) throw new Error("Notification worker could not be set up.");

		// Send the actual notification.
		await new Promise<void>((resolve, reject) => {
			worker
				.showNotification(title, options)
				.then(() => {
					if (notificationSound !== "default" && notificationSound !== "mute") notificationPlayer.play().catch(logger.error);

					resolve();
				})
				.catch((error) => reject(error));
		});
	}

	async function readMessage(text: string) {
		// Has TTS
		if (isSpeechSynthesisAvailable()) {
			await speakText(text, {
				volume: settings.notifications.volume / 100,
				voice: settings.notifications.ttsVoice,
				rate: settings.notifications.ttsRate,
			});
		} else {
			// Offscreen documents
			await setupAudioPlayerDocument();

			await browser.runtime.sendMessage({
				offscreen: "tts",
				text: text,
				volume: settings.notifications.volume / 100,
				voice: settings.notifications.ttsVoice,
				rate: settings.notifications.ttsRate,
			} satisfies OffscreenMessage);
		}
	}
}

export interface NotificationRelation {
	link: string | undefined;
}

async function storeNotification(notification: TTNotification) {
	if ("combined" in notification) {
		logger.warn("Trying to save a combined notification.", notification);
		return;
	}
	if (!notification.title || !notification.message || !notification.date) {
		logger.warn("Trying to save a notification without title, message or date.", notification);
		return;
	}

	await ttStorage.update("notificationHistory", (history) => {
		history.splice(0, 0, notification);
		history.splice(100);
		setNotificationHistory(history);
	});
}

export function getNotificationSound(type: string, allowDefault = false): string | null {
	switch (type) {
		case "1":
		case "2":
		case "3":
		case "4":
		case "5":
			return browser.runtime.getURL(`/audio/notification${type}.mp3`);
		case "custom":
			return settings.notifications.soundCustom;
		default:
			return allowDefault ? getNotificationSound("1") : null;
	}
}

export function newNotification(title: string, message: string, link?: string): TTFullNotification {
	return {
		title: `TornTools - ${title}`,
		message,
		url: link,
		date: Date.now(),
	};
}
