/**
 * Complétude globale du « cerveau ».
 *
 * Métrique d'ENCOURAGEMENT, jamais un blocage : aucun seuil, aucune alerte,
 * aucune couleur d'erreur. Un cabinet à 40 % n'est pas en faute — il a
 * simplement moins nourri la génération. D'où le ton neutre et la barre en
 * accent de marque (l'un de ses cinq usages permis).
 */
export function CompletionMeter({
  percent,
  professionLabel,
  authorityLabel,
}: {
  percent: number;
  professionLabel: string;
  authorityLabel: string;
}) {
  return (
    <div className="flex flex-col gap-4 rounded-lg border border-border-subtle bg-surface-1 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <span className="text-sm font-medium text-text-primary">
            Complétude de votre base
          </span>
          <span className="text-xs text-text-secondary">
            Plus elle est nourrie, plus les contenus proposés vous ressemblent.
          </span>
        </div>
        <span className="text-2xl font-semibold tabular-nums text-text-primary">
          {percent} %
        </span>
      </div>

      <div
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Complétude de la base de connaissance"
        className="h-1.5 w-full overflow-hidden rounded-full bg-surface-3"
      >
        <div
          className="h-full rounded-full bg-brand transition-[width] duration-[--duration-slow] ease-[--ease-out-quint]"
          style={{ width: `${percent}%` }}
        />
      </div>

      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-border-subtle pt-3 text-xs">
        <span className="text-text-muted">Profession déclarée</span>
        <span className="text-text-secondary">{professionLabel}</span>
        <span aria-hidden className="text-text-muted">
          ·
        </span>
        <span className="text-text-muted">{authorityLabel}</span>
      </div>
    </div>
  );
}
