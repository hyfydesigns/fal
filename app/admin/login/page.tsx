import { redirect } from "next/navigation";
import { ActionForm, FormField } from "@/components/admin/action-form";
import { adminConfigured, currentAdmin } from "@/lib/auth";
import { signIn } from "../actions";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await currentAdmin()) redirect("/admin");
  return (
    <main className="mx-auto max-w-md px-5 py-16">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo.png" alt="First Advantage Learning" className="h-24 w-auto" />
      <h1 className="mt-10 mb-6 text-3xl">Staff sign in</h1>
      {adminConfigured() ? (
        <ActionForm action={signIn} button="Sign in" busy="Signing in…">
          <FormField name="email" label="Email" type="email" autoComplete="username" />
          <FormField name="password" label="Password" type="password" autoComplete="current-password" />
        </ActionForm>
      ) : (
        <p>The admin isn&apos;t set up yet. Add DATABASE_URL and a SESSION_SECRET of at least 32 characters, then restart.</p>
      )}
    </main>
  );
}
