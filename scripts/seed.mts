import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local",
  );
  process.exit(1);
}

const admin = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const DEMO_TEACHER_EMAIL = "demo.teacher@styleschool.local";
const DEMO_TEACHER_PASSWORD =
  process.env.DEMO_TEACHER_PASSWORD ?? "StyleSchool-demo-2026";
const DEMO_TEACHER_NAME = "Demo Teacher";
const DEMO_CLASS_NAME = "Demo Class";
const DEMO_CLASS_CODE = "DEMO01";

async function findTeacherId(): Promise<string | null> {
  let page = 1;
  for (;;) {
    const { data, error } = await admin.auth.admin.listUsers({
      page,
      perPage: 200,
    });
    if (error) throw error;
    const user = data.users.find((u) => u.email === DEMO_TEACHER_EMAIL);
    if (user) return user.id;
    if (data.users.length < 200) return null;
    page += 1;
  }
}

async function main() {
  const { data: existingClass, error: existingError } = await admin
    .from("classes")
    .select("id, code")
    .eq("code", DEMO_CLASS_CODE)
    .maybeSingle();
  if (existingError) throw existingError;

  if (existingClass) {
    console.log(`Demo class exists already (code ${existingClass.code}).`);
    return;
  }

  let teacherId = await findTeacherId();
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

  const { data: createdClass, error: classError } = await admin
    .from("classes")
    .insert({
      teacherId,
      name: DEMO_CLASS_NAME,
      code: DEMO_CLASS_CODE,
      leaderboardOn: true,
    })
    .select("id, code")
    .single();
  if (classError) throw classError;

  console.log(
    `Seeded demo teacher (${DEMO_TEACHER_EMAIL}) and class ${createdClass.code}.`,
  );
}

main().catch((err) => {
  console.error("Seed failed:", err instanceof Error ? err.message : err);
  process.exit(1);
});
