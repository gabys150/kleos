import type { Metadata } from "next";
import { MessagesSquare } from "lucide-react";

import { MarkAsRead } from "@/components/conversation/mark-as-read";
import { MessageComposer } from "@/components/conversation/message-composer";
import { MessageThread } from "@/components/conversation/message-thread";
import { EmptyState } from "@/components/shared/empty-state";
import { PageContainer, PageHeader } from "@/components/shared/page-header";
import { countUnreadMessages, listMessages } from "@/lib/data/conversation";

export const metadata: Metadata = { title: "Échanges" };

export default async function ConversationsPage() {
  const [messages, unreadCount] = await Promise.all([
    listMessages(),
    countUnreadMessages(),
  ]);

  return (
    <PageContainer>
      <PageHeader
        title="Échanges"
        description="Vos questions générales et de stratégie avec l'équipe Noesis. Pour une remarque sur un contenu précis, utilisez plutôt le commentaire de la publication concernée."
      />

      <MarkAsRead unreadCount={unreadCount} />

      <div className="flex flex-col gap-5">
        {messages.length > 0 ? (
          <MessageThread messages={messages} />
        ) : (
          <EmptyState
            icon={MessagesSquare}
            title="Aucun échange pour l'instant"
            description="Posez votre première question à l'équipe : stratégie éditoriale, rythme de publication, sujets à couvrir."
          />
        )}

        <MessageComposer />
      </div>
    </PageContainer>
  );
}
