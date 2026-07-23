import { CommandMenu } from "@/components/layout/command-menu";
import { PageTransition } from "@/components/layout/page-transition";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { getActiveWorkspaceId, getWorkspaces } from "@/lib/data/account";
import { getShellSummary } from "@/lib/data/shell";

/**
 * Coquille de l'espace authentifié : Sidebar fixe, Topbar collante, contenu
 * défilant.
 *
 * Server Component : les compteurs sont chargés ici et descendus en props, ce
 * qui garde la Sidebar purement présentationnelle. Quand `getShellSummary`
 * parlera à Supabase, ce fichier sera le seul concerné.
 */
export async function AppShell({ children }: { children: React.ReactNode }) {
  const [summary, workspaces, activeWorkspaceId] = await Promise.all([
    getShellSummary(),
    getWorkspaces(),
    getActiveWorkspaceId(),
  ]);

  return (
    <div className="flex h-dvh overflow-hidden bg-bg-base">
      <Sidebar
        summary={summary}
        workspaces={workspaces}
        activeWorkspaceId={activeWorkspaceId}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <main className="flex-1 overflow-y-auto">
          <PageTransition>{children}</PageTransition>
        </main>
      </div>

      <CommandMenu />
    </div>
  );
}
