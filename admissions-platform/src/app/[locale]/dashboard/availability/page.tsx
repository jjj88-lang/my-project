import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { Empty, Labeled, Panel, inputClass, quietButton, smallButton } from "@/components/dash/ui";
import { loadLocale } from "@/lib/page";
import { addAvailability, removeAvailability, setMeetingUrl } from "@/server/actions/dashboard";
import { requireUser } from "@/server/auth";
import { getDb, schema } from "@/server/db/client";

export const dynamic = "force-dynamic";
const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

export default async function AvailabilityPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale, dict } = await loadLocale(params);
  const user = await requireUser(locale);
  if (user.role !== "mentor") notFound();
  const db = await getDb();
  const rules = await db.select().from(schema.availabilityRules).where(eq(schema.availabilityRules.mentorId, user.id)).orderBy(asc(schema.availabilityRules.weekday), asc(schema.availabilityRules.startMinute));
  const t = dict.app.dash.mentor;
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <h1 className="sr-only">{dict.app.dash.nav.availability}</h1>
      <Panel id="availability" title={t.availabilityTitle} meta={user.timezone}>
        <p className="mb-4 text-sm leading-relaxed text-muted">{t.availabilityBody}</p>
        {rules.length ? (
          <ul className="divide-y divide-line">
            {rules.map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-4 py-2.5">
                <span>
                  <span className="font-medium">{t.weekdays[r.weekday]}</span> <span className="num text-muted">{hhmm(r.startMinute)}–{hhmm(r.endMinute)}</span>
                  {r.timezone !== user.timezone ? <span className="num ml-2 text-xs text-muted">{r.timezone}</span> : null}
                </span>
                <form action={removeAvailability}>
                  <input type="hidden" name="id" value={r.id} />
                  <button className={quietButton} aria-label={`${dict.app.dash.remove}: ${t.weekdays[r.weekday]} ${hhmm(r.startMinute)}`}>
                    {dict.app.dash.remove}
                  </button>
                </form>
              </li>
            ))}
          </ul>
        ) : (
          <Empty>{t.noRules}</Empty>
        )}
        <form action={addAvailability} className="mt-6 grid gap-3 border-t border-line pt-5 sm:grid-cols-3">
          <Labeled label={t.weekday}>
            <select name="weekday" className={inputClass} defaultValue="1">
              {t.weekdays.map((d, i) => (
                <option key={d} value={i}>
                  {d}
                </option>
              ))}
            </select>
          </Labeled>
          <Labeled label={t.start}>
            <input name="start" type="time" step={1800} required defaultValue="19:00" className={inputClass} />
          </Labeled>
          <Labeled label={t.end}>
            <input name="end" type="time" step={1800} required defaultValue="21:00" className={inputClass} />
          </Labeled>
          <div className="sm:col-span-3">
            <button className={smallButton}>{t.addBlock}</button>
          </div>
        </form>
      </Panel>
      <Panel id="room" title={t.meetingUrl}>
        <form action={setMeetingUrl}>
          <Labeled label={t.meetingUrl}>
            <input name="meetingUrl" type="url" inputMode="url" placeholder="https://" defaultValue={user.meetingUrl ?? ""} maxLength={300} aria-describedby="room-help" className={inputClass} />
          </Labeled>
          <p id="room-help" className="mt-2 text-xs text-muted">
            {t.meetingUrlHelp}
          </p>
          <button className={`${smallButton} mt-4`}>{dict.app.dash.save}</button>
        </form>
      </Panel>
    </div>
  );
}
