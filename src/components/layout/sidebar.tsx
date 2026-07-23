"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";

import { WorkspaceSwitcher } from "@/components/layout/workspace-switcher";
import {
  PRIMARY_NAV,
  SECONDARY_NAV,
  isNavItemActive,
  type NavItem,
} from "@/lib/navigation";
import type { ShellSummary } from "@/lib/data/shell";
import type { Workspace } from "@/lib/types/workspace";
import { cn } from "@/lib/utils";

type SidebarProps = {
  summary: ShellSummary;
  workspaces: Workspace[];
  activeWorkspaceId: string;
};

export function Sidebar({ summary, workspaces, activeWorkspaceId }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="flex h-dvh w-[216px] shrink-0 flex-col border-r border-border-subtle bg-surface-1">
      <Brand />

      <div className="px-2.5 pt-2">
        <WorkspaceSwitcher
          workspaces={workspaces}
          activeWorkspaceId={activeWorkspaceId}
        />
      </div>

      <nav
        aria-label="Navigation principale"
        className="flex flex-1 flex-col gap-1 px-2.5 py-2"
      >
        {PRIMARY_NAV.map((item) => (
          <NavLink
            key={item.href}
            item={item}
            active={isNavItemActive(pathname, item.href)}
            count={getCount(item, summary)}
          />
        ))}

        <div className="mt-auto flex flex-col gap-1">
          <KnowledgeBaseProgress value={summary.knowledgeBaseCompletion} />

          <div className="my-2 h-px bg-border-subtle" />

          {SECONDARY_NAV.map((item) => (
            <NavLink
              key={item.href}
              item={item}
              active={isNavItemActive(pathname, item.href)}
              count={getCount(item, summary)}
            />
          ))}
        </div>
      </nav>
    </aside>
  );
}

function getCount(item: NavItem, summary: ShellSummary): number | undefined {
  if (item.badge === "pendingPublications") return summary.pendingPublications;
  if (item.badge === "unreadMessages") return summary.unreadMessages;
  return undefined;
}

function Brand() {
  return (
    <div className="flex h-14 items-center gap-2.5 border-b border-border-subtle px-5">
      <span
        aria-hidden
        className="size-1.5 rounded-full bg-brand shadow-[0_0_12px_var(--color-brand)]"
      />
      <span className="text-sm font-semibold tracking-tight text-text-primary">
        Noesis
      </span>
      <span className="text-sm font-light tracking-tight text-text-muted">
        Systems
      </span>
    </div>
  );
}

type NavLinkProps = {
  item: NavItem;
  active: boolean;
  count: number | undefined;
};

function NavLink({ item, active, count }: NavLinkProps) {
  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group relative flex items-center gap-2 rounded-md px-2.5 py-2 text-sm transition-colors duration-[--duration-fast]",
        active
          ? "text-text-primary"
          : "text-text-secondary hover:bg-surface-3 hover:text-text-primary",
      )}
    >
      {/* Fond et repère de l'état actif : un seul élément partagé qui glisse
          d'un lien à l'autre (layoutId), plutôt qu'un fondu par lien. C'est ce
          qui donne la continuité « une seule surface » plutôt qu'une liste de
          boutons indépendants. */}
      {active ? (
        <motion.span
          layoutId="sidebar-active"
          aria-hidden
          className="absolute inset-0 rounded-md bg-brand-muted"
          transition={{ type: "spring", stiffness: 380, damping: 34 }}
        >
          <span className="absolute top-1/2 left-0 h-4 w-0.5 -translate-y-1/2 rounded-full bg-brand" />
        </motion.span>
      ) : null}

      <Icon
        aria-hidden
        strokeWidth={1.5}
        className={cn(
          "relative size-4 shrink-0 transition-colors duration-[--duration-fast]",
          active ? "text-brand" : "text-text-muted group-hover:text-text-secondary",
        )}
      />
      <span className="relative truncate">{item.label}</span>

      {count !== undefined && count > 0 ? (
        <span
          className={cn(
            "relative ml-auto min-w-5 rounded-full px-1.5 py-0.5 text-center text-xs tabular-nums",
            active
              ? "bg-brand text-brand-fg"
              : "bg-surface-3 text-text-secondary",
          )}
        >
          {count}
        </span>
      ) : null}
    </Link>
  );
}

/**
 * Incitation à compléter le « Cerveau ». La complétude est une métrique
 * d'encouragement, jamais un blocage — d'où le ton neutre et l'absence
 * d'alerte visuelle.
 */
function KnowledgeBaseProgress({ value }: { value: number }) {
  return (
    <div className="rounded-md border border-border-subtle bg-surface-2 p-3">
      <div className="flex items-baseline justify-between">
        <span className="text-xs text-text-secondary">Base de connaissance</span>
        <span className="text-xs tabular-nums text-text-primary">{value} %</span>
      </div>
      <div
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Complétude de la base de connaissance"
        className="mt-2 h-1 w-full overflow-hidden rounded-full bg-surface-3"
      >
        <div
          className="h-full rounded-full bg-brand transition-[width] duration-[--duration-slow] ease-[--ease-out-quint]"
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}
