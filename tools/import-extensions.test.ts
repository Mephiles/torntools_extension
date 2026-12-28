import { describe, expect, it } from "bun:test";
import { rewriteImportsInSource } from "./import-extensions.ts";
import type { RewriteContext } from "./import-extensions.ts";

function createContext(resolved: Record<string, string>): RewriteContext {
	return {
		localAliases: ["@common/", "@svelte/", "@extension/", "@/", "~/"],
		resolve: (specifier) => resolved[specifier] ?? null,
	};
}

describe("rewriteImportsInSource", () => {
	it("adds extensions to relative and alias imports", () => {
		const source = [
			'import { a } from "./a";',
			'import type { B } from "@common/b";',
			'export * from "../shared";',
			'await import("./lazy");',
			'import "./side-effect";',
			'import React from "react";',
			'import { x } from "./already.ts";',
			'import styles from "./styles.css";',
			'import Component from "./Component.svelte";',
		].join("\n");
		const context = createContext({
			"./a": "/repo/src/a.ts",
			"@common/b": "/repo/src/b.ts",
			"../shared": "/repo/shared.ts",
			"./lazy": "/repo/src/lazy.ts",
			"./side-effect": "/repo/src/side-effect.ts",
			"./already.ts": "/repo/src/already.ts",
		});

		const result = rewriteImportsInSource("/repo/src/test.ts", source, context);

		expect(result.errors).toEqual([]);
		expect(result.text).toBe(
			[
				'import { a } from "./a.ts";',
				'import type { B } from "@common/b.ts";',
				'export * from "../shared.ts";',
				'await import("./lazy.ts");',
				'import "./side-effect.ts";',
				'import React from "react";',
				'import { x } from "./already.ts";',
				'import styles from "./styles.css";',
				'import Component from "./Component.svelte";',
			].join("\n"),
		);
		expect(result.changes.map((change) => [change.from, change.to])).toEqual([
			["./a", "./a.ts"],
			["@common/b", "@common/b.ts"],
			["../shared", "../shared.ts"],
			["./lazy", "./lazy.ts"],
			["./side-effect", "./side-effect.ts"],
		]);
	});

	it("normalizes JavaScript specifiers to their TypeScript target", () => {
		const source = ['import { a } from "./a.js";', 'import { b } from "./b.js";', 'import c from "./c.types";', 'import d from "./d";'].join("\n");
		const context = createContext({
			"./a.js": "/repo/src/a.ts",
			"./b.js": "/repo/src/b.js",
			"./c.types": "/repo/src/c.types.ts",
			"./d": "/repo/src/d.d.ts",
		});

		const result = rewriteImportsInSource("/repo/src/test.ts", source, context);

		expect(result.errors).toEqual([]);
		expect(result.text).toBe(
			['import { a } from "./a.ts";', 'import { b } from "./b.js";', 'import c from "./c.types.ts";', 'import d from "./d.d.ts";'].join("\n"),
		);
	});

	it("skips directory imports but extends explicit index files", () => {
		const source = [
			'import { a } from "./feature";',
			'import { b } from "./feature/";',
			'import { c } from "./feature/index";',
			'import { d } from "./feature/index.js";',
		].join("\n");
		const context = createContext({
			"./feature": "/repo/src/feature/index.ts",
			"./feature/": "/repo/src/feature/index.ts",
			"./feature/index": "/repo/src/feature/index.ts",
			"./feature/index.js": "/repo/src/feature/index.ts",
		});

		const result = rewriteImportsInSource("/repo/src/test.ts", source, context);

		expect(result.errors).toEqual([]);
		expect(result.text).toBe(
			[
				'import { a } from "./feature";',
				'import { b } from "./feature/";',
				'import { c } from "./feature/index.ts";',
				'import { d } from "./feature/index.ts";',
			].join("\n"),
		);
	});

	it("reports unresolvable local imports and ignores unresolvable assets", () => {
		const source = ['import { a } from "./missing";', 'import { b } from "./missing.js";', 'import "./missing.css";'].join("\n");
		const context = createContext({});

		const result = rewriteImportsInSource("/repo/src/test.ts", source, context);

		expect(result.changes).toEqual([]);
		expect(result.errors).toEqual([
			{ line: 1, specifier: "./missing" },
			{ line: 2, specifier: "./missing.js" },
		]);
	});

	it("preserves query suffixes", () => {
		const source = ['import data from "./data?raw";', 'import icon from "./icon.svg?url";'].join("\n");
		const context = createContext({ "./data": "/repo/src/data.ts" });

		const result = rewriteImportsInSource("/repo/src/test.ts", source, context);

		expect(result.errors).toEqual([]);
		expect(result.text).toBe(['import data from "./data.ts?raw";', 'import icon from "./icon.svg?url";'].join("\n"));
	});

	it("rewrites Svelte script blocks", () => {
		const source = `<script lang="ts">
	import { a } from "./a";
	import type { B } from "@common/b";
</script>

<div>{"import x from './x'"}</div>
`;
		const context = createContext({
			"./a": "/repo/src/a.ts",
			"@common/b": "/repo/src/b.ts",
		});

		const result = rewriteImportsInSource("/repo/src/Component.svelte", source, context);

		expect(result.errors).toEqual([]);
		expect(result.text).toBe(`<script lang="ts">
	import { a } from "./a.ts";
	import type { B } from "@common/b.ts";
</script>

<div>{"import x from './x'"}</div>
`);
	});
});
