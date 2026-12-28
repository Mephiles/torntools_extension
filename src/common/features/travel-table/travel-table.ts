import { hasAPIData } from "@common/utilities/connections/api.ts";
import "./travel-table.css";
import { ITEM_RESOLVER, ttStorage } from "@common/utilities/context.ts";
import { createContainer, findContainer } from "@common/utilities/dom/containers.ts";
import { elementBuilder, mobile, resortTable, sortTable } from "@common/utilities/dom/dom.ts";
import { findAllElements, findElement } from "@common/utilities/dom/find-elements.ts";
import { requireElement } from "@common/utilities/dom/requires.ts";
import { addCustomListener, EVENT_CHANNELS } from "@common/utilities/events.ts";
import { convertToNumber, dropDecimals, formatNumber, formatTime } from "@common/utilities/formatting.ts";
import { PHFillAirplane, PHFillCaretDown, PHFillCaretRight } from "@common/utilities/icons/phosphor-icons.ts";
import { logger } from "@common/utilities/logging/logger.ts";
import { filters, settings, userdata } from "@common/utilities/storage/database.ts";
import { createTTTopLinks, getPage, isAbroad, isCaptcha, isFlying, TAX_RATES } from "@common/utilities/torn.ts";
import type { TravelCountry, TravelType } from "@common/utilities/torn.ts";
import { toCorrectType } from "@common/utilities/utilities.ts";
import { Feature } from "@features/feature.ts";
import { fetchTravelData } from "@features/travel-table/travel-data-fetcher.ts";
import type { TravelData } from "@features/travel-table/travel-data-fetcher.ts";
import type { TornItemTypeEnum, TornItemWeaponTypeEnum } from "tornapi-typescript";

interface CountryInformation {
	name: string;
	image: string;
	country: TravelCountry;
	cost: number;
	time: number;
}

type TableCategory = "plushie" | "flower" | "drug" | "temporary" | "weapon" | "defensive" | "other";

const COUNTRIES: { [name: string]: CountryInformation } = {
	arg: { name: "Argentina", image: "argentina", country: "argentina", cost: 17850, time: 158 },
	can: { name: "Canada", image: "canada", country: "canada", cost: 7650, time: 39 },
	cay: { name: "Cayman Islands", image: "cayman", country: "cayman_islands", cost: 8500, time: 33 },
	chi: { name: "China", image: "china", country: "china", cost: 29750, time: 229 },
	haw: { name: "Hawaii", image: "hawaii", country: "hawaii", cost: 9350, time: 127 },
	jap: { name: "Japan", image: "japan", country: "japan", cost: 27200, time: 213 },
	mex: { name: "Mexico", image: "mexico", country: "mexico", cost: 5525, time: 24 },
	sou: { name: "South Africa", image: "south_africa", country: "south_africa", cost: 34000, time: 282 },
	swi: { name: "Switzerland", image: "switzerland", country: "switzerland", cost: 22950, time: 166 },
	uae: { name: "UAE", image: "uae", country: "uae", cost: 27200, time: 257 },
	uni: { name: "United Kingdom", image: "uk", country: "united_kingdom", cost: 15300, time: 151 },
};

const SALES_TAX = TAX_RATES.salesTaxPercentage;
const ANONYMOUS_TAX = TAX_RATES.sellAnonymouslyPercentage;

function initialise() {
	addCustomListener(EVENT_CHANNELS.TRAVEL_HOME__SELECT_TYPE, ({ type }) => {
		findElement<HTMLInputElement>("#travel-items").value = getTravelCount(type).toString();
		updateValues();
	});
	addCustomListener(EVENT_CHANNELS.TRAVEL_HOME__SELECT_COUNTRY, ({ country }) => {
		if (!settings.pages.travel.autoTravelTableCountry) return;

		const content = findContainer("Travel Destinations", { selector: ":scope > main" })!;

		findAllElements(".countries .flag.selected", content).forEach((flag) => flag.classList.remove("selected"));
		findElement(`.countries .flag[data-country*="${country}"]`, content).classList.add("selected");
		updateTable(content);
	});
}

