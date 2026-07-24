import { CommandMenu } from "@/components/layout/command-menu";
import { PageTransition } from "@/components/layout/page-transition";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { getActiveWorkspaceId, getCurrentMember, getWorkspaces } from "@/lib/data/account";
import { getShellSummary } from "@/lib/data/shell";

/**
 * Coquille de l'espace authentifié : Sidebar fixe, Topbar collante, contenu
 * défilant.
 *
 * Server Component : les compteurs et le membre courant sont chargés ici et
 * descendus en props, ce qui garde Sidebar et Topbar purement présentationnels.
 */
export async function AppShell({ children }: { children: React.ReactNode }) {
  const [summary, workspaces, activeWorkspaceId, member] = await Promise.all([
    getShellSummary(),
    getWorkspaces(),
    getActiveWorkspaceId(),
    getCurrentMember(),
  ]);

  return (
    <div className="flex h-dvh overflow-hidden bg-bg-base">
      <Sidebar
        summary={summary}
        workspaces={workspaces}
        activeWorkspaceId={activeWorkspaceId}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar member={member} />
        <main className="flex-1 overflow-y-auto">
          <PageTransition>{children}</PageTransition>
        </main>
      </div>

      <CommandMenu />
    </div>
  );
}
