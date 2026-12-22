import { expect, test } from "vitest";
import { checkResolution } from "../../src/lib/photo-gate/resolution";

test("accepts a normal portrait resolution", () => {
  expect(checkResolution(1200, 1600)).toEqual([]);
});

test("accepts the exact minimum size", () => {
  expect(checkResolution(600, 800)).toEqual([]);
});

test("rejects a small width", () => {
  const issues = checkResolution(500, 900);
  expect(issues).toHaveLength(1);
  expect(issues[0].code).toBe("too-small");
  expect(issues[0].message.length).toBeGreaterThan(0);
});

test("rejects a small height", () => {
  const issues = checkResolution(900, 550);
  expect(issues).toHaveLength(1);
  expect(issues[0].code).toBe("too-small");
});

test("rejects a square image below the minimum long side", () => {
  const issues = checkResolution(700, 700);
  expect(issues.map((issue) => issue.code)).toEqual(["too-small"]);
});

test("rejects zero and invalid sizes", () => {
  expect(checkResolution(0, 0).map((issue) => issue.code)).toEqual(["too-small"]);
  expect(checkResolution(Number.NaN, 1000).map((issue) => issue.code)).toEqual(["too-small"]);
});