async function startTable() {
	if (isFlying()) await startFlyingTable();
	else await createTable();

	async function createTable() {
		const { content } = createContainer(
			"Travel Destinations",
			isFlying()
				? { parentElement: await requireElement("[class*='viewport___']"), class: ["mt10", "tt-hidden"] }
				: { defaultPosition: true, class: "mt10" },
		);
		const amount = getTravelCount();

		addLegend();

		const table = elementBuilder({
			type: "div",
			id: "tt-travel-table",
			children: [
				elementBuilder({
					type: "div",
					class: "row header",
					children: [
						elementBuilder({ type: "div", class: "country", text: "Country" }),
						elementBuilder({ type: "div", class: "item", text: "Item" }),
						elementBuilder({ type: "div", class: "stock", text: "Stock" }),
						elementBuilder({ type: "div", class: "buy-price advanced", text: "Buy Price" }),
						elementBuilder({ type: "div", class: "market-value advanced", text: "Market Value" }),
						elementBuilder({ type: "div", class: "profit-item advanced", text: "Profit / Item" }),
						elementBuilder({ type: "div", class: "profit-minute", text: "Profit / Minute" }),
						elementBuilder({ type: "div", class: "profit advanced", text: "Total Profit" }),
						elementBuilder({ type: "div", class: "money advanced", text: "Cash Needed" }),
					],
				}),
			],
		});

		const data = await fetchTravelData();
		if (!data.stocks) throw "No data available.";

		for (const code of Object.keys(data.stocks)) {
			const country = COUNTRIES[code];
			if (!country) {
				logger.warn(`We got an invalid country '${code}' in the travel data response.`);
				continue;
			}
			const lastUpdate = data.stocks[code].update;

			for (const item of data.stocks[code].stocks) {
				table.appendChild(toRow(item, country, lastUpdate));
			}
		}

		if (filters.travel.type === "basic") {
			table.classList.add("basic");
			for (const advanced of findAllElements(".advanced:not(.tt-hidden)", table)) {
				advanced.classList.add("tt-hidden");
			}
		} else {
			table.classList.add("advanced");
			for (const basic of findAllElements(".basic:not(.tt-hidden)", table)) {
				basic.classList.add("tt-hidden");
			}
		}

		findAllElements(".row.header > div", table).forEach((item, index) => {
			item.addEventListener("click", () => {
				sortTable(table, index + 1);
			});
		});

		content.appendChild(elementBuilder({ type: "div", class: "table-wrap", children: [table] }));
		updateTable(content);
		sortTable(table, 7, "desc");

		function addLegend() {
			const isOpen = filters.travel.open;

			content.appendChild(
				elementBuilder({
					type: "div",
					class: "legend",
					children: [
						elementBuilder({
							type: "div",
							class: "top-row",
							children: [
								elementBuilder({
									type: "div",
									class: "legend-icon",
									children: [isOpen ? PHFillCaretDown() : PHFillCaretRight(), elementBuilder({ type: "span", text: "Filters" })],
								}),
								elementBuilder({
									type: "div",
									class: "table-type-wrap",
									children: [
										elementBuilder({ type: "span", class: "table-type", dataset: { type: "basic" }, text: "Basic" }),
										elementBuilder({ type: "span", text: " / " }),
										elementBuilder({ type: "span", class: "table-type", dataset: { type: "advanced" }, text: "Advanced" }),
									],
								}),
							],
						}),
						elementBuilder({
							type: "div",
							class: `legend-content ${isOpen ? "" : "tt-hidden"}`,
							children: [
								elementBuilder({
									type: "div",
									class: "row flex",
									children: [
										elementBuilder({
											type: "div",
											children: [
												elementBuilder({ type: "label", attributes: { for: "travel-items" }, text: "Travel items: " }),
												elementBuilder({ type: "input", attributes: { id: "travel-items", type: "number", min: "5" } }),
											],
										}),
									],
								}),
								elementBuilder({
									type: "div",
									class: "row table-options",
									children: [
										elementBuilder({
											type: "div",
											class: "table-option",
											children: [
												elementBuilder({ type: "input", attributes: { id: "hide-out-of-stock", type: "checkbox" } }),
												elementBuilder({ type: "label", attributes: { for: "hide-out-of-stock" }, text: "Hide out of stock items." }),
											],
										}),
										elementBuilder({
											type: "div",
											class: "table-option",
											children: [
												elementBuilder({ type: "input", attributes: { id: "apply-sales-tax", type: "checkbox" } }),
												elementBuilder({
													type: "label",
													attributes: { for: "apply-sales-tax" },
													text: `Apply ${SALES_TAX}% sales tax for item market.`,
												}),
											],
										}),
										elementBuilder({
											type: "div",
											class: "table-option",
											children: [
												elementBuilder({ type: "input", attributes: { id: "sell-anonymously", type: "checkbox" } }),
												elementBuilder({
													type: "label",
													attributes: { for: "sell-anonymously" },
													text: `Apply ${ANONYMOUS_TAX}% tax for selling anonymously.`,
												}),
											],
										}),
									],
								}),
								elementBuilder({ type: "div", class: "heading", text: "Items" }),
								elementBuilder({
									type: "div",
									class: "row flex categories",
									children: [
										elementBuilder({
											type: "div",
											class: "checkbox-item",
											children: [
												elementBuilder({
													type: "input",
													attributes: { id: "travel-item-plushies", type: "checkbox", name: "item" },
													dataset: { category: "plushie" },
												}),
												elementBuilder({ type: "label", attributes: { for: "travel-item-plushies" }, text: "Plushies" }),
											],
										}),
										elementBuilder({
											type: "div",
											class: "checkbox-item",
											children: [
												elementBuilder({
													type: "input",
													attributes: { id: "travel-item-flowers", type: "checkbox", name: "item" },
													dataset: { category: "flower" },
												}),
												elementBuilder({ type: "label", attributes: { for: "travel-item-flowers" }, text: "Flowers" }),
											],
										}),
										elementBuilder({
											type: "div",
											class: "checkbox-item",
											children: [
												elementBuilder({
													type: "input",
													attributes: { id: "travel-item-drugs", type: "checkbox", name: "item" },
													dataset: { category: "drug" },
												}),
												elementBuilder({ type: "label", attributes: { for: "travel-item-drugs" }, text: "Drugs" }),
											],
										}),
										elementBuilder({
											type: "div",
											class: "checkbox-item",
											children: [
												elementBuilder({
													type: "input",
													attributes: { id: "travel-item-temporaries", type: "checkbox", name: "item" },
													dataset: { category: "temporary" },
												}),
												elementBuilder({ type: "label", attributes: { for: "travel-item-temporaries" }, text: "Temporaries" }),
											],
										}),
										elementBuilder({
											type: "div",
											class: "checkbox-item",
											children: [
												elementBuilder({
													type: "input",
													attributes: { id: "travel-item-weapons", type: "checkbox", name: "item" },
													dataset: { category: "weapon" },
												}),
												elementBuilder({ type: "label", attributes: { for: "travel-item-weapons" }, text: "Weapons" }),
											],
										}),
										elementBuilder({
											type: "div",
											class: "checkbox-item",
											children: [
												elementBuilder({
													type: "input",
													attributes: { id: "travel-item-defensive", type: "checkbox", name: "item" },
													dataset: { category: "defensive" },
												}),
												elementBuilder({ type: "label", attributes: { for: "travel-item-defensive" }, text: "Defensive" }),
											],
										}),
										elementBuilder({
											type: "div",
											class: "checkbox-item",
											children: [
												elementBuilder({
													type: "input",
													attributes: { id: "travel-item-other", type: "checkbox", name: "item" },
													dataset: { category: "other" },
												}),
												elementBuilder({ type: "label", attributes: { for: "travel-item-other" }, text: "Other" }),
											],
										}),
									],
								}),
								elementBuilder({
									type: "div",
									class: "heading-wrap",
									children: [
										elementBuilder({ type: "span", class: "heading-text", text: "Countries" }),
										" (",
										elementBuilder({ type: "span", class: "countries-select-all", text: "all" }),
										" / ",
										elementBuilder({ type: "span", class: "countries-select-none", text: "none" }),
										")",
									],
								}),
								elementBuilder({
									type: "div",
									class: "row countries",
									children: [
										elementBuilder({
											type: "div",
											class: "flex",
											children: [
												elementBuilder({ type: "span", text: "Short flights" }),
												elementBuilder({
													type: "img",
													class: "flag",
													attributes: {
														src: "/images/v2/travel_agency/flags/fl_mexico.svg",
														alt: "Mexico",
														title: "Mexico",
													},
													dataset: { country: "mexico" },
												}),
												elementBuilder({
													type: "img",
													class: "flag",
													attributes: {
														src: "/images/v2/travel_agency/flags/fl_cayman.svg",
														alt: "Cayman Islands",
														title: "Cayman Islands",
													},
													dataset: { country: "cayman_islands" },
												}),
												elementBuilder({
													type: "img",
													class: "flag",
													attributes: {
														src: "/images/v2/travel_agency/flags/fl_canada.svg",
														alt: "Canada",
														title: "Canada",
													},
													dataset: { country: "canada" },
												}),
											],
										}),
										elementBuilder({
											type: "div",
											class: "flex",
											children: [
												elementBuilder({ type: "span", text: "Medium flights" }),
												elementBuilder({
													type: "img",
													class: "flag",
													attributes: {
														src: "/images/v2/travel_agency/flags/fl_hawaii.svg",
														alt: "Hawaii",
														title: "Hawaii",
													},
													dataset: { country: "hawaii" },
												}),
												elementBuilder({
													type: "img",
													class: "flag",
													attributes: {
														src: "/images/v2/travel_agency/flags/fl_uk.svg",
														alt: "United Kingdom",
														title: "United Kingdom",
													},
													dataset: { country: "united_kingdom" },
												}),
												elementBuilder({
													type: "img",
													class: "flag",
													attributes: {
														src: "/images/v2/travel_agency/flags/fl_argentina.svg",
														alt: "Argentina",
														title: "Argentina",
													},
													dataset: { country: "argentina" },
												}),
												elementBuilder({
													type: "img",
													class: "flag",
													attributes: {
														src: "/images/v2/travel_agency/flags/fl_switzerland.svg",
														alt: "Switzerland",
														title: "Switzerland",
													},
													dataset: { country: "switzerland" },
												}),
											],
										}),
										elementBuilder({
											type: "div",
											class: "flex",
											children: [
												elementBuilder({ type: "span", text: "Long flights" }),
												elementBuilder({
													type: "img",
													class: "flag",
													attributes: {
														src: "/images/v2/travel_agency/flags/fl_japan.svg",
														alt: "Japan",
														title: "Japan",
													},
													dataset: { country: "japan" },
												}),
												elementBuilder({
													type: "img",
													class: "flag",
													attributes: {
														src: "/images/v2/travel_agency/flags/fl_china.svg",
														alt: "China",
														title: "China",
													},
													dataset: { country: "china" },
												}),
												elementBuilder({
													type: "img",
													class: "flag",
													attributes: { src: "/images/v2/travel_agency/flags/fl_uae.svg", alt: "UAE", title: "UAE" },
													dataset: { country: "uae" },
												}),
												elementBuilder({
													type: "img",
													class: "flag",
													attributes: {
														src: "/images/v2/travel_agency/flags/fl_south_africa.svg",
														alt: "South Africa",
														title: "South Africa",
													},
													dataset: { country: "south_africa" },
												}),
											],
										}),
									],
								}),
							],
						}),
					],
				}),
			);

			findElement(".legend-icon", content).addEventListener("click", (event) => {
				if ((event.target as Element).classList.contains("legend-icon")) return;

				const isOpen = !findElement(".legend-content", content).classList.toggle("tt-hidden");

				ttStorage.change({ filters: { travel: { open: isOpen } } });
			});

			findElement(`.table-type[data-type=${filters.travel.type}]`, content).classList.add("active");
			const typeBasic = findElement(".table-type[data-type='basic']", content);
			const typeAdvanced = findElement(".table-type[data-type='advanced']", content);

			typeBasic.addEventListener("click", () => {
				typeBasic.classList.add("active");
				typeAdvanced.classList.remove("active");

				table.classList.add("basic");
				table.classList.remove("advanced");

				for (const basic of findAllElements(".basic.tt-hidden", table)) {
					basic.classList.remove("tt-hidden");
				}
				for (const advanced of findAllElements(".advanced:not(.tt-hidden)", table)) {
					advanced.classList.add("tt-hidden");
				}

				ttStorage.change({ filters: { travel: { type: "basic" } } });
			});
			typeAdvanced.addEventListener("click", () => {
				typeAdvanced.classList.add("active");
				typeBasic.classList.remove("active");

				table.classList.add("advanced");
				table.classList.remove("basic");

				for (const advanced of findAllElements(".advanced.tt-hidden", table)) {
					advanced.classList.remove("tt-hidden");
				}
				for (const basic of findAllElements(".basic:not(.tt-hidden)", table)) {
					basic.classList.add("tt-hidden");
				}

				ttStorage.change({ filters: { travel: { type: "advanced" } } });
			});

			findElement(".countries-select-all", content).addEventListener("click", () => {
				for (const country of findAllElements(".countries .flag", content)) country.classList.add("selected");

				ttStorage.change({ filters: { travel: { countries: getSelectedCountries(content) } } });

				updateTable(content);
			});
			findElement(".countries-select-none", content).addEventListener("click", () => {
				for (const country of findAllElements(".countries .flag", content)) country.classList.remove("selected");

				ttStorage.change({ filters: { travel: { countries: getSelectedCountries(content) } } });

				updateTable(content);
			});

			findElement<HTMLInputElement>("#travel-items", content).value = amount.toString();

			if (filters.travel.hideOutOfStock) findElement<HTMLInputElement>("#hide-out-of-stock", content).checked = true;
			if (filters.travel.applySalesTax) findElement<HTMLInputElement>("#apply-sales-tax", content).checked = true;
			if (filters.travel.sellAnonymously) findElement<HTMLInputElement>("#sell-anonymously", content).checked = true;
			for (const category of filters.travel.categories) {
				const element = findElement<HTMLInputElement>(`.categories input[name="item"][data-category="${category}"]`, content, true);
				if (element) element.checked = true;
			}
			for (const country of filters.travel.countries) {
				const element = findElement(`.countries .flag[data-country="${country}"]`, content, true);
				if (element) element.classList.add("selected");
			}

			// Check for legend changes
			findElement("#travel-items", content).addEventListener("change", () => updateValues());
			findElement("#hide-out-of-stock", content).addEventListener("change", (event) => {
				ttStorage.change({ filters: { travel: { hideOutOfStock: (event.target as HTMLInputElement).checked } } });

				updateTable(content);
			});
			findElement("#apply-sales-tax", content).addEventListener("change", (event) => {
				ttStorage.change({ filters: { travel: { applySalesTax: (event.target as HTMLInputElement).checked } } });

				setTimeout(updateValues);
			});
			findElement("#sell-anonymously", content).addEventListener("change", (event) => {
				ttStorage.change({ filters: { travel: { sellAnonymously: (event.target as HTMLInputElement).checked } } });

				setTimeout(updateValues);
			});
			for (const item of findAllElements(".categories input[name='item']", content)) {
				item.addEventListener("change", () => {
					ttStorage.change({ filters: { travel: { categories: getSelectedCategories(content) } } });

					updateTable(content);
				});
			}
			for (const item of findAllElements(".countries .flag", content)) {
				item.addEventListener("click", (event) => {
					(event.target as Element).classList.toggle("selected");

					ttStorage.change({ filters: { travel: { countries: getSelectedCountries(content) } } });

					updateTable(content);
				});
			}
		}

		type StockItem = NonNullable<TravelData["stocks"]>[string]["stocks"][number];

		function toRow(item: StockItem, country: CountryInformation, lastUpdate: number) {
			const tornItem = ITEM_RESOLVER.getFullItem(item.id);
			const itemType: Lowercase<TornItemTypeEnum> = (tornItem?.type.toLowerCase() as Lowercase<TornItemTypeEnum>) ?? "other";
			const subType: Lowercase<TornItemWeaponTypeEnum> = (tornItem?.sub_type?.toLowerCase() as Lowercase<TornItemWeaponTypeEnum>) ?? null;

			let category: TableCategory;
			switch (itemType) {
				case "plushie":
				case "flower":
				case "drug":
					category = itemType;
					break;
				case "weapon":
					category = subType === "temporary" ? "temporary" : "weapon";
					break;
				case "armor":
					category = "defensive";
					break;
				default:
					category = "other";
					break;
			}

			const cost = item.cost;
			let totalCost = amount * cost;

			if (getTravelType() === "standard") totalCost += country.cost;

			const marketValue = tornItem?.value.market_price ?? 0;
			const sellValue = tornItem?.value.sell_price ?? null;
			let value: number | "N/A";
			let isSellValue: boolean;
			const time = country.time * getTimeModifier(getTravelType());
			let profitItem: number | "N/A", profitMinute: number | "N/A", profit: number | "N/A";
			if (tornItem !== null && marketValue !== 0) {
				const applySalesTax = findElement<HTMLInputElement>("#apply-sales-tax", content).checked;
				const sellAnonymously = findElement<HTMLInputElement>("#sell-anonymously", content).checked;

				const information = saleInformation(marketValue, sellValue, amount, applySalesTax, sellAnonymously);
				value = information.value;
				isSellValue = information.isSellValue;

				profit = information.net - totalCost;
				profitItem = dropDecimals(profit / amount);
				profitMinute = dropDecimals(profit / (time * 2));
			} else {
				value = "N/A";
				isSellValue = false;
				profitItem = "N/A";
				profitMinute = "N/A";
				profit = "N/A";
			}

			return elementBuilder({
				type: "div",
				class: "row",
				html: `
						<div class="country">
							<img class="flag" src="/images/v2/travel_agency/flags/fl_${country.image}.svg" alt="${country.name}" title="${country.name}"/>
							<span class="name">${country.name}</span>
						</div>
						<a class="item" target="_blank" href="https://www.torn.com/page.php?sid=ItemMarket#/market/view=search&itemID=${item.id}&itemName=${item.name}&itemType=${tornItem?.type ?? ""}">
							<img class="icon" src="/images/items/${item.id}/small.png" alt="${item.name}" title="${item.name}"/>
							<span>${item.name}</a>
						</a>
						<div class="stock" data-value="${item.quantity}">
							<span>${formatNumber(item.quantity)}</span>		
							<div class="break advanced"></div>		
							<span class="update basic">&nbsp;(${formatTime({ seconds: lastUpdate }, { type: "ago" })})</span>		
							<span class="update advanced">(${formatTime({ seconds: lastUpdate }, { type: "ago", short: true })})</span>				
						</div>
						<div class="buy-price advanced" data-value="${item.cost}">
							${formatNumber(item.cost, { shorten: true, currency: true })}
						</div>
						<div 
							class="market-value advanced" 
							data-value="${typeof value !== "number" ? 0 : value}"
							${isSellValue ? "title='Sell to the game for best value'" : ""}
						>
							${formatNumber(value, { shorten: true, currency: true })}
							${isSellValue ? "<sup>*</sup>" : ""}
						</div>
						<div class="profit-item advanced ${getValueClass(profitItem)}" data-value="${typeof profitItem !== "number" ? 0 : profitItem}">
							${formatNumber(profitItem, { shorten: true, currency: true, forceOperation: true })}
						</div>
						<div class="profit-minute ${getValueClass(profitMinute)}" data-value="${typeof profitMinute !== "number" ? 0 : profitMinute}">
							${formatNumber(profitMinute, { shorten: true, currency: true, forceOperation: true })}
						</div>
						<div class="profit advanced ${getValueClass(profit)}" data-value="${typeof profit !== "number" ? 0 : profit}">
							${formatNumber(profit, { shorten: true, currency: true, forceOperation: true })}
						</div>
						<div class="money advanced" data-value="${totalCost}">
							${formatNumber(totalCost, { shorten: true, currency: true })}
						</div>
					`,
				dataset: {
					country: country.country,
					category,
					marketValue,
					sellValue: sellValue ?? 0,
					cost,
					travelCost: getTravelType() === "standard" ? country.cost : 0,
					time: country.time,
					stock: item.quantity,
				},
			});
		}
	}

	async function startFlyingTable() {
		let isOpened = new URLSearchParams(location.search).get("travel") === "true";

		void showIcon();
		await createTable();

		if (isOpened) showTable();
		else hideTable();

		async function showIcon() {
			const ttTopLinks = await createTTTopLinks();

			ttTopLinks.appendChild(
				elementBuilder({
					type: "div",
					class: "tt-travel-wrapper",
					attributes: {
						"aria-labelledby": "travel-table",
					},
					children: [PHFillAirplane(), mobile ? null : elementBuilder({ type: "span", text: isOpened ? "Home" : "Travel Table" })],
					events: {
						click: changeState,
					},
				}),
			);

			function changeState() {
				isOpened = !isOpened;

				const searchParams = new URLSearchParams(location.search);
				searchParams.set("travel", `${isOpened}`);
				history.pushState(null, "", `${location.pathname}?${searchParams.toString()}`);

				const travelText = findElement(".tt-travel-wrapper span", true);
				if (travelText) travelText.textContent = isOpened ? "Home" : "Travel Table";

				if (isOpened) showTable();
				else hideTable();
			}
		}

		function showTable() {
			findElement("#travel-root", true)?.classList.add("tt-travel-table-hide-plane");

			findContainer("Travel Destinations")!.classList.remove("tt-hidden");
		}

		function hideTable() {
			findElement("#travel-root", true)?.classList.remove("tt-travel-table-hide-plane");

			findContainer("Travel Destinations")!.classList.add("tt-hidden");
		}
	}
}

