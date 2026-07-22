import type { z } from "zod";

import type {
  accountSchema,
  teamMemberSchema,
  teamRoleSchema,
} from "@/lib/schemas/account";

export type TeamRole = z.infer<typeof teamRoleSchema>;
export type TeamMember = z.infer<typeof teamMemberSchema>;
export type Account = z.infer<typeof accountSchema>;
