import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { StudentWorkspace } from "@/components/dash/StudentWorkspace";
import { href } from "@/i18n/config";
import { loadLocale } from "@/lib/page";
import { requireUser } from "@/server/auth";
import { loadStudentWorkspace } from "@/server/student-data";

export const dynamic = "force-dynamic";

export default async function StudentPage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { id } = await params;
  const { locale, dict } = await loadLocale(params);
  const user = await requireUser(locale);
  if (!z.uuid().safeParse(id).success) notFound();
  if (user.id === id) redirect(href(locale, "/dashboard"));
  // Returns null both when the student does not exist and when this viewer has no link to them.
  const data = await loadStudentWorkspace(user, id);
  if (!data) notFound();
  return (
    <>
      <p className="text-sm">
        <Link href={href(locale, "/dashboard")} className="tap text-muted underline underline-offset-2 hover:text-ink">
          {dict.app.dash.back}
        </Link>
      </p>
      <h1 className="display mb-6 mt-2 text-4xl sm:text-5xl">{data.student.name}</h1>
      <StudentWorkspace data={data} viewer={user} locale={locale} dict={dict} />
    </>
  );
}
