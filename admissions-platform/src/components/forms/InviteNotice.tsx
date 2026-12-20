import type { Dictionary } from "@/content/en";
import { fmt } from "@/components/ui/primitives";
import type { FamilyInvite } from "@/server/invites";

/** Tells the invited person exactly who wants to link accounts and what that person will be able to see. */
export function InviteNotice({ invite, t }: { invite: FamilyInvite; t: Dictionary["app"]["auth"] }) {
  return (
    <div role="note" className="mb-6 rounded-card border border-line bg-paper-2 px-4 py-4 text-sm leading-relaxed">
      <p className="font-medium">{fmt(t.inviteNotice, { name: invite.inviterName, email: invite.inviterEmail })}</p>
      <p className="mt-2 text-muted">{invite.inviteeRole === "student" ? t.inviteStudentSees : t.inviteParentSees}</p>
      <p className="mt-2 text-muted">{fmt(t.inviteAddress, { email: invite.email })}</p>
      <p className="mt-2 text-muted">{t.inviteUnknown}</p>
    </div>
  );
}
