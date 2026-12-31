<script lang="ts">
	import Container from "@common/utilities/dom/components/container/container.svelte";
	import IconPicker from "@common/utilities/dom/components/icon-picker/icon-picker.svelte";
	import type { DatabaseApi, DatabaseSettings } from "@common/utilities/storage/database.ts";
	import { getPreferenceValue } from "@common/utilities/storage/preference-storage.ts";
	import type { PreferenceStoragePath } from "@common/utilities/storage/preference-storage.ts";
	import { TORNTOOLS_PRIVACY_POLICY } from "@common/utilities/torn.ts";
	import type { RegisteredScript, SettingControlType, SettingsManifestEntry } from "@userscripts/settings/settings-manifest.ts";
	import { buildSettingsLayout } from "@userscripts/settings/settings-sections.ts";
	import {
		deleteSharedPreference,
		forgetScript,
		getEffectiveApi,
		getEffectiveSettings,
		getRegisteredScripts,
		updateSharedPreference,
	} from "@userscripts/settings/shared-settings.ts";
	import { isPDA } from "@userscripts/utils/script-utils.ts";
	import ChatHighlights from "./chat-highlights.svelte";
	import { FORMATTING__DATE, FORMATTING__TCT, FORMATTING__TIME } from "./common-settings-entries.ts";
	import RaceCarTracks from "./race-car-tracks.svelte";
	import ValueList from "./value-list.svelte";
	import styles from "./settings-page.module.css";

	const FORMATTING_ENTRIES = [FORMATTING__DATE, FORMATTING__TIME, FORMATTING__TCT];

	let scripts = $state<RegisteredScript[]>(getRegisteredScripts());
	let settings = $state<DatabaseSettings>(getEffectiveSettings());
	let api = $state<DatabaseApi>(getEffectiveApi());
	let error = $state<string | null>(null);

	const layout = $derived(buildSettingsLayout(scripts));
	const pda = isPDA();

	function valueFor(path: PreferenceStoragePath) {
		return getPreferenceValue({ settings, api }, path);
	}

	function controlType(entry: SettingsManifestEntry, value: unknown): SettingControlType {
		if (entry.type) return entry.type;
		if (entry.options?.length) return "select";
		if (typeof value === "boolean") return "switch";
		if (typeof value === "number") return "number";
		return "text";
	}

	async function setValue(path: PreferenceStoragePath, value: unknown) {
		error = null;

		try {
			await updateSharedPreference(path, value);
			settings = getEffectiveSettings();
			api = getEffectiveApi();
		} catch (reason) {
			error = reason instanceof Error ? reason.message : "Could not save the setting.";
		}
	}

	function toggleOption(path: PreferenceStoragePath, current: unknown, option: string, checked: boolean) {
		const values = Array.isArray(current) ? current : [];
		const next = checked ? [...values.filter((value) => value !== option), option] : values.filter((value) => value !== option);

		void setValue(path, next);
	}

	async function setTrackCar(trackId: number, carId: number | null) {
		error = null;

		try {
			if (carId === null) await deleteSharedPreference("settings.pages.racing.trackCars", String(trackId));
			else await updateSharedPreference("settings.pages.racing.trackCars", { [trackId]: carId });

			settings = getEffectiveSettings();
			api = getEffectiveApi();
		} catch (reason) {
			error = reason instanceof Error ? reason.message : "Could not save the setting.";
		}
	}

	function forget(script: RegisteredScript) {
		forgetScript(script.id);
		scripts = getRegisteredScripts();
	}
</script>

