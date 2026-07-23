import { accountSchema } from "@/lib/schemas/account";
import type { Account, TeamMember } from "@/lib/types/account";
import type { Workspace } from "@/lib/types/workspace";
import { MOCK_ACCOUNT } from "@/lib/mock/account";

/**
 * Point de contact unique avec le compte et l'équipe.
 *
 * État sur `globalThis` : Server Actions et Server Components vivant dans
 * deux graphes de modules distincts, une variable de module écrite par une
 * action ne serait jamais relue par la page.
 */

const store = globalThis as typeof globalThis & { __noesisAccount?: Account };

function readStore(): Account {
  store.__noesisAccount ??= accountSchema.parse(MOCK_ACCOUNT);
  return store.__noesisAccount;
}

function writeStore(next: Account): Account {
  store.__noesisAccount = next;
  return next;
}

export async function getAccount(): Promise<Account> {
  return readStore();
}

/** Membre connecté. Le premier membre sert de repli — la liste est non vide. */
export async function getCurrentMember(): Promise<TeamMember> {
  const account = readStore();
  const current = account.members.find(
    (member) => member.id === account.currentMemberId,
  );

  const fallback = account.members[0];
  if (!current && !fallback) {
    throw new Error("Compte sans aucun membre : état impossible");
  }

  return current ?? (fallback as TeamMember);
}

/* -------------------------------------------------------------------------
   Espaces de diffusion
   ---------------------------------------------------------------------- */

export async function getWorkspaces(): Promise<Workspace[]> {
  return readStore().workspaces;
}

/**
 * Identifiant de l'espace actif. C'est LA fonction que consultent les autres
 * domaines (publications, Échanges, connexions) pour se scoper. Quand
 * Supabase arrivera, elle lira la session ; aujourd'hui, le store compte.
 */
export async function getActiveWorkspaceId(): Promise<string> {
  return readStore().currentWorkspaceId;
}

export async function getActiveWorkspace(): Promise<Workspace> {
  const account = readStore();
  const active = account.workspaces.find((w) => w.id === account.currentWorkspaceId);
  // Le schéma garantit que `currentWorkspaceId` désigne un espace existant.
  return active ?? (account.workspaces[0] as Workspace);
}

/**
 * Bascule d'espace : met à jour l'espace actif. Un identifiant inconnu est
 * ignoré plutôt que d'invalider le compte. La bascule ne touche rien d'autre —
 * l'utilisateur reste connecté, seules les données scopées changent de vue.
 */
export async function switchWorkspace(workspaceId: string): Promise<Account> {
  const account = readStore();
  if (!account.workspaces.some((w) => w.id === workspaceId)) return account;

  return writeStore(
    accountSchema.parse({ ...account, currentWorkspaceId: workspaceId }),
  );
}

export async function updateMemberName(
  memberId: string,
  fullName: string,
): Promise<Account> {
  const trimmed = fullName.trim();
  if (trimmed.length === 0) return readStore();

  const account = readStore();
  return writeStore(
    accountSchema.parse({
      ...account,
      members: account.members.map((member) =>
        member.id === memberId ? { ...member, fullName: trimmed } : member,
      ),
    }),
  );
}
