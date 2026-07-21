"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { LogOut, Search, UserRound } from "lucide-react";

import {
  Avatar,
  AvatarFallback,
} from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { getPageTitle } from "@/lib/navigation";
import { useUiStore } from "@/lib/stores/ui";

export function Topbar() {
  const pathname = usePathname();
  const openCommandMenu = useUiStore((state) => state.setCommandMenuOpen);

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-4 border-b border-border-subtle bg-bg-base/80 px-6 backdrop-blur-md">
      <h1 className="truncate text-sm font-medium text-text-primary">
        {getPageTitle(pathname)}
      </h1>

      <div className="ml-auto flex items-center gap-2">
        <button
          type="button"
          onClick={() => openCommandMenu(true)}
          className="flex items-center gap-2 rounded-md border border-border-subtle bg-surface-1 py-1.5 pr-2 pl-3 text-sm text-text-muted transition-colors duration-[--duration-fast] hover:border-border-strong hover:text-text-secondary"
        >
          <Search aria-hidden strokeWidth={1.5} className="size-3.5" />
          <span className="hidden sm:inline">Rechercher</span>
          <kbd className="ml-4 hidden rounded border border-border-subtle bg-surface-2 px-1.5 py-0.5 font-sans text-xs text-text-muted sm:inline">
            ⌘K
          </kbd>
        </button>

        <AccountMenu />
      </div>
    </header>
  );
}

function AccountMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Menu du compte"
          className="rounded-full transition-opacity duration-[--duration-fast] hover:opacity-80"
        >
          <Avatar className="size-8">
            {/* Placeholder Phase 1 : remplacé par le Profile en Phase 6. */}
            <AvatarFallback className="bg-surface-3 text-xs text-text-secondary">
              CM
            </AvatarFallback>
          </Avatar>
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="font-normal">
          <span className="block text-sm text-text-primary">Cabinet Martin</span>
          <span className="block text-xs text-text-muted">
            contact@cabinet-martin.fr
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/profil">
            <UserRound aria-hidden strokeWidth={1.5} />
            Profil
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/login">
            <LogOut aria-hidden strokeWidth={1.5} />
            Se déconnecter
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
