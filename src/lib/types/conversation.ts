import type { z } from "zod";

import type {
  messageAuthorSchema,
  messageSchema,
} from "@/lib/schemas/conversation";

export type MessageAuthor = z.infer<typeof messageAuthorSchema>;
export type Message = z.infer<typeof messageSchema>;
