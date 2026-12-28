import { hasAPIData } from "@common/utilities/connections/api.ts";
import { settings, userdata } from "@common/utilities/storage/database.ts";
import { getNextChainBonus } from "@common/utilities/torn.ts";

let context: { canvas: OffscreenCanvas; canvasContext: OffscreenCanvasRenderingContext2D } | undefined;

export async function showIconBars() {
	if (!settings.apiUsage.user.bars || !hasAPIData() || !settings.pages.icon.global) {
		await browser.action.setIcon({ path: browser.runtime.getURL("/images/icon_128.png") });
		return;
	}

	let barCount = 0;
	if (settings.pages.icon.energy) barCount++;
	if (settings.pages.icon.nerve) barCount++;
	if (settings.pages.icon.happy) barCount++;
	if (settings.pages.icon.life) barCount++;
	if (settings.pages.icon.chain && userdata.bars.chain && userdata.bars.chain.current > 0) barCount++;
	if (settings.pages.icon.travel && userdata.travel.time_left > 0) barCount++;

	let canvas: OffscreenCanvas;
	let canvasContext: OffscreenCanvasRenderingContext2D;
	if (!context) {
		canvas = new OffscreenCanvas(128, 128);
		canvasContext = canvas.getContext("2d", { willReadFrequently: true })!;

		context = { canvas, canvasContext };
	} else {
		canvas = context.canvas;
		canvasContext = context.canvasContext;
	}

	canvasContext.fillStyle = "#fff";
	canvasContext.fillRect(0, 0, canvas.width, canvas.height);

	const padding = 10;
	const barHeight = (canvas.height - (barCount + 1) * 10) / barCount;
	const barWidth = canvas.width - padding * 2;

	const BAR_COLORS = {
		energy: "#7cc833",
		nerve: "#b3382c",
		happy: "#e3e338",
		life: "#7b98ee",
		chain: "#333",
		travel: "#d961ee",
	};

	let y = padding;

	(Object.keys(BAR_COLORS) as (keyof typeof BAR_COLORS)[]).forEach((key) => {
		if (!settings.pages.icon[key]) return;

		if (key === "travel") {
			if (userdata.travel.time_left <= 0) return;
		} else if (key === "chain") {
			if (!userdata.bars.chain || userdata.bars.chain.current === 0) return;
		} else if (!userdata.bars[key]) return;

		let current: number, maximum: number;
		if (key === "travel") {
			const arrivalAt = userdata.travel.arrival_at;
			const departedAt = userdata.travel.departed_at;
			if (arrivalAt === null || departedAt === null) return;

			const totalTrip = arrivalAt - departedAt;

			current = totalTrip - userdata.travel.time_left;
			maximum = totalTrip;
		} else if (key === "chain") {
			const chain = userdata.bars.chain;
			if (!chain) return;

			current = chain.current;
			maximum = chain.max;

			if (current !== maximum) {
				const next = getNextChainBonus(current);
				if (next !== undefined) maximum = next;
			}
		} else {
			current = userdata.bars[key].current;
			maximum = userdata.bars[key].maximum;
		}

		let width = barWidth * (current / maximum);
		width = Math.min(width, barWidth);

		canvasContext.fillStyle = BAR_COLORS[key];
		canvasContext.fillRect(padding, y, width, barHeight);

		y += barHeight + padding;
	});

	await browser.action.setIcon({ imageData: canvasContext.getImageData(0, 0, canvas.width, canvas.height) });
}