function getValueClass(value: number | "N/A") {
	if (value === "N/A") return "";

	return value > 0 ? "positive" : "negative";
}

function saleInformation(marketValue: number, sellValue: number | null, amount: number, applySalesTax: boolean, sellAnonymously: boolean) {
	const marketTotal = marketValue * amount;
	const salesTax = applySalesTax ? Math.ceil((marketTotal * SALES_TAX) / 100) : 0;
	const anonymousTax = sellAnonymously ? Math.ceil((marketTotal * ANONYMOUS_TAX) / 100) : 0;
	const marketNet = marketTotal - salesTax - anonymousTax;

	if (sellValue) {
		const sellNet = sellValue * amount;
		if (sellNet >= marketNet) return { isSellValue: true, value: sellValue, net: sellNet };
	}

	return { isSellValue: false, value: marketValue, net: marketNet };
}

function setProfitCell(element: HTMLElement, value: number) {
	element.classList.remove("positive", "negative");
	element.classList.add(getValueClass(value));
	element.textContent = formatNumber(value, { shorten: true, currency: true, forceOperation: true });
	element.dataset.value = value.toString();
}

function setMarketValueCell(element: HTMLElement, value: number, isSellValue: boolean) {
	element.dataset.value = value.toString();
	element.innerHTML = `${formatNumber(value, { shorten: true, currency: true })}${isSellValue ? "<sup>*</sup>" : ""}`;

	if (isSellValue) element.title = "Sell to the game for best value";
	else element.removeAttribute("title");
}

