import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, extname, relative, resolve } from "node:path";
import ts from "typescript";

const REPOSITORY_ROOT = resolve(import.meta.dirname, "..");
const SOURCE_ROOTS = ["src", "tools", "docs/src"];
const SOURCE_EXTENSIONS = new Set([".ts", ".tsx", ".svelte"]);
const RESOLVABLE_EXTENSIONS = [".d.ts", ".tsx", ".mts", ".cts", ".ts", ".jsx", ".mjs", ".cjs", ".js"];
const SCRIPT_TAG_REGEX = /<script\b[^>]*>([\s\S]*?)<\/script>/g;

export interface ImportChange {
	line: number;
	from: string;
	to: string;
}

export interface ImportError {
	line: number;
	specifier: string;
}

export interface RewriteResult {
	text: string;
	changes: ImportChange[];
	errors: ImportError[];
}

export type SpecifierResolver = (specifier: string, containingFile: string) => string | null;

export interface RewriteContext {
	localAliases: string[];
	resolve: SpecifierResolver;
}

interface Replacement {
	start: number;
	end: number;
	text: string;
}

function lineNumberAt(text: string, offset: number): number {
	let line = 1;
	for (let index = 0; index < offset; index++) {
		if (text.charCodeAt(index) === 10) line++;
	}
	return line;
}

function stripExtension(fileName: string): string {
	const extension = RESOLVABLE_EXTENSIONS.find((candidate) => fileName.endsWith(candidate));
	return extension ? fileName.slice(0, -extension.length) : fileName;
}

function isLocalSpecifier(specifier: string, localAliases: string[]): boolean {
	if (specifier === "." || specifier === ".." || specifier.startsWith("./") || specifier.startsWith("../")) return true;
	return localAliases.some((alias) => (alias.endsWith("/") ? specifier.startsWith(alias) : specifier === alias));
}

function splitSpecifier(specifier: string): { path: string; suffix: string } {
	const suffixIndex = specifier.search(/[?#]/);
	if (suffixIndex === -1) return { path: specifier, suffix: "" };
	return { path: specifier.slice(0, suffixIndex), suffix: specifier.slice(suffixIndex) };
}

function hasUnresolvableAssetExtension(specifierPath: string): boolean {
	if (RESOLVABLE_EXTENSIONS.some((extension) => specifierPath.endsWith(extension))) return false;
	return extname(specifierPath.split("/").at(-1) ?? "") !== "";
}

function isDirectoryImport(specifierPath: string, resolvedFileName: string): boolean {
	if (specifierPath.endsWith("/")) return true;
	if (stripExtension(basename(resolvedFileName)) !== "index") return false;
	return stripExtension(specifierPath.split("/").at(-1) ?? "") !== "index";
}

function fileExtension(fileName: string): string {
	return fileName.endsWith(".d.ts") ? ".d.ts" : extname(fileName);
}

function addExtension(specifierPath: string, resolvedFileName: string): string {
	const actualExtension = fileExtension(resolvedFileName);
	if (specifierPath.endsWith(actualExtension)) return specifierPath;

	const currentExtension = RESOLVABLE_EXTENSIONS.find((extension) => specifierPath.endsWith(extension));
	if (currentExtension) return specifierPath.slice(0, -currentExtension.length) + actualExtension;

	return specifierPath + actualExtension;
}

function isStringLiteralLike(node: ts.Node): node is ts.StringLiteral | ts.NoSubstitutionTemplateLiteral {
	return ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node);
}

function rewriteCode(fileName: string, code: string, context: RewriteContext): RewriteResult {
	const sourceFile = ts.createSourceFile(fileName, code, ts.ScriptTarget.Latest, true, fileName.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
	const replacements: Replacement[] = [];
	const changes: ImportChange[] = [];
	const errors: ImportError[] = [];

	const handleLiteral = (literal: ts.StringLiteral | ts.NoSubstitutionTemplateLiteral) => {
		const specifier = literal.text;
		const { path: specifierPath, suffix } = splitSpecifier(specifier);
		if (!isLocalSpecifier(specifierPath, context.localAliases)) return;

		const resolvedFileName = context.resolve(specifierPath, fileName);
		if (!resolvedFileName) {
			if (hasUnresolvableAssetExtension(specifierPath)) return;
			errors.push({ line: lineNumberAt(code, literal.getStart(sourceFile)), specifier });
			return;
		}

		if (isDirectoryImport(specifierPath, resolvedFileName)) return;

		const updatedSpecifier = addExtension(specifierPath, resolvedFileName) + suffix;
		if (updatedSpecifier === specifier) return;

		const start = literal.getStart(sourceFile);
		changes.push({ line: lineNumberAt(code, start), from: specifier, to: updatedSpecifier });
		replacements.push({ start, end: literal.getEnd(), text: JSON.stringify(updatedSpecifier) });
	};

	const visit = (node: ts.Node) => {
		if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier)) {
			handleLiteral(node.moduleSpecifier);
		} else if (ts.isExportDeclaration(node) && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) {
			handleLiteral(node.moduleSpecifier);
		} else if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) {
			const argument = node.arguments[0];
			if (argument && isStringLiteralLike(argument)) handleLiteral(argument);
		} else if (ts.isImportTypeNode(node) && ts.isLiteralTypeNode(node.argument) && ts.isStringLiteral(node.argument.literal)) {
			handleLiteral(node.argument.literal);
		} else if (ts.isExternalModuleReference(node) && ts.isStringLiteral(node.expression)) {
			handleLiteral(node.expression);
		}

		ts.forEachChild(node, visit);
	};

	visit(sourceFile);

	let text = code;
	for (const replacement of replacements.sort((a, b) => b.start - a.start)) {
		text = text.slice(0, replacement.start) + replacement.text + text.slice(replacement.end);
	}
	return { text, changes, errors };
}

