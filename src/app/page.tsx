import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

/**
 * Page de contrôle temporaire de la Phase 0.
 * Elle n'existe que pour vérifier visuellement que les tokens sont bien câblés
 * sur les primitives shadcn. Elle sera remplacée en Phase 1 par la redirection
 * vers l'espace authentifié.
 */
export default function Page() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl flex-col justify-center gap-8 p-10">
      <header className="space-y-2">
        <p className="text-sm font-medium tracking-wide text-brand uppercase">
          Noesis Systems
        </p>
        <h1 className="text-3xl font-semibold text-text-primary">
          Portail client
        </h1>
        <p className="text-text-secondary">
          Socle de Phase 0 — design tokens câblés sur les primitives shadcn.
        </p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Contrôle des tokens</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex flex-wrap items-center gap-3">
            <Button>Valider la publication</Button>
            <Button variant="secondary">Ouvrir le détail</Button>
            <Button variant="outline">Filtrer</Button>
            <Button variant="ghost">Annuler</Button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Badge className="bg-status-pending/10 text-status-pending">
              À valider
            </Badge>
            <Badge className="bg-status-scheduled/10 text-status-scheduled">
              Programmée
            </Badge>
            <Badge className="bg-status-published/10 text-status-published">
              Publiée
            </Badge>
            <Badge className="bg-status-revision/10 text-status-revision">
              En révision
            </Badge>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {(
              [
                ["bg-base", "bg-bg-base"],
                ["surface-1", "bg-surface-1"],
                ["surface-2", "bg-surface-2"],
                ["surface-3", "bg-surface-3"],
              ] as const
            ).map(([label, className]) => (
              <div
                key={label}
                className={`${className} rounded-md border border-border-subtle p-4 text-xs text-text-muted`}
              >
                {label}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
