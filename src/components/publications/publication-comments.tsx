import { formatParisDayLabel, formatParisTime } from "@/lib/datetime";
import type { Comment } from "@/lib/types/publication";
import { cn } from "@/lib/utils";

const AUTHOR_LABEL: Record<Comment["author"], string> = {
  client: "Vous",
  equipe: "Équipe Noesis",
};

/**
 * Commentaire PAR PUBLICATION — scopé à ce contenu et attaché au post.
 * À ne pas confondre avec « Échanges », le fil de discussion global : ce sont
 * deux surfaces de communication volontairement distinctes.
 */
export function PublicationComments({ comments }: { comments: Comment[] }) {
  if (comments.length === 0) {
    return (
      <p className="text-sm text-text-muted">
        Aucun commentaire sur cette publication.
      </p>
    );
  }

  return (
    <ul className="flex flex-col gap-3">
      {comments.map((comment) => (
        <li
          key={comment.id}
          className={cn(
            "rounded-md border border-border-subtle p-3",
            comment.author === "client" ? "bg-surface-2" : "bg-surface-1",
          )}
        >
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-xs font-medium text-text-primary">
              {AUTHOR_LABEL[comment.author]}
            </span>
            <time
              dateTime={comment.createdAt}
              className="shrink-0 text-xs text-text-muted"
            >
              {formatParisDayLabel(comment.createdAt)} · {formatParisTime(comment.createdAt)}
            </time>
          </div>
          <p className="mt-1.5 text-sm whitespace-pre-line text-text-secondary">
            {comment.body}
          </p>
        </li>
      ))}
    </ul>
  );
}
