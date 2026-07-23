import type { Metadata } from "next";
import { Lock } from "lucide-react";

import { NetworkConnections } from "@/components/settings/network-connections";
import { NotificationPreferencesSection } from "@/components/settings/notification-preferences";
import { SettingsSection } from "@/components/settings/settings-section";
import { TeamSection } from "@/components/settings/team-section";
import { PageContainer, PageHeader } from "@/components/shared/page-header";
import { canManageConnections, canManageTeam } from "@/lib/account";
import { getAccount, getActiveWorkspace, getCurrentMember } from "@/lib/data/account";
import { getActiveConnections, getNotifications } from "@/lib/data/settings";

export const metadata: Metadata = { title: "Paramètres" };

export default async function SettingsPage() {
  const [account, member, connections, notifications, workspace] = await Promise.all([
    getAccount(),
    getCurrentMember(),
    getActiveConnections(),
    getNotifications(),
    getActiveWorkspace(),
  ]);

  const seesConnections = canManageConnections(member.role);
  const managesTeam = canManageTeam(member.role);

  return (
    <PageContainer>
      <PageHeader
        title="Paramètres"
        description="Réseaux connectés, notifications et accès de votre équipe."
      />

      <div className="flex flex-col gap-4">
        {seesConnections ? (
          <SettingsSection
            title="Réseaux connectés"
            description={`Les comptes de diffusion de l'espace « ${workspace.name} ». Chaque espace a ses propres réseaux ; la connexion est établie par l'équipe Noesis.`}
          >
            <NetworkConnections connections={connections} />
          </SettingsSection>
        ) : (
          <SettingsSection
            title="Réseaux connectés"
            description="Seul le titulaire du cabinet accède aux connexions de diffusion."
            action={
              <Lock aria-hidden strokeWidth={1.5} className="size-4 text-text-muted" />
            }
          >
            <p className="text-xs text-text-muted">
              Contactez le titulaire de votre cabinet si un compte doit être reconnecté.
            </p>
          </SettingsSection>
        )}

        <SettingsSection
          title="Notifications"
          description="Ces préférences sont personnelles : elles ne concernent que votre compte."
        >
          <NotificationPreferencesSection preferences={notifications} />
        </SettingsSection>

        <SettingsSection
          title="Équipe"
          description="Qui accède au portail du cabinet, et avec quels droits."
        >
          <TeamSection
            members={account.members}
            currentMemberId={account.currentMemberId}
            canManage={managesTeam}
          />
        </SettingsSection>
      </div>
    </PageContainer>
  );
}