function getSelectedCategories(content: Element) {
	return findAllElements(".categories input[name='item']:checked", content)
		.map((el) => el.dataset.category)
		.filter((category) => category !== undefined);
}

function getSelectedCountries(content: Element) {
	return findAllElements(".countries .flag.selected", content)
		.map((el) => el.dataset.country)
		.filter((country) => country !== undefined);
}

function updateTable(content: Element) {
	const table = findElement("#tt-travel-table", true);
	if (!table) return;

	const categories = getSelectedCategories(content);
	const countries = getSelectedCountries(content);
	const hideOutOfStock = findElement<HTMLInputElement>("#hide-out-of-stock", content).checked;

	for (const row of findAllElements(".row:not(.header)", table)) {
		const country = row.dataset.country!;
		const category = row.dataset.category!;
		const stock = row.dataset.stock!;

		if (
			(categories.length > 0 && !categories.includes(category)) ||
			(countries.length > 0 && !countries.includes(country)) ||
			(hideOutOfStock && !parseInt(stock))
		)
			row.classList.add("tt-hidden");
		else row.classList.remove("tt-hidden");
	}
}

function updateValues() {
	const content = findContainer("Travel Destinations", { selector: ":scope > main" })!;
	const table = findElement("#tt-travel-table", content, true);
	if (!table) return;

	const amount = parseInt(findElement<HTMLInputElement>("#travel-items", content).value);
	const applySalesTax = findElement<HTMLInputElement>("#apply-sales-tax", content).checked;
	const sellAnonymously = findElement<HTMLInputElement>("#sell-anonymously", content).checked;

	for (const row of findAllElements(".row:not(.header)", table)) {
		const { marketValue, sellValue, cost, travelCost, time } = toCorrectType(row.dataset);
		if (!cost) continue;

		const modifiedTime = time * getTimeModifier(getTravelType());
		const totalCost = amount * cost + travelCost;
		if (marketValue) {
			const route = saleInformation(marketValue, sellValue, amount, applySalesTax, sellAnonymously);

			const profit = route.net - totalCost;
			const profitItem = dropDecimals(profit / amount);
			const profitMinute = dropDecimals(profit / (modifiedTime * 2));

			setProfitCell(findElement(".profit-item", row), profitItem);
			setProfitCell(findElement(".profit-minute", row), profitMinute);
			setProfitCell(findElement(".profit", row), profit);

			setMarketValueCell(findElement(".market-value", row), route.value, route.isSellValue);
		}

		findElement(".money", row).textContent = formatNumber(totalCost, { shorten: true, currency: true });
	}

	resortTable(table);
}

