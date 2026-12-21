import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { sendMagicLink, signInWithGoogle, signOut } from "./actions";

export default async function TeacherLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ sent?: string; error?: string }>;
}) {
  const { sent, error } = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <main>
      <h1>Teacher sign in</h1>

      {user ? (
        <>
          <p>Signed in as {user.email}.</p>
          <form action={signOut}>
            <button type="submit">Sign out</button>
          </form>
        </>
      ) : (
        <>
          <form action={sendMagicLink}>
            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
            />
            <button type="submit">Send sign-in link</button>
          </form>
          <form action={signInWithGoogle}>
            <button type="submit">Continue with Google</button>
          </form>
        </>
      )}

      {sent ? <p>Check your email for the sign-in link.</p> : null}
      {error ? (
        <p>We could not send the link. Check the email address and try again.</p>
      ) : null}

      <p>
        <Link href="/">Back to home</Link>
      </p>
    </main>
  );
}