function rewriteSvelte(fileName: string, content: string, context: RewriteContext): RewriteResult {
	const changes: ImportChange[] = [];
	const errors: ImportError[] = [];
	let output = "";
	let cursor = 0;

	for (const match of content.matchAll(SCRIPT_TAG_REGEX)) {
		const tagStart = match.index ?? 0;
		const contentStart = tagStart + match[0].indexOf(">") + 1;
		const scriptContent = match[1] ?? "";
		const contentEnd = contentStart + scriptContent.length;

		output += content.slice(cursor, contentStart);
		const block = rewriteCode(fileName, scriptContent, context);
		output += block.text;

		const lineOffset = lineNumberAt(content, contentStart) - 1;
		for (const change of block.changes) changes.push({ ...change, line: change.line + lineOffset });
		for (const error of block.errors) errors.push({ ...error, line: error.line + lineOffset });

		cursor = contentEnd;
	}

	output += content.slice(cursor);
	return { text: output, changes, errors };
}

export function rewriteImportsInSource(fileName: string, content: string, context: RewriteContext): RewriteResult {
	return fileName.endsWith(".svelte") ? rewriteSvelte(fileName, content, context) : rewriteCode(fileName, content, context);
}

function getLocalAliases(paths: ts.MapLike<string[]> | undefined): string[] {
	const aliases = new Set<string>();
	for (const pattern of Object.keys(paths ?? {})) {
		const starIndex = pattern.indexOf("*");
		if (starIndex === -1) {
			aliases.add(pattern);
			aliases.add(pattern + "/");
		} else {
			const prefix = pattern.slice(0, starIndex);
			if (prefix) aliases.add(prefix);
		}
	}
	return [...aliases];
}

function createContext(root: string): RewriteContext {
	const configPath = ts.findConfigFile(root, ts.sys.fileExists, "tsconfig.json");
	if (!configPath) throw new Error(`Could not find tsconfig.json under ${root}`);

	const configFile = ts.readConfigFile(configPath, ts.sys.readFile);
	if (configFile.error) throw new Error(ts.flattenDiagnosticMessageText(configFile.error.messageText, "\n"));

	const parsed = ts.parseJsonConfigFileContent(configFile.config, ts.sys, dirname(configPath), undefined, configPath);
	const compilerOptions = parsed.options;

	return {
		localAliases: getLocalAliases(compilerOptions.paths),
		resolve(specifier, containingFile) {
			const result = ts.resolveModuleName(specifier, containingFile, compilerOptions, ts.sys);
			return result.resolvedModule?.resolvedFileName ?? null;
		},
	};
}

function collectSourceFiles(directory: string): string[] {
	const files: string[] = [];
	const entries = readdirSync(directory, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
	for (const entry of entries) {
		const path = resolve(directory, entry.name);
		if (entry.isDirectory()) {
			if (entry.name === "node_modules" || entry.name === "dist" || entry.name === ".astro") continue;
			files.push(...collectSourceFiles(path));
		} else if (entry.isFile() && SOURCE_EXTENSIONS.has(extname(entry.name))) {
			files.push(path);
		}
	}
	return files;
}

if (import.meta.main) {
	const checkOnly = process.argv.includes("--check");
	const context = createContext(REPOSITORY_ROOT);
	const files = SOURCE_ROOTS.flatMap((root) => collectSourceFiles(resolve(REPOSITORY_ROOT, root)));

	let totalChanges = 0;
	let totalErrors = 0;
	let changedFiles = 0;

	for (const file of files) {
		const original = readFileSync(file, "utf8");
		const result = rewriteImportsInSource(file, original, context);
		const relativePath = relative(REPOSITORY_ROOT, file);

		for (const error of result.errors) {
			console.error(`${relativePath}:${error.line} cannot resolve local import "${error.specifier}"`);
		}
		totalErrors += result.errors.length;
		totalChanges += result.changes.length;

		if (checkOnly) {
			for (const change of result.changes) {
				console.error(`${relativePath}:${change.line} import "${change.from}" should be "${change.to}"`);
			}
		} else if (result.text !== original) {
			writeFileSync(file, result.text);
			changedFiles++;
		}
	}

	if (totalErrors > 0 || (checkOnly && totalChanges > 0)) process.exit(1);
	if (!checkOnly) console.log(`Fixed ${totalChanges} import${totalChanges === 1 ? "" : "s"} in ${changedFiles} file${changedFiles === 1 ? "" : "s"}.`);
}
