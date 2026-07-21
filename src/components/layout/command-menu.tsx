"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { CircleCheck, CircleDashed, History, Send } from "lucide-react";

import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { ALL_NAV } from "@/lib/navigation";
import { useUiStore } from "@/lib/stores/ui";

/**
 * Palette de commandes ⌘K.
 *
 * Elle sert d'abord la navigation. La recherche de publications par contenu
 * sera branchée en Phase 3, quand la couche de données existera.
 */
export function CommandMenu() {
  const router = useRouter();
  const open = useUiStore((state) => state.commandMenuOpen);
  const setOpen = useUiStore((state) => state.setCommandMenuOpen);
  const toggle = useUiStore((state) => state.toggleCommandMenu);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        toggle();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [toggle]);

  function go(href: string) {
    setOpen(false);
    router.push(href);
  }

  return (
    <CommandDialog
      open={open}
      onOpenChange={setOpen}
      title="Menu de commandes"
      description="Naviguer et agir au clavier."
    >
      {/* `CommandDialog` de ce registre rend ses enfants directement dans le
          DialogContent : c'est au consommateur de fournir le contexte cmdk.
          Sans ce <Command>, CommandInput plante à l'ouverture. */}
      <Command>
        <CommandInput placeholder="Rechercher une page, une action…" />
        <CommandList>
          <CommandEmpty>Aucun résultat.</CommandEmpty>

          <CommandGroup heading="Navigation">
            {ALL_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <CommandItem
                  key={item.href}
                  value={`${item.label} ${item.keywords?.join(" ") ?? ""}`}
                  onSelect={() => go(item.href)}
                >
                  <Icon aria-hidden strokeWidth={1.5} />
                  {item.label}
                </CommandItem>
              );
            })}
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Publications">
            <CommandItem
              value="à valider file attente triage"
              onSelect={() => go("/publications?statut=a-valider")}
            >
              <CircleDashed aria-hidden strokeWidth={1.5} />À valider
            </CommandItem>
            <CommandItem
              value="programmées à venir planifiées"
              onSelect={() => go("/publications?statut=programmee")}
            >
              <CircleCheck aria-hidden strokeWidth={1.5} />
              Programmées
            </CommandItem>
            <CommandItem
              value="publiées archive historique"
              onSelect={() => go("/publications?statut=publiee")}
            >
              <History aria-hidden strokeWidth={1.5} />
              Publiées
            </CommandItem>
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Actions">
            <CommandItem
              value="poser une question message échanges"
              onSelect={() => go("/echanges")}
            >
              <Send aria-hidden strokeWidth={1.5} />
              Poser une question à l&apos;équipe
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    </CommandDialog>
  );
}
