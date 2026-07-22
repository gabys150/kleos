import { FORMAT_META } from "@/lib/publications";
import type { Publication, PublicationFormat } from "@/lib/types/publication";

/**
 * Niveau 2 : le rendu du détail est piloté par le FORMAT, via un `switch`
 * exhaustif sur l'union discriminée. Ajouter un format au schéma sans
 * l'écrire ici casse la compilation — c'est exactement la garantie qu'on
 * attend de cette union (règle UX non négociable).
 */
export function PublicationPreview({ publication }: { publication: Publication }) {
  switch (publication.format) {
    case "image":
      return (
        <figure className="flex flex-col gap-3">
          <MediaFrame format="image" source={publication.mediaUrl} ratio="aspect-square" />
          <Caption>{publication.caption}</Caption>
        </figure>
      );

    case "carousel":
      return (
        <figure className="flex flex-col gap-3">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {publication.mediaUrls.map((source, index) => (
              <div key={source} className="w-2/3 shrink-0 sm:w-1/2">
                <MediaFrame
                  format="carousel"
                  source={source}
                  ratio="aspect-square"
                  badge={`${index + 1}/${publication.mediaUrls.length}`}
                />
              </div>
            ))}
          </div>
          <Caption>{publication.caption}</Caption>
        </figure>
      );

    case "video":
      return (
        <figure className="flex flex-col gap-3">
          <MediaFrame
            format="video"
            source={publication.mediaUrl}
            ratio="aspect-video"
            secondarySource={publication.thumbnailUrl}
          />
          <Caption>{publication.caption}</Caption>
        </figure>
      );

    case "texte":
      return (
        <div className="rounded-lg border border-border-subtle bg-surface-1 p-5">
          <p className="text-base whitespace-pre-line text-text-primary">
            {publication.body}
          </p>
        </div>
      );

    default: {
      const exhaustive: never = publication;
      throw new Error(`Format de publication non géré : ${JSON.stringify(exhaustive)}`);
    }
  }
}

function Caption({ children }: { children: React.ReactNode }) {
  return (
    <figcaption className="text-sm whitespace-pre-line text-text-secondary">
      {children}
    </figcaption>
  );
}

/**
 * Emplacement d'un média produit par le back-office de génération, qui est
 * hors périmètre de ce portail. On affiche donc le cadre et le chemin de
 * l'asset attendu plutôt qu'une balise `<img>` qui échouerait : un visuel
 * cassé se lit comme un bug du portail, pas comme un asset manquant.
 */
function MediaFrame({
  format,
  source,
  ratio,
  badge,
  secondarySource,
}: {
  format: PublicationFormat;
  source: string;
  ratio: string;
  badge?: string;
  secondarySource?: string;
}) {
  const { icon: Icon, label } = FORMAT_META[format];

  return (
    <div
      className={`relative flex ${ratio} w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border-subtle bg-surface-2 p-4 text-center`}
    >
      {badge ? (
        <span className="absolute top-2 right-2 rounded-full bg-surface-3 px-2 py-0.5 text-xs tabular-nums text-text-muted">
          {badge}
        </span>
      ) : null}

      <Icon aria-hidden strokeWidth={1.5} className="size-5 text-text-muted" />
      <span className="text-xs text-text-muted">{label} fourni par l&apos;équipe</span>
      <code className="max-w-full truncate font-mono text-xs text-text-muted/70">
        {source}
      </code>
      {secondarySource ? (
        <code className="max-w-full truncate font-mono text-xs text-text-muted/70">
          {secondarySource}
        </code>
      ) : null}
    </div>
  );
}
