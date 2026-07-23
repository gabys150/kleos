import type { Metadata } from "next";
import Link from "next/link";

import { AccountCard } from "@/components/settings/account-card";
import { CollaborativeAccountsSection } from "@/components/settings/collaborative-accounts";
import { SettingsSection } from "@/components/settings/settings-section";
import { ProfessionSelector } from "@/components/knowledge-base/profession-selector";
import { PageContainer, PageHeader } from "@/components/shared/page-header";
import { getActiveWorkspace, getCurrentMember } from "@/lib/data/account";
import { listCollaborativeAccounts } from "@/lib/data/collaboration";
import { getKnowledgeBase } from "@/lib/data/knowledge-base";
import { planProfessionChange } from "@/lib/knowledge-base";
import type { ProfessionChangeImpact } from "@/lib/knowledge-base";
import type { Profession } from "@/lib/types/knowledge-base";

export const metadata: Metadata = { title: "Profil" };

const PROFESSIONS: readonly Profession[] = ["cgp", "avocat", "autre"] as const;

export default async function ProfilePage() {
  const [knowledgeBase, member, collaborativeAccounts, workspace] = await Promise.all([
    getKnowledgeBase(),
    getCurrentMember(),
    listCollaborativeAccounts(),
    getActiveWorkspace(),
  ]);

  // L'impact de chaque changement possible est calculé côté serveur : la boîte
  // de confirmation peut ainsi nommer les champs concernés dès son ouverture,
  // sans aller-retour supplémentaire.
  const impacts = Object.fromEntries(
    PROFESSIONS.map((profession) => [
      profession,
      planProfessionChange(knowledgeBase, profession),
    ]),
  ) as Record<Profession, ProfessionChangeImpact>;

  const { identity } = knowledgeBase;

  return (
    <PageContainer>
      <PageHeader
        title="Profil"
        description="Votre compte et les informations qui pilotent votre espace."
      />

      <div className="flex flex-col gap-4">
        <SettingsSection title="Mon compte">
          <AccountCard member={member} />
        </SettingsSection>

        <SettingsSection
          title="Profession déclarée"
          description="Elle détermine les champs de votre cadre réglementaire."
        >
          <ProfessionSelector
            current={knowledgeBase.compliance.profession}
            impacts={impacts}
          />
        </SettingsSection>

        {/* Les informations du cabinet vivent dans la Base de Connaissance :
            les rendre éditables ici aussi créerait deux sources de vérité pour
            la même donnée. On affiche donc, et on renvoie vers l'éditeur. */}
        <SettingsSection
          title="Cabinet"
          description="Ces informations proviennent de votre base de connaissance."
          action={
            <Link
              href="/base-de-connaissance/identity"
              className="rounded-md border border-border-subtle px-3 py-1.5 text-xs text-text-secondary transition-colors duration-[--duration-fast] hover:border-border-strong hover:text-text-primary"
            >
              Modifier
            </Link>
          }
        >
          <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
            <CabinetRow label="Nom" value={identity.cabinetName} />
            <CabinetRow label="Forme juridique" value={identity.legalForm} />
            <CabinetRow label="SIREN" value={identity.siren} />
            <CabinetRow label="Ville" value={identity.city} />
            <CabinetRow label="Site web" value={identity.websiteUrl} />
            <CabinetRow label="Année de création" value={identity.foundedYear} />
          </dl>
        </SettingsSection>

        <SettingsSection
          title="Post collaboratif"
          description={`Les comptes partenaires de l'espace « ${workspace.name} », avec lesquels vous pouvez copublier (Collab Instagram/Facebook). Chaque espace a ses propres partenaires.`}
        >
          <CollaborativeAccountsSection accounts={collaborativeAccounts} />
        </SettingsSection>
      </div>
    </PageContainer>
  );
}

function CabinetRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-xs text-text-muted">{label}</dt>
      <dd className="text-sm text-text-primary">
        {value.trim().length > 0 ? (
          value
        ) : (
          <span className="text-text-muted/70">Non renseigné</span>
        )}
      </dd>
    </div>
  );
}
