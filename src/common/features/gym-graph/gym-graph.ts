import "./gym-graph.css";
import { fetchData, HTTPException } from "@common/utilities/connections/api-fetcher.ts";
import { hasAPIData } from "@common/utilities/connections/api.ts";
import { createContainer } from "@common/utilities/dom/containers.ts";
import { elementBuilder, mobile, showLoadingPlaceholder } from "@common/utilities/dom/dom.ts";
import { findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { formatDate, formatNumber } from "@common/utilities/formatting.ts";
import { logger } from "@common/utilities/logging/logger.ts";
import { ttCache } from "@common/utilities/storage/cache.ts";
import { settings } from "@common/utilities/storage/database.ts";
import { getPageStatus, hasDarkMode } from "@common/utilities/torn.ts";
import { TO_MILLIS, readableErrorMessage } from "@common/utilities/utilities.ts";
import { Feature } from "@features/feature.ts";
import { Chart, registerables } from "chart.js";

Chart.register(...registerables);

async function showGraph() {
	const { content } = createContainer("Graph", { defaultPosition: true, class: "mt10" });

	addButton();
	await loadGraph();

	function addButton() {
		const wrapper = elementBuilder({ type: "div", class: "tornstats-update" });

		const button = elementBuilder({ type: "button", text: "Update TornStats", class: "tt-btn tornstats-button" });

		button.addEventListener("click", async () => {
			if (findElement(".tornstats-response", wrapper, true)) findElement(".tornstats-response", wrapper).remove();

			const responseElement = elementBuilder({ type: "div", class: "tornstats-response" });
			wrapper.appendChild(responseElement);

			button.setAttribute("disabled", "");
			showLoadingPlaceholder(responseElement, true);

			const { message, status } = await fetchData("tornstats", { section: "battlestats/record" })
				.then((response) => {
					if ("error" in response && typeof response.error === "string") {
						let message: string;
						if (response.error === "Request cancelled because it took too long.") {
							message = "TornStats was too slow to respond. Try again in a few minutes.";
						} else {
							message = response.error;
						}

						return { message, status: false };
					} else if (!response.status) {
						let message = response.message;

						if (message.includes("User not found")) {
							message =
								"Can't update stats because no TornStats account was found. This likely is because the API keys don't match. Change the key in the settings, under 'external services'.";
						}

						return { message, status: false };
					}

					let total = 0;
					const gains = [];
					for (const stat of ["Strength", "Defense", "Speed", "Dexterity"]) {
						const value = response[`delta${stat}`];
						if (!value) continue;

						total += value;
						gains.push(`${formatNumber(value)} ${stat}`);
					}

					const message = gains.length
						? gains.length > 1
							? `You have gained ${gains.join(", ")} for a total of ${formatNumber(total)} since your last update ${response.age}.`
							: `You have gained ${gains.join(", ")} since your last update ${response.age}.`
						: `You have not gained any stats since your last update ${response.age}.`;

					if (gains.length) {
						ttCache.remove("gym", "graph");
						// Remove old chart and load it again.
						content.lastElementChild?.remove();
						loadGraph();
					}

					return { message, status: true };
				})
				.catch((error) => ({ message: errorHandling(error), status: false }));

			responseElement.textContent = message;
			responseElement.classList.add(status ? "success" : "error");

			button.removeAttribute("disabled");
		});

		wrapper.appendChild(button);
		content.appendChild(wrapper);
	}

	async function loadGraph() {
		const wrapper = elementBuilder("div");
		content.appendChild(wrapper);

		showLoadingPlaceholder(wrapper, true);

		let result: any;
		if (ttCache.hasValue("gym", "graph")) {
			result = ttCache.get("gym", "graph");
		} else {
			try {
				result = await fetchData("tornstats", { section: "battlestats/graph" });

				if (result.status) {
					result.data = filterData(result.data);

					ttCache.set({ graph: result }, TO_MILLIS.HOURS, "gym");
				}
			} catch (error) {
				result = { status: false, message: errorHandling(error) };
			}
		}

		if ("error" in result && typeof result.error === "string") {
			let message: string;
			if (result.error === "Request cancelled because it took too long.") {
				message = "TornStats was too slow to respond.";
			} else {
				message = result.error;
			}

			showError(message);
			return;
		} else if (!result.status) {
			let message = result.message;

			if (message.includes("Not enough data found")) {
				message = "Not enough data found on TornStats.";
			} else if (message.includes("User not found")) {
				message =
					"Can't display graph because no TornStats account was found. This likely is because the API keys don't match. Change the key in the settings, under 'external services'.";
			}

			logger.info("Couldn't load graph data from TornStats.", result);
			showError(message);
			return;
		}

		const width = mobile ? "312" : "784";
		const height = mobile ? "200" : "250";
		const canvas = elementBuilder({ type: "canvas", attributes: { width, height } });
		wrapper.appendChild(canvas);

		const context = canvas.getContext("2d")!;

		const gymChart = createChart();

		// If Torn dark mode is toggled.
		await requireElement<HTMLInputElement>("#dark-mode-state").then((el) =>
			el.addEventListener("change", () => {
				const color = el.checked ? "#fff" : "#000";
				gymChart.options.scales!.x!.ticks!.color = color;
				gymChart.options.scales!.y!.ticks!.color = color;
				gymChart.options.plugins!.legend!.labels!.color = color;
				gymChart.update();
			}),
		);

		showLoadingPlaceholder(wrapper, false);

		function showError(message: string) {
			wrapper.appendChild(elementBuilder({ type: "div", class: "tornstats-response error", text: message }));

			showLoadingPlaceholder(wrapper, false);
		}

		function createChart() {
			const darkMode = hasDarkMode();
			return new Chart(context, {
				type: "line",
				data: {
					labels: result.data.map((x: any) => formatDate({ seconds: x.timestamp })),
					datasets: [
						getDataset("Strength", "#3366cc", false),
						getDataset("Defense", "#dc3912", false),
						getDataset("Speed", "#ff9901", false),
						getDataset("Dexterity", "#109618", false),
						getDataset("Total", "#990199", true),
					],
				},
				options: {
					scales: {
						x: {
							ticks: {
								color: darkMode ? "#fff" : "#000",
							},
						},
						y: {
							ticks: {
								color: darkMode ? "#fff" : "#000",
							},
						},
					},
					interaction: {
						mode: "index",
						intersect: false,
					},
					plugins: {
						legend: {
							position: mobile ? "bottom" : "right",
							labels: {
								boxWidth: 10,
								usePointStyle: true,
								pointStyle: "circle",
								color: darkMode ? "#fff" : "#000",
							},
						},
						tooltip: {
							callbacks: {
								label: (context: any) => `${context.dataset.label}: ${formatNumber(context.parsed.y)}`,
							},
						},
					},
				},
			});

			function getDataset(stat: string, color: string, hidden: boolean) {
				const field = stat.toLowerCase();

				return {
					label: stat,
					data: result.data.map((x: any) => x[field]),
					borderColor: [color],
					pointRadius: 0,
					pointBackgroundColor: color,
					pointHoverRadius: 5,
					hidden,
				};
			}
		}
	}
}

function errorHandling(error: any) {
	if (typeof error !== "object" || error === null || !("error" in error)) {
		return readableErrorMessage(error);
	}

	if (error.error instanceof HTTPException) {
		return error.error.message;
	}

	if (typeof error.error === "object" && error.error !== null && "code" in error.error) {
		const code = error.error.code;

		switch (code) {
			case 403:
				return "TornStats is rejecting your request. This is likely caused by a faulty configured API key. Please check your settings.";
		}
	}

	return error.error;
}

function filterData(data: any[]) {
	const cutoffTimestamp = Date.now() - TO_MILLIS.DAYS * 93;

	return data.filter((x) => x.timestamp * 1000 > cutoffTimestamp);
}

export default class GymGraphFeature extends Feature {
	constructor() {
		super("Gym Graph", "gym");
	}

	override precondition() {
		return getPageStatus().access;
	}

	override isEnabled() {
		return settings.pages.gym.graph;
	}

	override async execute() {
		await showGraph();
	}

	override storageKeys() {
		return ["settings.pages.gym.graph", "settings.external.tornstats"];
	}

	override async requirements() {
		if (!hasAPIData()) return "No API access.";
		else if (!settings.external.tornstats) return "TornStats not enabled";

		return true;
	}
}
