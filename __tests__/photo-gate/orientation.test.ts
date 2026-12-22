import { expect, test } from "vitest";
import { checkOrientation } from "../../src/lib/photo-gate/orientation";

test("a portrait image passes", () => {
  expect(checkOrientation(900, 1600)).toEqual([]);
});

test("a square image passes", () => {
  expect(checkOrientation(1000, 1000)).toEqual([]);
});

test("a landscape image fails with not-portrait", () => {
  const issues = checkOrientation(1600, 900);
  expect(issues).toHaveLength(1);
  expect(issues[0].code).toBe("not-portrait");
  expect(issues[0].message).toMatch(/upright|portrait|whole body/i);
});
