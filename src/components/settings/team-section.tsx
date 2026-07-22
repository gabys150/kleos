import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ROLE_DESCRIPTION, ROLE_LABEL } from "@/lib/account";
import type { TeamMember } from "@/lib/types/account";
import { cn } from "@/lib/utils";

/**
 * L'équipe du cabinet.
 *
 * Deux rôles seulement, et le rôle de chaque membre est affiché en clair :
 * dans un cabinet réglementé, savoir qui peut valider une publication n'est
 * pas un détail d'administration.
 *
 * La gestion (inviter, changer un rôle) est réservée au titulaire. Elle n'est
 * pas encore câblée — inviter suppose un envoi d'e-mail, hors périmètre — et
 * la section le dit plutôt que d'afficher un bouton inerte.
 */
export function TeamSection({
  members,
  currentMemberId,
  canManage,
}: {
  members: TeamMember[];
  currentMemberId: string;
  canManage: boolean;
}) {
  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-col gap-2">
        {members.map((member) => {
          const isCurrent = member.id === currentMemberId;

          return (
            <li
              key={member.id}
              className="flex flex-wrap items-center gap-3 rounded-md border border-border-subtle bg-surface-2 px-3 py-2.5"
            >
              <Avatar className="size-8 shrink-0">
                <AvatarFallback className="bg-surface-3 text-xs text-text-secondary">
                  {initials(member.fullName)}
                </AvatarFallback>
              </Avatar>

              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="flex flex-wrap items-center gap-2 text-sm text-text-primary">
                  {member.fullName}
                  {isCurrent ? (
                    <span className="rounded-full bg-surface-3 px-1.5 py-0.5 text-xs text-text-muted">
                      Vous
                    </span>
                  ) : null}
                </span>
                <span className="truncate text-xs text-text-muted">{member.email}</span>
              </div>

              <span
                title={ROLE_DESCRIPTION[member.role]}
                className={cn(
                  "shrink-0 rounded-full border px-2 py-0.5 text-xs whitespace-nowrap",
                  member.role === "titulaire"
                    ? "border-border-strong bg-surface-3 text-text-primary"
                    : "border-border-subtle text-text-secondary",
                )}
              >
                {ROLE_LABEL[member.role]}
              </span>
            </li>
          );
        })}
      </ul>

      <p className="text-xs text-text-muted">
        {canManage
          ? "En tant que titulaire, vous pourrez inviter des collaborateurs et modifier leur rôle. Cette gestion arrive avec la mise en service des comptes."
          : "Seul le titulaire du cabinet peut inviter des collaborateurs ou modifier un rôle."}
      </p>
    </div>
  );
}

function initials(fullName: string): string {
  return fullName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}
