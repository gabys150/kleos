"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { NetworkIcon } from "@/components/shared/network-icon";
import {
  FORMAT_META,
  NETWORK_LABEL,
  NETWORKS,
  PUBLICATION_FORMATS,
} from "@/lib/publications";
import { cn } from "@/lib/utils";

const NETWORKS_PARAM = "reseaux";
const FORMATS_PARAM = "formats";

function parseList(value: string | null): string[] {
  return value ? value.split(",").filter(Boolean) : [];
}

type FilterBarProps = {
  className?: string;
};

/**
 * Filtre partagé entre Calendrier et Publications (mêmes réseaux, mêmes
 * vignettes). Filtre sur réseau et format uniquement — le statut reste une
 * navigation (StatusTabs), jamais un filtre. État porté par l'URL
 * (`?reseaux=…&formats=…`) : les deux vues restent synchronisées sans lifting
 * de state, et l'URL reste partageable.
 *
 * Lit `useSearchParams`, donc à monter sous un `<Suspense>` par la page
 * appelante (Publications en Phase 3, Calendrier en Phase 4).
 */
export function FilterBar({ className }: FilterBarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const activeNetworks = parseList(searchParams.get(NETWORKS_PARAM));
  const activeFormats = parseList(searchParams.get(FORMATS_PARAM));

  function toggle(param: string, value: string) {
    const current = parseList(searchParams.get(param));
    const next = current.includes(value)
      ? current.filter((entry) => entry !== value)
      : [...current, value];

    const params = new URLSearchParams(searchParams.toString());
    if (next.length > 0) {
      params.set(param, next.join(","));
    } else {
      params.delete(param);
    }

    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  return (
    <div className={cn("flex flex-wrap items-center gap-3", className)}>
      <div role="group" aria-label="Filtrer par réseau" className="flex flex-wrap items-center gap-1.5">
        {NETWORKS.map((network) => (
          <FilterChip
            key={network}
            active={activeNetworks.includes(network)}
            onClick={() => toggle(NETWORKS_PARAM, network)}
          >
            <NetworkIcon network={network} />
            {NETWORK_LABEL[network]}
          </FilterChip>
        ))}
      </div>

      <div aria-hidden className="h-4 w-px bg-border-subtle" />

      <div role="group" aria-label="Filtrer par format" className="flex flex-wrap items-center gap-1.5">
        {PUBLICATION_FORMATS.map((format) => {
          const { label, icon: Icon } = FORMAT_META[format];
          return (
            <FilterChip
              key={format}
              active={activeFormats.includes(format)}
              onClick={() => toggle(FORMATS_PARAM, format)}
            >
              <Icon aria-hidden strokeWidth={1.5} className="size-3.5 text-current" />
              {label}
            </FilterChip>
          );
        })}
      </div>
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-colors duration-[--duration-fast]",
        active
          ? "border-border-strong bg-surface-3 text-text-primary"
          : "border-border-subtle bg-transparent text-text-secondary hover:border-border-strong hover:text-text-primary",
      )}
    >
      {children}
    </button>
  );
}
