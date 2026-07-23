"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
  Check,
  ChevronsUpDown,
  Hash,
  UserRound,
  type LucideIcon,
} from "lucide-react";

import { switchWorkspaceAction } from "@/app/(app)/workspace-actions";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Workspace, WorkspaceKind } from "@/lib/types/workspace";
import { cn } from "@/lib/utils";

const KIND_ICON: Record<WorkspaceKind, LucideIcon> = {
  entreprise: Building2,
  perso: UserRound,
  autre: Hash,
};

/**
 * Sélecteur d'espace de diffusion — en tête de Sidebar.
 *
 * Emplacement conventionnel (Slack/Linear/Notion) : on change de contexte sans
 * quitter la page ni se reconnecter. La bascule passe par une Server Action
 * qui revalide tout le layout, puis `router.refresh()` reprend les données de
 * l'espace choisi.
 */
export function WorkspaceSwitcher({
  workspaces,
  activeWorkspaceId,
}: {
  workspaces: Workspace[];
  activeWorkspaceId: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const active =
    workspaces.find((w) => w.id === activeWorkspaceId) ?? workspaces[0];
  if (!active) return null;

  const ActiveIcon = KIND_ICON[active.kind];

  function select(workspaceId: string) {
    if (workspaceId === activeWorkspaceId) return;
    startTransition(async () => {
      await switchWorkspaceAction(workspaceId);
      router.refresh();
    });
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          disabled={isPending}
          aria-label={`Espace actif : ${active.name}. Changer d'espace`}
          className={cn(
            "flex w-full items-center gap-2 rounded-md border border-border-subtle bg-surface-2 px-2.5 py-2 text-left transition-colors duration-[--duration-fast] hover:border-border-strong",
            isPending && "opacity-60",
          )}
        >
          <span className="flex size-6 shrink-0 items-center justify-center rounded bg-surface-3">
            <ActiveIcon aria-hidden strokeWidth={1.5} className="size-3.5 text-text-secondary" />
          </span>
          <span className="min-w-0 flex-1 truncate text-sm text-text-primary">
            {active.name}
          </span>
          <ChevronsUpDown
            aria-hidden
            strokeWidth={1.5}
            className="size-4 shrink-0 text-text-muted"
          />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="start" className="w-[220px]">
        <DropdownMenuLabel className="text-xs text-text-muted">
          Espaces de diffusion
        </DropdownMenuLabel>
        {workspaces.map((workspace) => {
          const Icon = KIND_ICON[workspace.kind];
          const isActive = workspace.id === activeWorkspaceId;
          return (
            <DropdownMenuItem
              key={workspace.id}
              onSelect={() => select(workspace.id)}
              className="gap-2"
            >
              <Icon aria-hidden strokeWidth={1.5} className="size-4 text-text-muted" />
              <span className="min-w-0 flex-1 truncate">{workspace.name}</span>
              {isActive ? (
                <Check aria-hidden strokeWidth={2} className="size-4 text-brand" />
              ) : null}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
