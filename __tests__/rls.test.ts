import { randomUUID } from "node:crypto";
import { describe, expect, test } from "vitest";
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const hasCreds = Boolean(url && anonKey && serviceKey);

// This test runs against the hosted Supabase project. It is skipped when the
// Supabase keys are not present (for example in CI without secrets).
const d = hasCreds ? describe : describe.skip;

d("row-level security for teachers and classes", () => {
  test(
    "a teacher cannot read another teacher's class or learners",
    async () => {
      const admin = createClient(url!, serviceKey!, {
        auth: { autoRefreshToken: false, persistSession: false },
      });

      const suffix = randomUUID().slice(0, 8);
      const password = `Test-${suffix}-Pass1!`;
      const emailA = `rls-a-${suffix}@styleschool.test`;
      const emailB = `rls-b-${suffix}@styleschool.test`;

      const userIds: string[] = [];
      const learnerIds: string[] = [];

      try {
        // Create two teacher accounts. The auth trigger creates their rows.
        const { data: a, error: aErr } = await admin.auth.admin.createUser({
          email: emailA,
          password,
          email_confirm: true,
          user_metadata: { name: "Teacher A" },
        });
        if (aErr) throw aErr;
        userIds.push(a.user.id);

        const { data: b, error: bErr } = await admin.auth.admin.createUser({
          email: emailB,
          password,
          email_confirm: true,
          user_metadata: { name: "Teacher B" },
        });
        if (bErr) throw bErr;
        userIds.push(b.user.id);

        // Sign in as each teacher with the public key, like the app does.
        const clientA = createClient(url!, anonKey!, {
          auth: { autoRefreshToken: false, persistSession: false },
        });
        const clientB = createClient(url!, anonKey!, {
          auth: { autoRefreshToken: false, persistSession: false },
        });

        const { error: signInA } = await clientA.auth.signInWithPassword({
          email: emailA,
          password,
        });
        if (signInA) throw signInA;
        const { error: signInB } = await clientB.auth.signInWithPassword({
          email: emailB,
          password,
        });
        if (signInB) throw signInB;

        // Each teacher creates their own class.
        const { data: classA, error: classAErr } = await clientA
          .from("classes")
          .insert({
            teacherId: a.user.id,
            name: "Class A",
            code: `A${suffix.toUpperCase().slice(0, 5)}`,
          })
          .select("id")
          .single();
        if (classAErr) throw classAErr;

        const { data: classB, error: classBErr } = await clientB
          .from("classes")
          .insert({
            teacherId: b.user.id,
            name: "Class B",
            code: `B${suffix.toUpperCase().slice(0, 5)}`,
          })
          .select("id")
          .single();
        if (classBErr) throw classBErr;

        // Teacher A sees only their own class.
        const { data: visibleClasses, error: listErr } = await clientA
          .from("classes")
          .select("id");
        if (listErr) throw listErr;
        const visibleIds = (visibleClasses ?? []).map((c) => c.id);
        expect(visibleIds).toContain(classA.id);
        expect(visibleIds).not.toContain(classB.id);

        // Teacher A cannot read teacher B's class by id.
        const { data: otherClass, error: otherErr } = await clientA
          .from("classes")
          .select("id, name")
          .eq("id", classB.id);
        if (otherErr) throw otherErr;
        expect(otherClass ?? []).toHaveLength(0);

        // Teacher A cannot update teacher B's class.
        const { data: updated, error: updateErr } = await clientA
          .from("classes")
          .update({ name: "Hijacked" })
          .eq("id", classB.id)
          .select("id");
        if (updateErr) throw updateErr;
        expect(updated ?? []).toHaveLength(0);

        // Teacher A cannot add a class under teacher B.
        const { error: insertErr } = await clientA.from("classes").insert({
          teacherId: b.user.id,
          name: "Not allowed",
          code: `X${suffix.toUpperCase().slice(0, 5)}`,
        });
        expect(insertErr).not.toBeNull();

        // Add a learner to teacher B's class, then check teacher A cannot see it.
        const { data: learner, error: learnerErr } = await admin
          .from("learners")
          .insert({
            nickname: `Learner ${suffix}`,
            progressCode: `PC-${suffix}`,
            classId: classB.id,
          })
          .select("id")
          .single();
        if (learnerErr) throw learnerErr;
        learnerIds.push(learner.id);

        const { data: otherLearners, error: learnersErr } = await clientA
          .from("learners")
          .select("id")
          .eq("id", learner.id);
        if (learnersErr) throw learnersErr;
        expect(otherLearners ?? []).toHaveLength(0);

        const { data: ownLearners, error: ownErr } = await clientB
          .from("learners")
          .select("id")
          .eq("id", learner.id);
        if (ownErr) throw ownErr;
        expect(ownLearners ?? []).toHaveLength(1);
      } finally {
        // Clean up test rows; deleting the auth users cascades to teachers and
        // their classes, and class deletion sets learner classId to null.
        if (learnerIds.length > 0) {
          await admin.from("learners").delete().in("id", learnerIds);
        }
        for (const id of userIds) {
          await admin.auth.admin.deleteUser(id);
        }
      }
    },
    60_000,
  );
});
