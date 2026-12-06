"use client";
import Link from "next/link";
import { useState } from "react";
import type { Dictionary } from "@/content/en";
import { signUp } from "@/server/actions/auth";
import { ActionForm, Checkbox, Field, Submit } from "./ActionForm";

export function SignupForm({ app, locale, invite, inviteEmail, initialRole }: { app: Dictionary["app"]; locale: string; invite?: string; inviteEmail?: string; initialRole: "parent" | "student" }) {
  const t = app.auth;
  const [role, setRole] = useState<"parent" | "student">(initialRole);
  const tz = typeof Intl !== "undefined" ? Intl.DateTimeFormat().resolvedOptions().timeZone : "";
  return (
    <ActionForm action={signUp} errors={app.errors} hidden={{ locale, role, ...(invite ? { invite } : {}) }} className="space-y-5">
      <input type="hidden" name="timezone" value={tz} suppressHydrationWarning />
      <fieldset>
        <legend className="text-sm font-medium">{t.iAm}</legend>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {(["parent", "student"] as const).map((r) => (
            <button key={r} type="button" aria-pressed={role === r} onClick={() => setRole(r)} disabled={Boolean(invite)} className={`min-h-12 rounded-xl border px-4 text-sm font-medium ${role === r ? "border-pine-600 bg-pine-600 text-white" : "border-line bg-card hover:border-ink/50"} disabled:opacity-70`}>
              {t.roles[r]}
            </button>
          ))}
        </div>
      </fieldset>
      <Field label={t.name} name="name" autoComplete="name" required maxLength={120} />
      <Field label={t.email} name="email" type="email" autoComplete="email" required maxLength={254} defaultValue={inviteEmail} />
      <Field label={t.newPassword} name="password" type="password" autoComplete="new-password" required minLength={10} help={t.passwordHelp} />
      {role === "student" ? (
        <>
          <Field label={t.birthDate} name="birthDate" type="date" autoComplete="bday" required help={t.birthDateHelp} />
          {invite ? null : <Field label={t.parentEmail} name="parentEmail" type="email" help={t.parentEmailHelp} maxLength={254} />}
        </>
      ) : null}
      {invite ? <Checkbox name="linkConsent">{t.inviteConsent}</Checkbox> : null}
      <Checkbox name="agree">
        {role === "parent" ? t.agreeParent : t.agree}{" "}
        <Link href={`/${locale}/legal/terms`} className="underline underline-offset-2" target="_blank">
          {t.terms}
        </Link>
        {" · "}
        <Link href={`/${locale}/legal/privacy`} className="underline underline-offset-2" target="_blank">
          {t.privacy}
        </Link>
      </Checkbox>
      <Submit pendingLabel={app.form.sending} className="w-full">
        {t.signupSubmit}
      </Submit>
    </ActionForm>
  );
}