{#snippet control(entry: SettingsManifestEntry, note: string | undefined)}
	{@const value = valueFor(entry.path)}
	{@const type = controlType(entry, value)}
	{@const id = entry.path.replaceAll(".", "-")}

	{#if type === "race-cars"}
		<div class={styles.row}>
			<div class={styles.copy}>
				<div class={styles.label}>{entry.label}</div>
				{#if entry.description}
					<div class={styles.description}>{entry.description}</div>
				{/if}
				{#if note}
					<div class={styles.description}>{note}</div>
				{/if}
			</div>
		</div>
		<RaceCarTracks value={(value ?? {}) as Record<number, number>} onchange={(trackId, carId) => void setTrackCar(trackId, carId)} />
	{:else}
		<div class={type === "icons" || type === "highlights" || type === "list" || type === "checkboxes" ? `${styles.row} ${styles.rowStacked}` : styles.row}>
			<div class={styles.copy}>
				{#if type === "icons" || type === "highlights" || type === "list" || type === "checkboxes"}
					<div class={styles.label}>{entry.label}</div>
				{:else}
					<label class={styles.label} for={id}>{entry.label}</label>
				{/if}
				{#if entry.description}
					<div class={styles.description}>{entry.description}</div>
				{/if}
				{#if note}
					<div class={styles.description}>{note}</div>
				{/if}
			</div>

			{#if type === "switch"}
				<input
					{id}
					class={styles.switch}
					type="checkbox"
					checked={Boolean(value)}
					onchange={(event) => void setValue(entry.path, event.currentTarget.checked)}
				/>
			{:else if type === "number"}
				<input
					{id}
					class={styles.input}
					type="number"
					step="any"
					value={value ?? ""}
					onchange={(event) => {
						const raw = event.currentTarget.value.trim();
						const parsed = raw === "" ? 0 : Number(raw);
						if (!Number.isNaN(parsed)) void setValue(entry.path, parsed);
					}}
				/>
			{:else if type === "icons"}
				<IconPicker value={Array.isArray(value) ? value : []} onchange={(next) => void setValue(entry.path, next)} />
			{:else if type === "highlights"}
				<ChatHighlights value={Array.isArray(value) ? value : []} onchange={(next) => void setValue(entry.path, next)} />
			{:else if type === "list"}
				<ValueList value={Array.isArray(value) ? value : []} onchange={(next) => void setValue(entry.path, next)} />
			{:else if type === "checkboxes"}
				<div class={styles.checks}>
					{#each entry.options ?? [] as option (option.value)}
						<label class={styles.check}>
							<input
								class={styles.switch}
								type="checkbox"
								checked={Array.isArray(value) && value.includes(option.value)}
								disabled={option.disabled}
								onchange={(event) => toggleOption(entry.path, value, option.value, event.currentTarget.checked)}
							/>
							<span>{option.label}</span>
						</label>
					{/each}
				</div>
			{:else if type === "select"}
				<select {id} class={styles.input} onchange={(event) => void setValue(entry.path, event.currentTarget.value)}>
					{#each entry.options ?? [] as option (option.value)}
						<option value={option.value} selected={option.value === String(value ?? "")} disabled={option.disabled}>{option.label}</option>
					{/each}
				</select>
			{:else}
				<input
					{id}
					class={styles.input}
					type="text"
					autocomplete="off"
					value={String(value ?? "")}
					onchange={(event) => void setValue(entry.path, event.currentTarget.value)}
				/>
			{/if}
		</div>
	{/if}
{/snippet}

<Container title="TornTools - Userscript Settings">
	<div class={styles.settings}>
		<p class={styles.subtitle}>Settings for the TornTools userscripts you have installed. A script appears here after it has run in the last 14 days.</p>

		<p class={styles.subtitle}>
			<a href={TORNTOOLS_PRIVACY_POLICY} target="_blank" rel="noopener noreferrer">Privacy policy</a>
		</p>

		{#if error}
			<p class={styles.error}>{error}</p>
		{/if}

		<details class={styles.section} open>
			<summary class={styles.summary}>
				<span>Connections</span>
			</summary>

			<div class={styles.rows}>
				<div class={styles.row}>
					<div class={styles.copy}>
						{#if pda}
							<div class={styles.label}>Torn API key</div>
						{:else}
							<label class={styles.label} for="tt-userscript-api-key">Torn API key</label>
						{/if}
						{#if pda}
							<div class={styles.description}>Provided by Torn PDA.</div>
						{:else}
							<div class={styles.description}>Shared by all TornTools userscripts that use an API key. Use a Limited Access key.</div>
						{/if}
					</div>

					{#if !pda}
						<input
							id="tt-userscript-api-key"
							class={styles.input}
							type="text"
							autocomplete="off"
							value={api.torn.key ?? ""}
							onchange={(event) => void setValue("api.torn.key", event.currentTarget.value)}
						/>
					{/if}
				</div>

				<div class={styles.row}>
					<div class={styles.copy}>
						<label class={styles.label} for="tt-userscript-api-comment">API call comment</label>
						<div class={styles.description}>Sent with Torn API requests made by userscripts. Leave blank to send no comment.</div>
					</div>

					<input
						id="tt-userscript-api-comment"
						class={styles.input}
						type="text"
						autocomplete="off"
						value={settings.apiUsage.comment ?? ""}
						onchange={(event) => void setValue("settings.apiUsage.comment", event.currentTarget.value)}
					/>
				</div>
			</div>
		</details>

		<details class={styles.section} open>
			<summary class={styles.summary}>
				<span>Formatting</span>
			</summary>

			<div class={styles.rows}>
				{#each FORMATTING_ENTRIES as entry (entry.path)}
					{@render control(entry, undefined)}
				{/each}
			</div>
		</details>

		{#if layout.shared.length > 0}
			<details class={styles.section} open>
				<summary class={styles.summary}><span>Shared</span></summary>

				<div class={styles.rows}>
					{#each layout.shared as item (item.entry.path)}
						{@render control(item.entry, `Used by ${item.scripts.join(", ")}`)}
					{/each}
				</div>
			</details>
		{/if}

		{#each layout.scripts as section (section.script.id)}
			<details class={styles.section}>
				<summary class={styles.summary}>
					<span>{section.script.name}</span>
					<button
						class={styles.forget}
						type="button"
						title="Remove this script from the list. It reappears the next time it runs."
						onclick={(event) => {
							event.preventDefault();
							event.stopPropagation();
							forget(section.script);
						}}
					>
						Forget
					</button>
				</summary>

				<div class={styles.rows}>
					{#each section.entries as entry (entry.path)}
						{@render control(entry, undefined)}
					{/each}
				</div>
			</details>
		{/each}

		{#if layout.shared.length === 0 && layout.scripts.length === 0}
			<p class={styles.empty}>No configurable userscript settings found yet. A script appears here after it runs and exposes at least one setting.</p>
		{/if}
	</div>
</Container>
