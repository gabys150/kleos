"use client";

import { usePathname } from "next/navigation";
import { motion } from "motion/react";

/**
 * Transition de page : un fondu court avec 4px de translation.
 *
 * Volontairement discret. Sur un produit institutionnel consulté chaque jour,
 * une transition ostentatoire devient vite fatigante — la fluidité premium se
 * remarque à l'absence de saccade, pas à l'effet.
 *
 * `MotionConfig reducedMotion="user"` (dans Providers) neutralise l'animation
 * si le système le demande.
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <motion.div
      key={pathname}
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
