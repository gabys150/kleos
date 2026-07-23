import { cache } from "react";

import { accountSchema, teamMemberSchema } from "@/lib/schemas/account";
import { workspaceSchema } from "@/lib/schemas/workspace";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/types.generated";
import type { Account, TeamMember } from "@/lib/types/account";
import type { Workspace } from "@/lib/types/workspace";

/**
 * Point de contact unique avec le compte et l'équipe.
 *
 * Persisté sur Supabase. Le portail tourne en service_role (RLS contournée)
 * tant que l'auth n'est pas câblée ; l'identité du « membre connecté » vient
 * donc d'une COUTURE d'environnement documentée : `NOESIS_CURRENT_MEMBER_ID`.
 * C'est le seul point d'entrée de l'utilisateur courant — il sera remplacé par
 * la session Supabase à la tranche auth, sans changer ces signatures.
 *
 * `active_workspace_id` vit sur le membre (préférence PAR MEMBRE) : deux membres
 * d'un même cabinet consultent des espaces différents sans collision.
 */

type MemberRow = Database["public"]["Tables"]["members"]["Row"];
type WorkspaceRow = Database["public"]["Tables"]["workspaces"]["Row"];

function toTeamMember(row: MemberRow): TeamMember {
  return teamMemberSchema.parse({
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    role: row.role,
    joinedAt: new Date(row.joined_at).toISOString(),
  });
}

function toWorkspace(row: WorkspaceRow): Workspace {
  return workspaceSchema.parse({ id: row.id, name: row.name, kind: row.kind });
}

/** Ligne brute du membre courant. Non mémoïsé — utilisé par les écritures. */
async function resolveCurrentMemberRow(): Promise<MemberRow> {
  const supabase = getSupabaseServerClient();
  const envId = process.env.NOESIS_CURRENT_MEMBER_ID;

  if (envId) {
    const { data } = await supabase
      .from("members")
      .select("*")
      .eq("id", envId)
      .maybeSingle();
    if (data) return data;
  }

  // Repli : le membre le plus ancien (déterministe). Couvre un env absent ou un
  // identifiant obsolète.
  const { data, error } = await supabase
    .from("members")
    .select("*")
    .order("joined_at", { ascending: true })
    .limit(1);
  if (error) throw new Error(`Lecture du membre courant : ${error.message}`);

  const member = data?.[0];
  if (!member) {
    throw new Error(
      "Aucun membre en base. Exécutez le seed (pnpm seed) ou vérifiez " +
        "NOESIS_CURRENT_MEMBER_ID.",
    );
  }
  return member;
}

/** Membre courant, mémoïsé par requête (dédup des lectures). */
const getCurrentMemberRow = cache(resolveCurrentMemberRow);

/** Assemble l'objet Account à partir d'une ligne membre (deux requêtes parallèles). */
async function buildAccount(member: MemberRow): Promise<Account> {
  const supabase = getSupabaseServerClient();

  const [membersRes, workspacesRes] = await Promise.all([
    supabase
      .from("members")
      .select("*")
      .eq("cabinet_id", member.cabinet_id)
      .order("joined_at", { ascending: true }),
    supabase
      .from("workspaces")
      .select("*")
      .eq("cabinet_id", member.cabinet_id)
      .order("id", { ascending: true }),
  ]);

  if (membersRes.error) throw new Error(`Membres : ${membersRes.error.message}`);
  if (workspacesRes.error) throw new Error(`Espaces : ${workspacesRes.error.message}`);

  const workspaces = (workspacesRes.data ?? []).map(toWorkspace);
  const currentWorkspaceId = member.active_workspace_id ?? workspaces[0]?.id;

  return accountSchema.parse({
    currentMemberId: member.id,
    members: (membersRes.data ?? []).map(toTeamMember),
    workspaces,
    currentWorkspaceId,
  });
}

export async function getAccount(): Promise<Account> {
  return buildAccount(await getCurrentMemberRow());
}

/** Membre connecté. */
export async function getCurrentMember(): Promise<TeamMember> {
  return toTeamMember(await getCurrentMemberRow());
}

/**
 * Cabinet du membre courant. Sert aux domaines scopés au COMPTE (Base de
 * Connaissance), là où l'espace actif n'entre pas en jeu.
 */
export async function getCurrentCabinetId(): Promise<string> {
  return (await getCurrentMemberRow()).cabinet_id;
}

/* -------------------------------------------------------------------------
   Espaces de diffusion
   ---------------------------------------------------------------------- */

export async function getWorkspaces(): Promise<Workspace[]> {
  const member = await getCurrentMemberRow();
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("workspaces")
    .select("*")
    .eq("cabinet_id", member.cabinet_id)
    .order("id", { ascending: true });
  if (error) throw new Error(`Espaces : ${error.message}`);
  return (data ?? []).map(toWorkspace);
}

/**
 * Identifiant de l'espace actif. C'est LA fonction que consultent les autres
 * domaines (publications, Échanges, connexions) pour se scoper. Elle lira la
 * session Supabase à la tranche auth ; aujourd'hui, la préférence du membre.
 */
export async function getActiveWorkspaceId(): Promise<string> {
  const member = await getCurrentMemberRow();
  if (member.active_workspace_id) return member.active_workspace_id;

  // Repli : le premier espace du cabinet (active_workspace_id peut être NULL).
  const supabase = getSupabaseServerClient();
  const { data } = await supabase
    .from("workspaces")
    .select("id")
    .eq("cabinet_id", member.cabinet_id)
    .order("id", { ascending: true })
    .limit(1);
  const first = data?.[0]?.id;
  if (!first) throw new Error("Aucun espace pour ce cabinet.");
  return first;
}

export async function getActiveWorkspace(): Promise<Workspace> {
  const id = await getActiveWorkspaceId();
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("workspaces")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(`Espace actif : ${error.message}`);
  if (!data) throw new Error(`Espace actif introuvable : ${id}`);
  return toWorkspace(data);
}

/**
 * Bascule d'espace : met à jour l'espace actif DU MEMBRE COURANT. Un identifiant
 * hors du cabinet est ignoré plutôt que d'invalider le compte. La bascule ne
 * touche rien d'autre — seules les données scopées changent de vue.
 */
export async function switchWorkspace(workspaceId: string): Promise<Account> {
  const member = await getCurrentMemberRow();
  const supabase = getSupabaseServerClient();

  const { data: workspace } = await supabase
    .from("workspaces")
    .select("id")
    .eq("id", workspaceId)
    .eq("cabinet_id", member.cabinet_id)
    .maybeSingle();
  if (!workspace) return buildAccount(member);

  const { error } = await supabase
    .from("members")
    .update({ active_workspace_id: workspaceId })
    .eq("id", member.id);
  if (error) throw new Error(`Bascule d'espace : ${error.message}`);

  // Relecture fraîche (hors cache) pour un retour cohérent.
  return buildAccount(await resolveCurrentMemberRow());
}

export async function updateMemberName(
  memberId: string,
  fullName: string,
): Promise<Account> {
  const trimmed = fullName.trim();
  if (trimmed.length === 0) return getAccount();

  const current = await getCurrentMemberRow();
  const supabase = getSupabaseServerClient();

  // Scoped au cabinet du membre courant : on ne renomme jamais un membre
  // d'un autre cabinet.
  const { error } = await supabase
    .from("members")
    .update({ full_name: trimmed })
    .eq("id", memberId)
    .eq("cabinet_id", current.cabinet_id);
  if (error) throw new Error(`Renommage : ${error.message}`);

  return buildAccount(await resolveCurrentMemberRow());
}
