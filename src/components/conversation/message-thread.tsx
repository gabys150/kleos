import { formatParisDayLabel, formatParisTime, parisDayKey } from "@/lib/datetime";
import type { Message } from "@/lib/types/conversation";
import { cn } from "@/lib/utils";

/**
 * Le fil de discussion.
 *
 * Une conversation, ni un formulaire ni un ticket : pas de sujet, pas de
 * statut, pas de numéro. Les messages se distinguent par leur alignement et
 * leur libellé d'auteur — jamais par l'accent de marque, qui reste réservé à
 * ses cinq usages.
 */
export function MessageThread({ messages }: { messages: Message[] }) {
  const groups = groupByDay(messages);

  return (
    <div className="flex flex-col gap-6">
      {groups.map((group) => {
        const first = group.messages[0];
        if (!first) return null;

        return (
          <section key={group.key} className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <span aria-hidden className="h-px flex-1 bg-border-subtle" />
              <h3 className="text-xs text-text-muted">
                {formatParisDayLabel(first.createdAt)}
              </h3>
              <span aria-hidden className="h-px flex-1 bg-border-subtle" />
            </div>

            <ul className="flex flex-col gap-3">
              {group.messages.map((message) => (
                <li
                  key={message.id}
                  className={cn(
                    "flex",
                    message.author === "client" ? "justify-end" : "justify-start",
                  )}
                >
                  <MessageBubble message={message} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

function MessageBubble({ message }: { message: Message }) {
  const isClient = message.author === "client";

  return (
    <article
      className={cn(
        "flex max-w-[min(34rem,85%)] flex-col gap-1.5 rounded-lg px-4 py-3",
        isClient
          ? "bg-surface-3"
          : "border border-border-subtle bg-surface-1",
      )}
    >
      <div className="flex items-baseline justify-between gap-4">
        <span className="text-xs font-medium text-text-primary">
          {isClient ? "Vous" : "Équipe Noesis"}
        </span>
        <time dateTime={message.createdAt} className="shrink-0 text-xs text-text-muted">
          {formatParisTime(message.createdAt)}
        </time>
      </div>
      <p className="text-sm whitespace-pre-line text-text-secondary">{message.body}</p>
    </article>
  );
}

type DayGroup = { key: string; messages: Message[] };

/** Le fil arrive trié : un groupement des éléments consécutifs suffit. */
function groupByDay(messages: Message[]): DayGroup[] {
  const groups: DayGroup[] = [];

  for (const message of messages) {
    const key = parisDayKey(message.createdAt);
    const current = groups.at(-1);

    if (current && current.key === key) {
      current.messages.push(message);
    } else {
      groups.push({ key, messages: [message] });
    }
  }

  return groups;
}
