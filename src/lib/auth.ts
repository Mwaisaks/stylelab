import { createClient } from "@/lib/supabase/server";

export type Teacher = {
  id: string;
  name: string;
  created_at: string;
};

export async function getTeacher(): Promise<Teacher | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data } = await supabase
    .from("teachers")
    .select("id, name, created_at")
    .eq("id", user.id)
    .maybeSingle();

  return (data as Teacher | null) ?? null;
}
