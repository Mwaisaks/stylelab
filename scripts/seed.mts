import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local",
  );
  process.exit(1);
}

const DEMO_TEACHER_EMAIL = "demo.teacher@styleschool.test";
const DEMO_TEACHER_NAME = "Demo Teacher";
const DEMO_TEACHER_PASSWORD =
  process.env.DEMO_TEACHER_PASSWORD ?? "StyleSchool-demo-2026";
const DEMO_CLASS_NAME = "Demo Class";
const DEMO_CLASS_CODE = "DEMO01";

const LEARNER_NICKNAMES = [
  "AmberFox",
  "BlueHeron",
  "CoralLynx",
  "DuneOwl",
  "EmberKoala",
  "FrostFinch",
];

// A week of lessons for the demo class. Lesson ids are placeholders until T2
// defines the real lesson content.
const LESSONS = [
  "lesson-1",
  "lesson-2",
  "lesson-3",
  "lesson-4",
  "lesson-5",
  "lesson-6",
  "lesson-7",
];

async function findTeacherId(
  admin: SupabaseClient,
  email: string,
): Promise<string | null> {
  let page = 1;
  for (;;) {
    const { data, error } = await admin.auth.admin.listUsers({
      page,
      perPage: 200,
    });
    if (error) throw error;
    const user = data.users.find((u) => u.email === email);
    if (user) return user.id;
    if (data.users.length < 200) return null;
    page += 1;
  }
}

async function ensureDemoTeacher(admin: SupabaseClient): Promise<string> {
  let teacherId = await findTeacherId(admin, DEMO_TEACHER_EMAIL);

  if (!teacherId) {
    const { data, error } = await admin.auth.admin.createUser({
      email: DEMO_TEACHER_EMAIL,
      password: DEMO_TEACHER_PASSWORD,
      email_confirm: true,
      user_metadata: { name: DEMO_TEACHER_NAME },
    });
    if (error) throw error;
    teacherId = data.user.id;
  }

  // The auth trigger creates the teacher row; upsert keeps the seed safe if
  // the trigger was not installed yet.
  const { error: teacherError } = await admin
    .from("teachers")
    .upsert({ id: teacherId, name: DEMO_TEACHER_NAME }, { onConflict: "id" });
  if (teacherError) throw teacherError;

  return teacherId;
}

async function ensureDemoClass(
  admin: SupabaseClient,
  teacherId: string,
): Promise<string> {
  const { data: existing, error: findError } = await admin
    .from("classes")
    .select("id")
    .eq("code", DEMO_CLASS_CODE)
    .maybeSingle();
  if (findError) throw findError;
  if (existing) return existing.id;

  const { data: created, error: createError } = await admin
    .from("classes")
    .insert({
      teacher_id: teacherId,
      name: DEMO_CLASS_NAME,
      code: DEMO_CLASS_CODE,
      leaderboard_on: true,
    })
    .select("id")
    .single();
  if (createError) throw createError;
  return created.id;
}

async function ensureLearners(
  admin: SupabaseClient,
  classId: string,
): Promise<Map<string, string>> {
  const { data: existing, error: existingError } = await admin
    .from("learners")
    .select("id, nickname")
    .eq("class_id", classId)
    .in("nickname", LEARNER_NICKNAMES);
  if (existingError) throw existingError;

  const byNickname = new Map<string, string>();
  for (const row of existing ?? []) {
    byNickname.set(row.nickname as string, row.id as string);
  }

  const missing = LEARNER_NICKNAMES.filter((n) => !byNickname.has(n));
  if (missing.length > 0) {
    const { data: created, error: createError } = await admin
      .from("learners")
      .insert(missing.map((nickname) => ({ nickname, class_id: classId })))
      .select("id, nickname");
    if (createError) throw createError;
    for (const row of created ?? []) {
      byNickname.set(row.nickname as string, row.id as string);
    }
  }

  return byNickname;
}

function daysAgo(days: number): string {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
}

async function ensureWeekOfActivity(
  admin: SupabaseClient,
  learnerIds: string[],
) {
  const progressRows: {
    learner_id: string;
    lesson_id: string;
    completed_at: string;
    score: number;
  }[] = [];
  const xpRows: {
    learner_id: string;
    kind: string;
    ref_id: string;
    points: number;
    created_at: string;
  }[] = [];

  learnerIds.forEach((learnerId, learnerIndex) => {
    LESSONS.forEach((lessonId, lessonIndex) => {
      const completedAt = daysAgo(LESSONS.length - 1 - lessonIndex);
      progressRows.push({
        learner_id: learnerId,
        lesson_id: lessonId,
        completed_at: completedAt,
        score: 3 + ((learnerIndex + lessonIndex) % 2),
      });
      xpRows.push({
        learner_id: learnerId,
        kind: "lesson_complete",
        ref_id: lessonId,
        points: 10,
        created_at: completedAt,
      });
    });
  });

  const { error: progressError } = await admin
    .from("progress")
    .upsert(progressRows, {
      onConflict: "learner_id,lesson_id",
      ignoreDuplicates: true,
    });
  if (progressError) throw progressError;

  const { error: xpError } = await admin.from("xp_events").upsert(xpRows, {
    onConflict: "learner_id,kind,ref_id",
    ignoreDuplicates: true,
  });
  if (xpError) throw xpError;
}

async function main() {
  const admin = createClient(url!, serviceKey!, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const teacherId = await ensureDemoTeacher(admin);
  const classId = await ensureDemoClass(admin, teacherId);
  const learners = await ensureLearners(admin, classId);
  await ensureWeekOfActivity(admin, [...learners.values()]);

  console.log(
    `Seeded demo class ${DEMO_CLASS_CODE} with ${learners.size} learners.`,
  );
}

main().catch((err) => {
  console.error("Seed failed:", err instanceof Error ? err.message : err);
  process.exit(1);
});