function getTravelCount(type?: TravelType) {
	if (!type) type = getTravelType();

	let count = 10;

	if (hasAPIData() && settings.apiUsage.user.perks) {
		count += userdata.perks.enhancer
			.map((perk) => perk.match(/\+ (\d+) Travel items \(.* Suitcase\)/i))
			.filter((result) => !!result)
			.map((result) => parseInt(result[1]))
			.reduce((a, b) => a + b, 0);
		count += userdata.perks.job
			.filter((perk) => perk.includes("travel") && (perk.includes("item") || perk.includes("capacity")))
			.map((perk) => parseInt(perk.replace("+ ", "").split(" ")[0]))
			.reduce((a, b) => a + b, 0);
		count += userdata.perks.faction
			.filter((perk) => perk.includes("travel") && perk.includes("capacity"))
			.map((result) => convertToNumber(result))
			.reduce((a, b) => a + b, 0);
		count += userdata.perks.book
			.filter((perk) => perk.includes("travel capacity"))
			.map((perk) => parseInt(perk.replace("+ ", "").split(" ")[0]))
			.reduce((a, b) => a + b, 0);
	}

	if (type !== "standard") count += 5;

	return count;
}

function getTimeModifier(type: TravelType) {
	switch (type) {
		case "standard":
			return 1;
		case "airstrip":
			return 0.7;
		case "private":
			return 0.5;
		case "business":
			return 0.3;
		default:
			logger.error(`Unknown travel type '${type}'!`);
			return 1;
	}
}

