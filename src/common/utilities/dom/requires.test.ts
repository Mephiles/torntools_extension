import { afterEach, beforeEach, describe, expect, it } from "bun:test";
import { noop } from "@common/utilities/utilities.ts";
import { RequireElementConditionError, requireCondition } from "./requires.ts";

const FIREFOX_UA = "Mozilla/5.0 (X11; Linux x86_64; rv:128.0) Gecko/20100101 Firefox/128.0";
const CHROME_UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/109.0.0.0 Safari/537.36";

const navigatorDescriptor = Object.getOwnPropertyDescriptor(globalThis, "navigator");
let dispatched: { type: string; reason: unknown; promise: Promise<unknown> }[] = [];

function useUserAgent(userAgent: string) {
	Object.defineProperty(globalThis, "navigator", { value: { userAgent }, configurable: true });
}

function useFirefox() {
	useUserAgent(FIREFOX_UA);
}

/** Fails after ~3ms instead of waiting for the real defaults. */
function requireNothing() {
	return requireCondition(() => false, { delay: 1, maxCycles: 1 });
}

async function waitForReport() {
	await new Promise((resolve) => setTimeout(resolve, 25));
}

describe("require", () => {
	describe("RequireElementConditionError", () => {
		it("should not serialize the parent until the error is read", () => {
			let reads = 0;
			const parent = {
				get textContent() {
					reads++;
					return "context";
				},
			};

			const error = new RequireElementConditionError(".missing", parent as any, false, 1);

			expect(reads).toBe(0);
			expect(error.parent).toBe("context");
			expect(reads).toBe(1);
		});
	});

	beforeEach(() => {
		dispatched = [];
		(globalThis as any).window = { setTimeout, dispatchEvent: (event: any) => dispatched.push(event) };
		(globalThis as any).Document = function Document() {};
		(globalThis as any).Element = function Element() {};
		(globalThis as any).PromiseRejectionEvent = class {
			constructor(
				public type: string,
				public init: { reason: unknown; promise: Promise<unknown> },
			) {
				Object.assign(this, init);
			}
		};
	});

	afterEach(() => {
		if (navigatorDescriptor) Object.defineProperty(globalThis, "navigator", navigatorDescriptor);

		delete (globalThis as any).window;
		delete (globalThis as any).PromiseRejectionEvent;
		delete (globalThis as any).Document;
		delete (globalThis as any).Element;
	});

	describe("unhandled rejections", () => {
		it("should report a rejection nobody handles, since Firefox doesn't fire unhandledrejection for content scripts", async () => {
			useFirefox();

			const promise = requireNothing();

			await waitForReport();

			expect(dispatched).toHaveLength(1);
			expect(dispatched[0].type).toBe("unhandledrejection");
			expect(dispatched[0].promise).toBe(promise);
			expect((dispatched[0].reason as Error).message).toBe("Maximum cycles reached.");
			expect((dispatched[0].reason as Error).stack).toContain("requires.test.ts");
		});

		it("should not report a rejection that is caught", async () => {
			useFirefox();

			requireNothing().catch(noop);

			await waitForReport();

			expect(dispatched).toHaveLength(0);
		});

		it("should not report a rejection that is caught after a `then`", async () => {
			useFirefox();

			requireNothing().then(noop).catch(noop);

			await waitForReport();

			expect(dispatched).toHaveLength(0);
		});

		it("should not report a rejection that is awaited", async () => {
			useFirefox();

			void (async () => {
				try {
					await requireNothing();
				} catch {
					// Expected.
				}
			})();

			await waitForReport();

			expect(dispatched).toHaveLength(0);
		});

		it("should leave the reporting to the browser outside of Firefox", () => {
			useUserAgent(CHROME_UA);

			const promise = requireNothing();
			promise.catch(noop);

			expect(promise.constructor).toBe(Promise);
		});
	});
});
