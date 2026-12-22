import lesson1 from "../../content/lessons/lesson-1.json";
import garmentManifest from "../../content/garments.json";

export type LessonStep =
  | { type: "text"; text: string }
  | { type: "image"; image: string; alt: string };

export type Lesson = {
  id: string;
  title: string;
  minutes: number;
  steps: LessonStep[];
  scenario: string;
  garmentIds: string[];
  rubric: { criteria: string[] };
  reviewerNotes: string;
};

export type Garment = {
  id: string;
  title: string;
  category: string;
  colour: string;
  image: string;
  sourceUrl: string;
  author: string;
  licence: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function nonEmptyString(value: unknown, path: string): string {
  if (typeof value !== "string" || value.trim() === "") {
    throw new Error(`Invalid content: ${path} must be a non-empty string`);
  }
  return value;
}

function stringList(value: unknown, path: string, allowEmpty = false): string[] {
  if (!Array.isArray(value)) {
    throw new Error(`Invalid content: ${path} must be an array`);
  }
  if (!allowEmpty && value.length === 0) {
    throw new Error(`Invalid content: ${path} must not be empty`);
  }
  return value.map((item, index) => nonEmptyString(item, `${path}[${index}]`));
}

export function parseLesson(value: unknown): Lesson {
  if (!isRecord(value)) {
    throw new Error("Invalid content: lesson must be an object");
  }

  const id = nonEmptyString(value.id, "lesson.id");
  const title = nonEmptyString(value.title, "lesson.title");

  if (typeof value.minutes !== "number" || !Number.isFinite(value.minutes) || value.minutes <= 0) {
    throw new Error("Invalid content: lesson.minutes must be a positive number");
  }

  if (!Array.isArray(value.steps) || value.steps.length === 0) {
    throw new Error("Invalid content: lesson.steps must be a non-empty array");
  }

  const steps: LessonStep[] = value.steps.map((raw, index) => {
    if (!isRecord(raw)) {
      throw new Error(`Invalid content: lesson.steps[${index}] must be an object`);
    }
    if (raw.type === "text") {
      return { type: "text", text: nonEmptyString(raw.text, `lesson.steps[${index}].text`) };
    }
    if (raw.type === "image") {
      return {
        type: "image",
        image: nonEmptyString(raw.image, `lesson.steps[${index}].image`),
        alt: nonEmptyString(raw.alt, `lesson.steps[${index}].alt`),
      };
    }
    throw new Error(`Invalid content: lesson.steps[${index}].type must be "text" or "image"`);
  });

  const scenario = nonEmptyString(value.scenario, "lesson.scenario");
  const garmentIds = stringList(value.garmentIds, "lesson.garmentIds");

  if (!isRecord(value.rubric)) {
    throw new Error("Invalid content: lesson.rubric must be an object");
  }
  const criteria = stringList(value.rubric.criteria, "lesson.rubric.criteria");
  const reviewerNotes = nonEmptyString(value.reviewerNotes, "lesson.reviewerNotes");

  return {
    id,
    title,
    minutes: value.minutes,
    steps,
    scenario,
    garmentIds,
    rubric: { criteria },
    reviewerNotes,
  };
}

export function parseGarments(value: unknown): Garment[] {
  if (!Array.isArray(value)) {
    throw new Error("Invalid content: garment manifest must be an array");
  }

  const seen = new Set<string>();
  return value.map((raw, index) => {
    const path = `garments[${index}]`;
    if (!isRecord(raw)) {
      throw new Error(`Invalid content: ${path} must be an object`);
    }
    const garment: Garment = {
      id: nonEmptyString(raw.id, `${path}.id`),
      title: nonEmptyString(raw.title, `${path}.title`),
      category: nonEmptyString(raw.category, `${path}.category`),
      colour: nonEmptyString(raw.colour, `${path}.colour`),
      image: nonEmptyString(raw.image, `${path}.image`),
      sourceUrl: nonEmptyString(raw.sourceUrl, `${path}.sourceUrl`),
      author: nonEmptyString(raw.author, `${path}.author`),
      licence: nonEmptyString(raw.licence, `${path}.licence`),
    };
    if (seen.has(garment.id)) {
      throw new Error(`Invalid content: duplicate garment id "${garment.id}"`);
    }
    seen.add(garment.id);
    return garment;
  });
}

const RAW_LESSONS: Record<string, unknown> = {
  "lesson-1": lesson1,
};

export function listLessonIds(): string[] {
  return Object.keys(RAW_LESSONS);
}

export function getLesson(id: string): Lesson {
  const raw = RAW_LESSONS[id];
  if (raw === undefined) {
    throw new Error(`Unknown lesson: ${id}`);
  }
  return parseLesson(raw);
}

export function getGarments(): Garment[] {
  return parseGarments(garmentManifest);
}

export function getGarment(id: string): Garment {
  const garment = getGarments().find((item) => item.id === id);
  if (garment === undefined) {
    throw new Error(`Unknown garment: ${id}`);
  }
  return garment;
}