function getTravelType(): TravelType {
	if (getPage() === "travel") {
		const element = findElement<HTMLInputElement>("input[name='travelType'][aria-checked='true']", true);

		if (!element) return hasAPIData() ? getAPIType() : "standard";
		else return toCorrectMethod(element.value);
	} else {
		return hasAPIData() ? getAPIType() : "standard";
	}

	function getAPIType(): TravelType {
		if (!hasAPIData() || !settings.apiUsage.user.travel) return "standard";

		return toCorrectMethod(userdata.travel.method?.toLowerCase() ?? null);
	}

	function toCorrectMethod(method: string | null) {
		switch (method) {
			case "1":
			case "standard":
				return "standard";
			case "2":
			case "airstrip":
				return "airstrip";
			case "3":
			case "private":
				return "private";
			case "4":
			case "business":
				return "business";
			default:
				logger.info("Detected unknown travel type.", method);
				return "standard";
		}
	}
}

export default class TravelTableFeature extends Feature {
	constructor() {
		super("Travel Table", "travel");
	}

	override precondition() {
		return !isAbroad();
	}

	override isEnabled() {
		return settings.pages.travel.table;
	}

	override initialise() {
		initialise();
	}

	override async execute() {
		await startTable();
	}

	override storageKeys() {
		return ["settings.pages.travel.table", "settings.pages.travel.autoTravelTableCountry", "settings.external.yata", "settings.external.prometheus"];
	}

	override requirements() {
		if (!hasAPIData()) return "No API data!";
		else if (!settings.external.yata && !settings.external.prometheus && !settings.external.tornintel) return "Prometheus, Torn Intel and YATA not enabled";
		else if (isCaptcha()) return "Captcha present.";

		return true;
	}
}
