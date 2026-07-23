import type { z } from "zod";

import type {
  workspaceKindSchema,
  workspaceSchema,
} from "@/lib/schemas/workspace";

export type WorkspaceKind = z.infer<typeof workspaceKindSchema>;
export type Workspace = z.infer<typeof workspaceSchema>;
