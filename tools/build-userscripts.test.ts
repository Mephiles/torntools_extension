import { describe, expect, it } from "bun:test";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");

describe("userscript builds", () => {
	it("keeps database migrations out of the bundle", () => {
		execFileSync("bun", ["tools/build-userscripts.ts", "align-left"], { cwd: root, stdio: "pipe" });

		const bundle = readFileSync(resolve(root, ".output/userscripts/align-left.user.js"), "utf8");
		expect(bundle).not.toContain("43fae1f2-5568-4ae5-b12f-f3625e1e58c6");
	}, 30_000);
});
