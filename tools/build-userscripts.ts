import { readFileSync, readdirSync } from "node:fs";
import type { Dirent } from "node:fs";
import { rm } from "node:fs/promises";
import { resolve } from "node:path";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import type { UserscriptMetadata } from "@userscripts/entries/userscript-metadata";
import { build, minify } from "vite";
import monkey from "vite-plugin-monkey";

const root = resolve(import.meta.dirname, "..");
const outputDir = resolve(root, ".output/userscripts");
const author = "DeKleineKobini [2114440] and the TornTools team";
const icon = "https://www.google.com/s2/favicons?sz=64&domain=torn.com";

const aliases = {
	// WXT has claimed this alias, and thus is only allowed for extensions.
	"@": "NOT_ALLOWED",
	// Keep migrations out of userscript bundles (never executed there).
	"@common/utilities/storage/migrations": resolve(root, "src/userscripts/runtime/migrations-noop.ts"),
	"@common": resolve(root, "src/common"),
	"@features": resolve(root, "src/common/features"),
	"@svelte": resolve(root, "src/extension/svelte"),
	"@userscripts": resolve(root, "src/userscripts"),
};

/**
 * Minify only what end users cannot read anyway: dependencies (the Svelte runtime is the bulk) and the JS the Svelte
 * compiler generates. Handwritten sources stay readable in the published bundle.
 */
const minifyGeneratedCode = {
	name: "minify-generated-code",
	enforce: "post",
	async transform(code: string, id: string) {
		const isDependency = id.includes("node_modules") && /\.[cm]?js$/.test(id);
		const isCompiledSvelte = id.endsWith(".svelte") && !id.includes("?");
		if (!isDependency && !isCompiledSvelte) return;

		const result = await minify(id, code, { module: true, compress: true, mangle: true });
		if (result.errors.length) throw new Error(`Failed to minify ${id}: ${result.errors.map((error) => error.message).join("; ")}`);

		return { code: result.code, map: null };
	},
};

async function buildUserscript(entryName: string, userscript: UserscriptMetadata, fileSuffix: string, beta = false, dev = false) {
	const name = `TORN: TornTools - ${userscript.name}${beta ? " BETA" : ""}${dev ? " DEV" : ""}`;
	const namespace = `torntools.${entryName}${beta ? "--beta" : ""}${dev ? "--dev" : ""}`;
	const version = `${dev ? "dev-" : ""}${userscript.version}${beta ? "-beta" : ""}`;

	await build({
		root,
		configFile: false,
		publicDir: false,
		define: {
			__TT_ENV__: JSON.stringify(dev ? "development" : beta ? "beta" : "production"),
			// TornPDA exposes an empty GM.info.script, so the identity is baked in instead.
			__TT_SCRIPT_NAME__: JSON.stringify(name),
			__TT_SCRIPT_NAMESPACE__: JSON.stringify(namespace),
			__TT_SCRIPT_VERSION__: JSON.stringify(version),
		},
		resolve: { alias: aliases },
		plugins: [
			svelte(),
			dev ? null : minifyGeneratedCode,
			monkey({
				entry: `src/userscripts/entries/${entryName}/${entryName}.user.ts`,
				userscript: {
					name,
					namespace,
					version,
					description: userscript.description,
					author,
					license: "GPL-3.0-or-later",
					icon,
					match: userscript.matches,
					"run-at": userscript.runAt,
					supportURL: "https://github.com/Mephiles/torntools_extension/issues",
					contributionURL: "https://buymeacoffee.com/dekleinekobini",
					connect: userscript.connect,
				},
				build: {
					fileName: `${entryName}${fileSuffix}`,
					metaFileName: false,
					// Detect GM_* usage in the bundle and bake @grant lines in during this single build.
					autoGrant: true,
				},
			}),
		],
		css: {
			modules: {
				localsConvention: "camelCase",
			},
		},
		build: {
			emptyOutDir: false,
			minify: false,
			outDir: outputDir,
			sourcemap: false,
			target: ["chrome109", "firefox128", "edge109"],
		},
	});
}

function detectPermissionsFromOutput(filePath: string): string[] {
	const code = readFileSync(filePath, "utf-8");
	return [...code.matchAll(/^\/\/ @grant\s+(.+)$/gm)].map((match) => match[1]);
}

const targetEntry = process.argv[2]?.startsWith("--") ? undefined : process.argv[2];
const isBeta = process.argv.includes("--beta");
const isDev = process.argv.includes("--dev");
const concurrencyFlag = process.argv.indexOf("--concurrency");
const CONCURRENCY = concurrencyFlag !== -1 ? Math.max(1, Number(process.argv[concurrencyFlag + 1])) : 5;

if (!targetEntry) {
	await rm(outputDir, { recursive: true, force: true });
}

const entriesPath = "src/userscripts/entries";
const metadataFileName = "metadata.ts";
const entries = readdirSync(entriesPath, { withFileTypes: true });
const targets = entries.filter((entry): entry is Dirent => entry.isDirectory() && (!targetEntry || entry.name === targetEntry));

async function buildEntry(entry: Dirent): Promise<string> {
	const metadataPath = resolve(root, entriesPath, entry.name, metadataFileName);

	try {
		const module = await import(metadataPath);
		const metadata = module.default as UserscriptMetadata;

		await buildUserscript(entry.name, metadata, `.user.js`, isBeta, isDev);

		const outputPath = resolve(outputDir, `${entry.name}.user.js`);
		const permissions = detectPermissionsFromOutput(outputPath);

		return `${metadata.name}: ${permissions.join(", ") || "none"}`;
	} catch (error) {
		console.error(`Failed building [${entry.name}]:`, error);
		return "";
	}
}

const results: string[] = [];
let next = 0;
await Promise.all(
	Array.from({ length: Math.min(CONCURRENCY, targets.length) }, async () => {
		while (next < targets.length) {
			const index = next++;
			results[index] = await buildEntry(targets[index]);
		}
	}),
);

results.filter((result) => !!result).forEach((result) => console.log(result));
