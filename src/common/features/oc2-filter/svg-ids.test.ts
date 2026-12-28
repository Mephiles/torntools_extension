import { describe, expect, it } from "bun:test";
import { remapUrlReferences } from "./svg-ids.ts";

describe("oc2 reward svg ids", () => {
	it("rewrites whole url(#id) references only", () => {
		const ids = new Map([
			["Ellipse_31", "p-Ellipse_31"],
			["Ellipse_31_gradient", "p-Ellipse_31_gradient"],
		]);

		expect(remapUrlReferences("url(#Ellipse_31)", ids)).toBe("url(#p-Ellipse_31)");
		expect(remapUrlReferences("url(#Ellipse_31_gradient)", ids)).toBe("url(#p-Ellipse_31_gradient)");
		expect(remapUrlReferences("url(#Ellipse_31_other)", ids)).toBe("url(#Ellipse_31_other)");
		expect(remapUrlReferences("url(#unrelated)", ids)).toBe("url(#unrelated)");
		expect(remapUrlReferences("#999999", ids)).toBe("#999999");
	});
});
