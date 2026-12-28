import "./profile-box.css";
import { fetchData } from "@common/utilities/connections/api-fetcher.ts";
import { hasAPIData } from "@common/utilities/connections/api.ts";
import { ttStorage } from "@common/utilities/context.ts";
import { createContainer } from "@common/utilities/dom/containers.ts";
import { elementBuilder, isHTMLElement, showLoadingPlaceholder } from "@common/utilities/dom/dom.ts";
import { createCheckbox } from "@common/utilities/dom/elements/checkbox/checkbox.ts";
import { createTable, stringCellRenderer } from "@common/utilities/dom/elements/table/table.ts";
import { createTextbox } from "@common/utilities/dom/elements/textbox/textbox.ts";
import { findAllElements, findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { EVENT_CHANNELS, triggerCustomListener } from "@common/utilities/events.ts";
import { formatNumber } from "@common/utilities/formatting.ts";
import { PHBoldArrowClockwise, PHFillArrowsOutCardinal, PHFillGear } from "@common/utilities/icons/phosphor-icons.ts";
import { logger } from "@common/utilities/logging/logger.ts";
import { ttCache } from "@common/utilities/storage/cache.ts";
import { attackHistory, filters, settings, stakeouts, userdata } from "@common/utilities/storage/database.ts";
import type { StakeoutData } from "@common/utilities/storage/default-database.ts";
import { getPageStatus, isOwnProfile, millisToNewDay } from "@common/utilities/torn.ts";
import { noop, pushUniqueById } from "@common/utilities/utilities.ts";
import { Feature } from "@features/feature.ts";
import { STATS } from "@features/profile-box/stats-list.ts";
import SortableJS from "sortablejs";
import type { UserHofResponse, UserLastActionStatusEnum, UserPersonalStatsFull } from "tornapi-typescript";
import { performSpy } from "./spy-performer.ts";

function numberCellRenderer(value: StatValue | { relative: StatValue; value: StatValue }) {
	let node: Node;
	if (typeof value === "object") {
		const isRelative = filters.profile.relative;

		const actualValue = isRelative ? value.relative : value.value;
		const forceOperation = isRelative;

		const options = { forceOperation };
		node = elementBuilder({
			type: "span",
			class: "relative-field",
			text: formatNumber(actualValue, options),
			dataset: { value: value.value, relative: value.relative, options },
		});
	} else {
		node = document.createTextNode(formatNumber(value));
	}

	return {
		element: node,
		dispose: noop,
	};
}

function currencyCellRenderer(data: StatValue | { relative: StatValue; value: StatValue }) {
	let node: Node;
	if (typeof data === "object") {
		const isRelative = filters.profile.relative;

		const value = isRelative ? data.relative : data.value;
		const forceOperation = isRelative;

		const options = { currency: true, forceOperation };
		node = elementBuilder({
			type: "span",
			class: "relative-field",
			text: formatNumber(value, options),
			dataset: { value: data.value, relative: data.relative, options },
		});
	} else {
		node = document.createTextNode(formatNumber(data, { currency: true }));
	}

	return {
		element: node,
		dispose: noop,
	};
}

type StatFormat = "currency";

type StatValue = number | "N/A";

interface StatRow {
	stat: string;
	them: StatValue;
	you: { value: StatValue; relative: StatValue };
	format?: StatFormat | null;
	type: string;
}

interface SpyRow {
	stat: string;
	them: StatValue;
	you: { value: StatValue; relative: StatValue };
}

let overlayStatus = false;

async function showBox() {
	const userInfoValue = await requireElement(".basic-information .info-table .user-info-value > *:first-child");

	const match = userInfoValue.textContent!.trim().match(/\[(\d*)]/i);
	if (!match?.[1]) return;
	const id = parseInt(match[1]);

	const { content, options } = createContainer("User Information", {
		nextElement: (findElement(".medals-wrapper", true) || findElement(".basic-information", true)?.closest(".profile-wrapper"))!,
		class: "mt10",
	});

	if (settings.pages.profile.boxFetch) {
		showRelative();
		buildStats().catch((error) => logger.info("Couldn't build the stats part of the profile box.", error));
		buildSpy(false).catch((error) => logger.info("Couldn't build the spy part of the profile box.", error));
	} else {
		const button = elementBuilder({
			type: "button",
			class: "tt-btn",
			text: "Fetch data from the API.",
			events: {
				async click() {
					showLoadingPlaceholder(section, true);
					button.classList.add("tt-hidden");

					let finished = 0;

					showRelative();
					buildStats()
						.catch((error) => logger.info("Couldn't build the stats part of the profile box.", error))
						.then(handleBuild);
					buildSpy(false)
						.catch((error) => logger.info("Couldn't build the spy part of the profile box.", error))
						.then(handleBuild);

					function handleBuild() {
						finished++;

						if (finished === 1) {
							section.remove();
						} else if (finished === 2) {
							for (const section of findAllElements(".section[order]", content).sort(
								(a, b) => parseInt(a.getAttribute("order")!) - parseInt(b.getAttribute("order")!),
							))
								section.parentElement!.appendChild(section);
						}
					}
				},
			},
		});

		const section = elementBuilder({
			type: "div",
			class: "manually-fetch",
			children: [button],
		});

		content.appendChild(section);
	}

	buildStakeouts().catch((error) => logger.info("Couldn't build the stakeout part of the profile box.", error));
	buildAttackHistory().catch((error) => logger.info("Couldn't build the attack history part of the profile box.", error));

	function showRelative() {
		const relativeValue = createCheckbox({ description: "Relative values" });
		relativeValue.setChecked(filters.profile.relative);
		relativeValue.onChange(() => {
			const isRelative = relativeValue.isChecked();

			for (const field of findAllElements(".relative-field", content)) {
				const value = isRelative ? field.dataset.relative! : field.dataset.value!;

				const options = { ...JSON.parse(field.dataset.options ?? "false"), forceOperation: isRelative };

				field.textContent = formatNumber(value, options);
			}

			ttStorage.change({ filters: { profile: { relative: isRelative } } });
		});
		options.appendChild(relativeValue.element);
	}

	async function buildStats() {
		if (!settings.pages.profile.boxStats || !settings.apiUsage.user.personalstats || !settings.apiUsage.user.crimes) return;

		const section = elementBuilder({ type: "div", class: "section user-stats" });
		content.appendChild(section);

		showLoadingPlaceholder(section, true);

		let data: UserPersonalStatsFull & UserHofResponse;
		if (ttCache.hasValue("personal-stats", id)) {
			data = ttCache.get<UserPersonalStatsFull & UserHofResponse>("personal-stats", id)!;
		} else {
			try {
				data = await fetchData<UserPersonalStatsFull & UserHofResponse>("tornv2", {
					section: "user",
					id,
					selections: ["personalstats", "hof"],
					params: { cat: ["all"] },
					silent: true,
				});

				triggerCustomListener(EVENT_CHANNELS.PROFILE_FETCHED, { data });

				ttCache.set({ [id]: data }, millisToNewDay(), "personal-stats");
			} catch (error) {
				logger.info("Couldn't fetch users stats.", error);
				section.appendChild(elementBuilder({ type: "div", class: "stats-error-message", text: "Failed to fetch data." }));
				showLoadingPlaceholder(section, false);
				return;
			}
		}

		if (data) {
			buildCustom();
			buildOthers();

			const sortable = new SortableJS(findElement(".custom-stats .tt-table-body", section), {
				animation: 150,
				disabled: true,
				onEnd: () => saveStats(),
			});

			const moveButton = elementBuilder({
				type: "button",
				class: "move-stats",
				children: [PHFillArrowsOutCardinal()],
				events: {
					click() {
						if (moveButton.classList.toggle("active")) {
							// Enable movement.
							findElement(".other-stats-button", section).setAttribute("disabled", "");
							findAllElements(".custom-stats .tt-table-row", section).forEach((row) => row.classList.add("tt-sortable"));

							sortable.option("disabled", false);
						} else {
							// Disable movement.
							findElement(".other-stats-button", section).removeAttribute("disabled");
							findAllElements(".custom-stats .tt-table-row", section).forEach((row) => row.classList.remove("tt-sortable"));

							sortable.option("disabled", true);
						}
					},
				},
			});

			const otherList = elementBuilder({
				type: "button",
				class: "tt-btn other-stats-button",
				text: "View other stats.",
				events: {
					click() {
						const isCustom = !findElement(".custom-stats", content).classList.toggle("tt-hidden");

						if (isCustom) {
							findElement(".other-stats", content).classList.add("tt-hidden");
							findElement(".move-stats", content).classList.remove("tt-hidden");
							otherList.textContent = "View other stats.";
						} else {
							findElement(".other-stats", content).classList.remove("tt-hidden");
							findElement(".move-stats", content).classList.add("tt-hidden");
							otherList.textContent = "View custom list.";
						}
					},
				},
			});

			const editButton = elementBuilder({
				type: "button",
				class: "edit-stats",
				children: [PHFillGear()],
				events: {
					click() {
						const overlay = findElement(".tt-overlay");

						const button = findElement(".edit-stats", section);
						const otherStatsButton = findElement(".other-stats-button", section);

						const customStats = findElement(".custom-stats", section);
						const otherStats = findElement(".other-stats", section);

						if (overlay.classList.toggle("tt-hidden")) {
							// Overlay is now hidden.
							[button, otherStatsButton, customStats, otherStats].forEach((element) => element.classList.remove("tt-overlay-item"));
							findAllElements(".tt-table-row:not(.tt-table-row-header)", section).forEach((row) => row.removeEventListener("click", onStatClick));
							overlayStatus = false;
						} else {
							// Overlay is now shown.
							[button, otherStatsButton, customStats, otherStats].forEach((element) => element.classList.add("tt-overlay-item"));
							findAllElements(".tt-table-row:not(.tt-table-row-header)", section).forEach((row) => row.addEventListener("click", onStatClick));
							overlayStatus = true;
						}
					},
				},
			});

			const actions = elementBuilder({ type: "div", class: "stat-actions", children: [moveButton, otherList, editButton] });
			section.appendChild(actions);
		}

		showLoadingPlaceholder(section, false);

		async function onStatClick(event: Event) {
			const row = (event.target as Element).closest<HTMLElement>(".tt-table-row");
			if (!row) return;

			const table = row.closest(".tt-table")!;
			const isCustom = table.classList.contains("custom-stats");
			if (isCustom) {
				row.remove();
				await saveStats();
				buildOthers(true);
			} else {
				const otherTable = findElement(".tt-table-body", table.previousElementSibling!);

				otherTable.appendChild(row);
				await saveStats();
			}
		}

		function saveStats() {
			const stats = findAllElements(".custom-stats .tt-table-row", section).map((row) => row.children[0]!.textContent!);

			return ttStorage.change({ filters: { profile: { stats } } });
		}

		function createStatsTable(id: string, rows: StatRow[], hidden = false, hasHeaders = false) {
			const cellRendererSelector = (row: StatRow) => {
				switch (row.format) {
					case "currency":
						return currencyCellRenderer;
					default:
						return numberCellRenderer;
				}
			};
			return createTable<StatRow>(
				[
					{ id: "stat", title: "Stat", width: 140, cellRenderer: stringCellRenderer },
					{ id: "them", title: "Them", class: "their-stat", width: 80, cellRendererSelector },
					{ id: "you", title: "You", class: "your-stat", width: 80, cellRendererSelector },
				],
				rows,
				{
					tableClass: `${id} ${hidden ? "tt-hidden" : ""}`,
					rowClass: (rowData) => {
						if (rowData.them === "N/A" || rowData.you?.value === "N/A" || rowData.them === rowData.you?.value) return "";

						return rowData.them > rowData.you?.value ? "superior-them" : "superior-you";
					},
					stretchColumns: true,
					rowGroupInfo: hasHeaders ? { groupBy: "type", cellRenderer: stringCellRenderer } : undefined,
				},
			);
		}

		function buildCustom() {
			const stats = filters.profile.stats;

			const rows: StatRow[] = stats
				.map((name): StatRow | false => {
					const stat = STATS.find((_stat) => _stat.name === name);
					if (!stat) return false;

					let them: number, you: number;
					if ("v2Getter" in stat) {
						them = stat.v2Getter(data);
						you = stat.v2Getter(userdata);
					} else {
						them = stat.targetGetter(data);
						you = stat.playerGetter(userdata);
					}

					if (Number.isNaN(them) || Number.isNaN(you)) return false;

					return {
						stat: stat.name,
						them: them,
						you: { value: you, relative: you - them },
						type: stat.type,
						format: stat.format,
					};
				})
				.filter((value): value is StatRow => !!value);

			const table = createStatsTable("custom-stats", rows, false, false);
			section.appendChild(table.element);
		}

		function buildOthers(requireCleanup?: boolean) {
			const stats = filters.profile.stats;

			const _stats: StatRow[] = STATS.filter((stat) => !stats.includes(stat.name))
				.map((stat): StatRow | false => {
					let them: number, you: number;
					if ("v2Getter" in stat) {
						them = stat.v2Getter(data);
						you = stat.v2Getter(userdata);
					} else {
						them = stat.targetGetter(data);
						you = stat.playerGetter(userdata);
					}

					if (Number.isNaN(them) || Number.isNaN(you)) return false;

					return {
						stat: stat.name,
						them: them,
						you: { value: you, relative: you - them },
						type: stat.type,
						format: stat.format,
					};
				})
				.filter((value): value is StatRow => !!value);
			const table = createStatsTable("other-stats", _stats, true, true);

			if (requireCleanup) {
				findElement(".other-stats", section, true)?.remove();

				if (overlayStatus) {
					table.element.classList.add("tt-overlay-item");
					findAllElements(".tt-table-row:not(.tt-table-row-header)", table.element).forEach((row) => row.removeEventListener("click", onStatClick));
				}

				const actions = findElement(".stat-actions", section);
				actions.parentElement!.insertBefore(table.element, actions);
			} else {
				section.appendChild(table.element);
			}
		}
	}

	async function buildSpy(ignoreCache: boolean) {
		if (!settings.pages.profile.boxSpy || !settings.apiUsage.user.battlestats) return;

		const section = elementBuilder({ type: "div", class: "section spy-information" });
		content.appendChild(section);

		showLoadingPlaceholder(section, true);

		const { result: spy, isCached, errors } = await performSpy(id, ignoreCache);

		showLoadingPlaceholder(section as HTMLElement, false);

		if (spy) {
			const table = createTable<SpyRow>(
				[
					{ id: "stat", title: "Stat", width: 60, cellRenderer: stringCellRenderer },
					{ id: "them", title: "Them", class: "their-stat", width: 80, cellRenderer: numberCellRenderer },
					{ id: "you", title: "You", class: "your-stat", width: 80, cellRenderer: numberCellRenderer },
				],
				[
					{
						stat: "Strength",
						them: spy.strength,
						you: { value: userdata.battlestats.strength.value, relative: getRelative(spy.strength, userdata.battlestats.strength.value) },
					},
					{
						stat: "Defense",
						them: spy.defense,
						you: { value: userdata.battlestats.defense.value, relative: getRelative(spy.defense, userdata.battlestats.defense.value) },
					},
					{
						stat: "Speed",
						them: spy.speed,
						you: { value: userdata.battlestats.speed.value, relative: getRelative(spy.speed, userdata.battlestats.speed.value) },
					},
					{
						stat: "Dexterity",
						them: spy.dexterity,
						you: { value: userdata.battlestats.dexterity.value, relative: getRelative(spy.dexterity, userdata.battlestats.dexterity.value) },
					},
					{
						stat: "Total",
						them: spy.total,
						you: { value: userdata.battlestats.total, relative: getRelative(spy.total, userdata.battlestats.total) },
					},
				],
				{
					rowClass: (rowData) => {
						if (rowData.them === "N/A" || rowData.you.value === "N/A") return "";

						return rowData.them > rowData.you.value ? "superior-them" : "superior-you";
					},
					stretchColumns: true,
				},
			);
			section.appendChild(table.element);

			let sourceText: string | undefined;
			if (spy.source) {
				if (isCached) sourceText = "Cached Source: ";
				else sourceText = "Source: ";

				sourceText += spy.source;
				if (spy.type) sourceText += `(${spy.type})`;
				sourceText += `, ${spy.updated}`;
			}

			const footer = elementBuilder({ type: "div", class: "spy-footer" });

			if (sourceText) footer.appendChild(elementBuilder({ type: "p", class: "spy-source", html: sourceText }));
			footer.appendChild(
				elementBuilder({
					type: "div",
					children: [PHBoldArrowClockwise()],
					events: {
						click: () => {
							section.remove();
							buildSpy(true);
						},
					},
				}),
			);

			section.appendChild(footer);
		} else {
			const footer = elementBuilder({ type: "div", class: "spy-footer" });

			footer.appendChild(elementBuilder({ type: "span", class: "no-spy", text: "There is no spy report." }));
			footer.appendChild(
				elementBuilder({
					type: "div",
					children: [PHBoldArrowClockwise()],
					events: {
						click: () => {
							section.remove();
							buildSpy(true);
						},
					},
				}),
			);
			section.appendChild(footer);
			if (errors.length) {
				section.appendChild(
					elementBuilder({
						type: "p",
						class: "no-spy-errors",
						html: errors.map(({ service, message }) => `${service} - ${message}`).join("<br>"),
					}),
				);
			}
		}

		function getRelative(them: StatValue, your: StatValue) {
			return them === "N/A" || your === "N/A" ? "N/A" : your - them;
		}
	}

	async function buildStakeouts() {
		if (!settings.pages.profile.boxStakeout) return;

		const existingStakeout = stakeouts.list.find((e) => e.id === id);

		const checkbox = createCheckbox({ description: "Stakeout this user." });
		checkbox.setChecked(!!existingStakeout);
		checkbox.onChange(() => {
			if (checkbox.isChecked()) {
				ttStorage.update("stakeouts", (stakeouts) => {
					pushUniqueById(stakeouts.list, {
						id,
						order: Date.now(),
						info: readStakeoutDataFromProfilePage(),
						alerts: {
							okay: false,
							hospital: false,
							flying: false,
							landing: false,
							online: false,
							idle: false,
							goesOffline: false,
							life: false,
							offline: false,
							revivable: false,
						},
						label: "",
					});
				});

				alerts.classList.remove("tt-hidden");
			} else {
				ttStorage.update("stakeouts", (stakeouts) => {
					stakeouts.list = stakeouts.list.filter((e) => e.id !== id);
				});

				alerts.classList.add("tt-hidden");
				findAllElements<HTMLInputElement>("input[type='text'], input[type='number']", content).forEach((input) => (input.value = ""));
				findAllElements<HTMLInputElement>("input[type='checkbox']", content).forEach((input) => (input.checked = false));
			}
		});

		const labelElement = createTextbox({ description: "label:", style: { width: "100px" } });
		labelElement.onChange(() => {
			ttStorage.update("stakeouts", (stakeouts) => {
				const entry = stakeouts.list.find((e) => e.id === id);
				if (!entry) return;

				entry.label = labelElement.getValue();
			});
		});

		const isOkay = createCheckbox({ description: "is okay" });
		isOkay.onChange(() => {
			ttStorage.update("stakeouts", (stakeouts) => {
				const entry = stakeouts.list.find((e) => e.id === id);
				if (!entry) return;

				entry.alerts.okay = isOkay.isChecked();
			});
		});

		const isInHospital = createCheckbox({ description: "is in hospital" });
		isInHospital.onChange(() => {
			ttStorage.update("stakeouts", (stakeouts) => {
				const entry = stakeouts.list.find((e) => e.id === id);
				if (!entry) return;

				entry.alerts.hospital = isInHospital.isChecked();
			});
		});

		const flying = createCheckbox({ description: "is flying" });
		flying.onChange(() => {
			ttStorage.update("stakeouts", (stakeouts) => {
				const entry = stakeouts.list.find((e) => e.id === id);
				if (!entry) return;

				entry.alerts.flying = flying.isChecked();
			});
		});

		const lands = createCheckbox({ description: "lands" });
		lands.onChange(() => {
			ttStorage.update("stakeouts", (stakeouts) => {
				const entry = stakeouts.list.find((e) => e.id === id);
				if (!entry) return;

				entry.alerts.landing = lands.isChecked();
			});
		});

		const comesOnline = createCheckbox({ description: "comes online" });
		comesOnline.onChange(() => {
			ttStorage.update("stakeouts", (stakeouts) => {
				const entry = stakeouts.list.find((e) => e.id === id);
				if (!entry) return;

				entry.alerts.online = comesOnline.isChecked();
			});
		});

		const becomesIdle = createCheckbox({ description: "becomes idle" });
		becomesIdle.onChange(() => {
			ttStorage.update("stakeouts", (stakeouts) => {
				const entry = stakeouts.list.find((e) => e.id === id);
				if (!entry) return;

				entry.alerts.idle = becomesIdle.isChecked();
			});
		});

		const goesOffline = createCheckbox({ description: "goes offline" });
		goesOffline.onChange(() => {
			ttStorage.update("stakeouts", (stakeouts) => {
				const entry = stakeouts.list.find((e) => e.id === id);
				if (!entry) return;

				entry.alerts.goesOffline = goesOffline.isChecked();
			});
		});

		const lifeDrops = createTextbox({ description: { before: "life drops below", after: "%" }, type: "number", attributes: { min: "1", max: "100" } });
		lifeDrops.onChange(() => {
			ttStorage.update("stakeouts", (stakeouts) => {
				const entry = stakeouts.list.find((e) => e.id === id);
				if (!entry) return;

				entry.alerts.life = parseInt(lifeDrops.getValue()) || false;
			});
		});

		const offlineFor = createTextbox({ description: { before: "offline for over", after: "hours" }, type: "number", attributes: { min: "1" } });
		offlineFor.onChange(() => {
			ttStorage.update("stakeouts", (stakeouts) => {
				const entry = stakeouts.list.find((e) => e.id === id);
				if (!entry) return;

				entry.alerts.offline = parseInt(offlineFor.getValue()) || false;
			});
		});

		const isRevivable = createCheckbox({ description: "is revivable" });
		isRevivable.onChange(() => {
			ttStorage.update("stakeouts", (stakeouts) => {
				const entry = stakeouts.list.find((e) => e.id === id);
				if (!entry) return;

				entry.alerts.revivable = isRevivable.isChecked();
			});
		});

		const alerts = elementBuilder({
			type: "div",
			class: "alerts",
			children: [
				labelElement.element,
				isOkay.element,
				isInHospital.element,
				flying.element,
				lands.element,
				comesOnline.element,
				becomesIdle.element,
				goesOffline.element,
				lifeDrops.element,
				offlineFor.element,
				isRevivable.element,
			],
		});

		if (existingStakeout) {
			labelElement.setValue(existingStakeout.label ?? "");
			isOkay.setChecked(existingStakeout.alerts.okay);
			isInHospital.setChecked(existingStakeout.alerts.hospital);
			flying.setChecked(existingStakeout.alerts.flying);
			lands.setChecked(existingStakeout.alerts.landing);
			comesOnline.setChecked(existingStakeout.alerts.online);
			becomesIdle.setChecked(existingStakeout.alerts.idle);
			goesOffline.setChecked(existingStakeout.alerts.goesOffline);
			lifeDrops.setValue(existingStakeout.alerts.life === false ? "" : String(existingStakeout.alerts.life));
			offlineFor.setValue(existingStakeout.alerts.offline === false ? "" : String(existingStakeout.alerts.offline));
			isRevivable.setChecked(existingStakeout.alerts.revivable);
		} else {
			alerts.classList.add("tt-hidden");
		}

		content.appendChild(elementBuilder({ type: "div", class: "section stakeout", children: [checkbox.element, alerts] }));
	}

	async function buildAttackHistory() {
		if (!settings.pages.profile.boxAttackHistory || !settings.pages.global.keepAttackHistory) return;

		const section = elementBuilder({ type: "div", class: "section attack-history" });

		if (id in attackHistory.history) {
			const history = attackHistory.history[id]!;

			function respectCellRenderer(respectArray: number[]) {
				let respect: string | number = respectArray.length ? respectArray.reduce((a, b) => a + b, 0) / respectArray.length : 0;
				if (respect > 0) respect = formatNumber(respect, { decimals: 2 });
				else respect = "-";

				return {
					element: document.createTextNode(respect),
					dispose: noop,
				};
			}

			function ffCellRenderer(modifier: number | undefined) {
				let ff: string;
				if (modifier !== undefined && modifier > 0) ff = formatNumber(modifier, { decimals: 2 });
				else ff = "-";

				return {
					element: document.createTextNode(ff),
					dispose: noop,
				};
			}

			const table = createTable(
				[
					{ id: "win", title: "Wins", class: "positive", width: 40, cellRenderer: stringCellRenderer },
					{ id: "defend", title: "Defends", class: "positive last-cell", width: 60, cellRenderer: stringCellRenderer },
					{ id: "lose", title: "Lost", class: "negative", width: 30, cellRenderer: stringCellRenderer },
					{ id: "defend_lost", title: "Defends lost", class: "negative", width: 80, cellRenderer: stringCellRenderer },
					{ id: "stalemate", title: "Stalemates", class: "negative", width: 70, cellRenderer: stringCellRenderer },
					{ id: "escapes", title: "Escapes", class: "negative last-cell", width: 60, cellRenderer: stringCellRenderer },
					{ id: "respect_base", title: "Respect", class: "neutral", width: 50, cellRenderer: respectCellRenderer },
					{ id: "latestFairFightModifier", title: "FF", class: "neutral", width: 50, cellRenderer: ffCellRenderer },
				],
				[history],
				{
					stretchColumns: true,
				},
			);

			section.appendChild(table.element);
		} else {
			section.appendChild(elementBuilder({ type: "span", class: "no-history", text: "There is no attack history." }));
		}

		content.appendChild(section);
	}
}
function readStakeoutDataFromProfilePage(): StakeoutData["info"] {
	let name: string;
	const nameElement = findElement(".user.name[data-placeholder]", true);
	if (nameElement) name = nameElement.dataset.placeholder!;
	else name = "Unknown";

	let lastActionStatus: UserLastActionStatusEnum;
	if (findElement("li[id*='icon2']", true)) lastActionStatus = "Offline";
	else if (findElement("li[id*='icon62']", true)) lastActionStatus = "Idle";
	else if (findElement("li[id*='icon1']", true)) lastActionStatus = "Online";
	else lastActionStatus = "Offline";

	const lastActionElement = extractInformationProfileInformationTable("Last action");
	const lastActionRelative = lastActionElement ? lastActionElement.textContent : "N/A";

	let lifeCurrent: number;
	let lifeMaximum: number;
	const lifeElement = extractInformationProfileInformationTable("Lie");
	if (lifeElement) {
		const lifeText = lifeElement.textContent.split(" / ");

		lifeCurrent = parseInt(lifeText[0]);
		lifeMaximum = parseInt(lifeText[1]);
	} else {
		lifeCurrent = 0;
		lifeMaximum = 100;
	}

	let statusState: string;
	let statusColor: string;
	if (findElement("li[id*='icon15']", true)) {
		statusState = "Hospital";
		statusColor = "red";
	} else if (findElement("li[id*='icon16']", true)) {
		statusState = "Jail";
		statusColor = "red";
	} else if (findElement("li[id*='icon71']", true)) {
		statusState = "Traveling";
		statusColor = "blue";
	} else if (findElement("li[id*='icon77']", true)) {
		statusState = "Fallen";
		statusColor = "red";
	} else {
		statusState = "Okay";
		statusColor = "green";
	}

	const statusDescriptionElement = findElement(".main-desc", true);
	const statusDescription = statusDescriptionElement ? statusDescriptionElement.textContent : "Unknown";

	return {
		name,
		last_action: {
			status: lastActionStatus,
			relative: lastActionRelative,
			timestamp: -1,
		},
		life: {
			current: lifeCurrent,
			maximum: lifeMaximum,
		},
		status: {
			state: statusState,
			color: statusColor,
			until: null,
			description: statusDescription,
		},
		isRevivable: false,
	};
}

function extractInformationProfileInformationTable(title: string): HTMLElement | null {
	const node = document.evaluate(
		`//li[.//div[@class='user-information-section']//span[text()='${title}']]//div[@class='user-info-value']/span`,
		document,
		null,
		XPathResult.FIRST_ORDERED_NODE_TYPE,
		null,
	).singleNodeValue;

	return isHTMLElement(node) ? node : null;
}

export default class ProfileBoxFeature extends Feature {
	constructor() {
		super("Profile Box", "profile");
	}

	override precondition(): boolean {
		return getPageStatus().access && !isOwnProfile();
	}

	override requirements() {
		if (!hasAPIData()) return "No API access.";
		return true;
	}

	override isEnabled(): boolean {
		return (
			settings.pages.profile.box &&
			(settings.pages.profile.boxStats || settings.pages.profile.boxSpy || settings.pages.profile.boxStakeout || settings.pages.profile.boxAttackHistory)
		);
	}

	override async execute() {
		await showBox();
	}

	override storageKeys(): string[] {
		return [
			"settings.pages.profile.box",
			"settings.pages.profile.boxStats",
			"settings.pages.profile.boxSpy",
			"settings.pages.profile.boxStakeout",
			"settings.pages.profile.boxAttackHistory",
			"settings.pages.global.keepAttackHistory",
		];
	}
}
