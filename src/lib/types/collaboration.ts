import type { z } from "zod";

import type { collaborativeAccountSchema } from "@/lib/schemas/collaboration";

export type CollaborativeAccount = z.infer<typeof collaborativeAccountSchema>;
