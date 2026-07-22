import type { z } from "zod";

import type {
  commentSchema,
  networkSchema,
  publicationFormatSchema,
  publicationSchema,
  publicationStatusSchema,
} from "@/lib/schemas/publication";

export type Network = z.infer<typeof networkSchema>;
export type PublicationStatus = z.infer<typeof publicationStatusSchema>;
export type PublicationFormat = z.infer<typeof publicationFormatSchema>;
export type Comment = z.infer<typeof commentSchema>;
export type Publication = z.infer<typeof publicationSchema>;
