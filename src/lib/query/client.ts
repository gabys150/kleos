import { QueryClient } from "@tanstack/react-query";

/**
 * Fabrique du QueryClient.
 *
 * Un client est créé PAR RENDU côté serveur (jamais de singleton partagé, qui
 * ferait fuiter le cache d'un client Noesis vers un autre) et une seule fois
 * côté navigateur.
 */
export function makeQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Les publications changent au rythme de notre production éditoriale,
        // pas à la seconde : on évite les refetch nerveux.
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        retry: 1,
      },
    },
  });
}
