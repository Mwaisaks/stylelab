import { existsSync } from "node:fs";
import path from "node:path";
import { expect, test } from "vitest";
import {
  getGarment,
  getGarments,
  getLesson,
  listLessonIds,
  parseGarments,
  parseLesson,
} from "../src/lib/content";
import rawGarments from "../content/garments.json";
import rawLesson1 from "../content/lessons/lesson-1.json";

test("lesson 1 loads and passes validation", () => {
  const lesson = getLesson("lesson-1");
  expect(lesson.id).toBe("lesson-1");
  expect(lesson.title.length).toBeGreaterThan(0);
  expect(lesson.minutes).toBeGreaterThanOrEqual(3);
  expect(lesson.minutes).toBeLessThanOrEqual(5);
  expect(lesson.steps.length).toBeGreaterThan(0);
  expect(lesson.scenario.length).toBeGreaterThan(0);
  expect(lesson.garmentIds.length).toBeGreaterThanOrEqual(2);
  expect(lesson.rubric.criteria.length).toBeGreaterThan(0);
});

test("lesson 1 references garments that exist in the manifest", () => {
  const lesson = getLesson("lesson-1");
  for (const id of lesson.garmentIds) {
    expect(getGarment(id).id).toBe(id);
  }
});

test("lesson 1 learner copy avoids body-shaming words", () => {
  const lesson = getLesson("lesson-1");
  const learnerText = JSON.stringify({
    title: lesson.title,
    steps: lesson.steps,
    scenario: lesson.scenario,
    rubric: lesson.rubric,
  }).toLowerCase();
  expect(learnerText).not.toContain("slimming");
  expect(learnerText).not.toContain("flattering");
});

test("listLessonIds includes lesson-1 and unknown ids throw", () => {
  expect(listLessonIds()).toContain("lesson-1");
  expect(() => getLesson("lesson-999")).toThrow(/Unknown lesson/);
});

test("every garment in the manifest has a licence and required fields", () => {
  const garments = getGarments();
  expect(garments.length).toBeGreaterThan(0);
  for (const garment of garments) {
    expect(garment.licence.trim().length, `garment ${garment.id} has no licence`).toBeGreaterThan(0);
    expect(garment.sourceUrl.trim().length).toBeGreaterThan(0);
    expect(garment.author.trim().length).toBeGreaterThan(0);
    expect(garment.title.trim().length).toBeGreaterThan(0);
    expect(garment.category.trim().length).toBeGreaterThan(0);
    expect(garment.colour.trim().length).toBeGreaterThan(0);
  }
});

test("every garment image file exists in public", () => {
  for (const garment of getGarments()) {
    const file = path.join(process.cwd(), "public", garment.image);
    expect(existsSync(file), `missing image file for ${garment.id}`).toBe(true);
  }
});

test("garment with no licence field fails validation", () => {
  const withoutLicence = rawGarments.map((garment) => {
    const copy: Record<string, unknown> = { ...garment };
    delete copy.licence;
    return copy;
  });
  expect(() => parseGarments(withoutLicence)).toThrow(/licence/);
});

test("garment with an empty licence fails validation", () => {
  const emptyLicence = rawGarments.map((garment) => ({ ...garment, licence: "  " }));
  expect(() => parseGarments(emptyLicence)).toThrow(/licence/);
});

test("lesson with missing fields fails validation", () => {
  const withoutScenario: Record<string, unknown> = { ...rawLesson1 };
  delete withoutScenario.scenario;
  expect(() => parseLesson(withoutScenario)).toThrow(/scenario/);
  expect(() => parseLesson({ ...rawLesson1, steps: [] })).toThrow(/steps/);
});
