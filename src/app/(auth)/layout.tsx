/**
 * Coquille non authentifiée : pas de Sidebar ni de Topbar, une surface centrée
 * et sobre. Le contraste avec l'espace applicatif fait le seuil.
 */
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-bg-base px-6 py-12">
      <div className="mb-10 flex items-center gap-2.5">
        <span
          aria-hidden
          className="size-1.5 rounded-full bg-brand shadow-[0_0_12px_var(--color-brand)]"
        />
        <span className="text-sm font-semibold tracking-tight text-text-primary">
          Noesis
        </span>
        <span className="text-sm font-light tracking-tight text-text-muted">
          Systems
        </span>
      </div>

      <div className="w-full max-w-sm">{children}</div>

      <p className="mt-10 text-xs text-text-muted">
        Portail client — accès réservé
      </p>
    </div>
  );
}
