import { ActionButton } from "@/components/admin/action-button";
import { ActionForm, FormField } from "@/components/admin/action-form";
import { requireAdmin, type Admin } from "@/lib/auth";
import { db } from "@/lib/db";
import { addAdmin, changePassword, removeAdmin } from "../../actions";

export default async function TeamPage() {
  const me = await requireAdmin();
  const admins = await db()<Admin[]>`SELECT id, email, name FROM admin_users ORDER BY created_at`;
  return (
    <>
      <h1 className="text-4xl">Staff access</h1>
      <p className="mt-2">Everyone listed here can edit the site and see tour requests.</p>
      <ul className="mt-6 border-t-2 border-ink">
        {admins.map((a) => (
          <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-ink py-3">
            <span><span className="font-bold">{a.name}</span>{a.id === me.id && " (you)"}<br />{a.email}</span>
            {a.id !== me.id && <ActionButton action={removeAdmin.bind(null, a.id)} confirm={`Remove access for ${a.name}?`}>Remove access</ActionButton>}
          </li>
        ))}
      </ul>
      <div className="mt-12 grid gap-12 md:grid-cols-2">
        <section>
          <h2 className="mb-4 text-2xl">Add someone</h2>
          <ActionForm action={addAdmin} button="Add person" busy="Adding…">
            <FormField name="name" label="Name" autoComplete="off" />
            <FormField name="email" label="Email" type="email" autoComplete="off" />
            <FormField name="password" label="First password" type="password" autoComplete="new-password" hint="At least 12 characters. Ask them to change it." />
          </ActionForm>
        </section>
        <section>
          <h2 className="mb-4 text-2xl">Change your password</h2>
          <ActionForm action={changePassword} button="Change password" busy="Changing…">
            <FormField name="current" label="Current password" type="password" autoComplete="current-password" />
            <FormField name="password" id="new-password" label="New password" type="password" autoComplete="new-password" hint="At least 12 characters." />
          </ActionForm>
        </section>
      </div>
    </>
  );
}
