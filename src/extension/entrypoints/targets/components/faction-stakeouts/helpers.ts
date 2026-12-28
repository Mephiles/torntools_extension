import type { FactionStakeoutEntry, StoredFactionStakeouts } from "@common/utilities/storage/default-database.ts";
import type { FactionStakeoutAlerts, FactionStakeoutRow } from "./columns.ts";

export function getFactionStakeoutRows(source: StoredFactionStakeouts | undefined): FactionStakeoutRow[] {
	return [...(source?.list ?? [])].sort((a, b) => a.order - b.order).map(getFactionStakeoutRow);
}

function getFactionStakeoutRow(entry: FactionStakeoutEntry): FactionStakeoutRow {
	return {
		id: entry.id,
		info: entry.info,
		alerts: getAlerts(entry.alerts),
	};
}

export function getStoredFactionStakeouts(sourceRows: FactionStakeoutRow[], currentDate = 0): StoredFactionStakeouts {
	const now = Date.now();
	return {
		date: currentDate,
		list: sourceRows.map((row) => ({ id: row.id, order: now, info: row.info, alerts: row.alerts })),
	};
}

export function getAlerts(alerts?: Partial<FactionStakeoutAlerts>): FactionStakeoutAlerts {
	return {
		chainReaches: typeof alerts?.chainReaches === "number" ? alerts.chainReaches : false,
		memberCountDrops: typeof alerts?.memberCountDrops === "number" ? alerts.memberCountDrops : false,
		rankedWarStarts: alerts?.rankedWarStarts ?? false,
		inRaid: alerts?.inRaid ?? false,
		inTerritoryWar: alerts?.inTerritoryWar ?? false,
	};
}
