import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getConnectedAccounts,
  unlinkOAuthAccount,
} from "@/lib/api/auth/oauth.api";
import type { OAuthAccount } from "@starter/types";
import type { OAuthProviderType } from "@/app/dashboard/security/_components/oauth-provider-card";

/**
 * Query Key Factory for Connected OAuth Accounts
 * Provides centralized, type-safe cache keys.
 */
export const oauthKeys = {
  all: ["oauth-accounts"] as const,
};

/**
 * Hook to fetch connected OAuth accounts with automatic caching.
 */
export function useConnectedAccountsQuery() {
  return useQuery<OAuthAccount[], Error>({
    queryKey: oauthKeys.all,
    queryFn: async () => {
      const res = await getConnectedAccounts();
      return res.data?.accounts ?? [];
    },
  });
}

/**
 * Mutation hook to disconnect a linked OAuth provider.
 * Automatically invalidates the "oauth-accounts" query cache on success.
 */
export function useUnlinkOAuthMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (provider: OAuthProviderType) => {
      return await unlinkOAuthAccount(provider);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: oauthKeys.all });
    },
  });
}

