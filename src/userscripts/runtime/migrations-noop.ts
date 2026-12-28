// noinspection JSUnusedGlobalSymbols

import type { Database } from "@common/utilities/storage/database.ts";

/**
 * Userscript builds alias `@common/utilities/storage/migrations.ts` to this module so the
 * migration scripts are not bundled (they are never executed in userscripts).
 */
export function executeMigrationScripts(_storage: Database, _oldStorage: unknown): Promise<void> {
	return Promise.resolve();
}

export interface StoredMigration {
	id: string;
}

/** Storage recovery derives the applied history from this list, so it has to exist even when no scripts are bundled. */
export const MIGRATIONS: StoredMigration[] = [];
