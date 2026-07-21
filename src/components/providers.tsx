"use client";

import { useState } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig } from "motion/react";

import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { makeQueryClient } from "@/lib/query/client";

export function Providers({ children }: { children: React.ReactNode }) {
  // `useState` et non une constante de module : garantit un client par montage
  // et évite tout partage de cache entre requêtes lors du rendu serveur.
  const [queryClient] = useState(makeQueryClient);

  return (
    <QueryClientProvider client={queryClient}>
      {/* reducedMotion="user" : Motion neutralise animations ET layout
          animations dès que l'OS demande un mouvement réduit. */}
      <MotionConfig reducedMotion="user">
        <TooltipProvider delayDuration={200}>
          {children}
          {/* Produit dark-only : on n'attend pas next-themes pour trancher. */}
          <Toaster theme="dark" position="bottom-right" />
        </TooltipProvider>
      </MotionConfig>
    </QueryClientProvider>
  );
}
