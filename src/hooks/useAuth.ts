import { trpc } from "@/providers/trpc-client";
import { useCallback, useMemo } from "react";

export type UnifiedUser = {
  id: number;
  name: string | null;
  email?: string | null;
  avatar?: string | null;
  role: string;
  authType?: "oauth" | "local";
};

export function useAuth() {
  const utils = trpc.useUtils();

  const {
    data: oauthUser,
    isLoading: oauthLoading,
  } = trpc.auth.me.useQuery(undefined, {
    staleTime: 1000 * 60 * 5,
    retry: false,
  });

  const {
    data: localUser,
    isLoading: localLoading,
  } = trpc.localAuth.me.useQuery(undefined, {
    staleTime: 1000 * 60 * 5,
    retry: false,
  });

  const logoutMutation = trpc.auth.logout.useMutation({
    onSettled: async () => {
      await utils.invalidate();
      window.location.assign("/");
    },
  });

  const user: UnifiedUser | null = useMemo(() => {
    if (oauthUser) {
      return { ...oauthUser, authType: "oauth" as const };
    }
    if (localUser) {
      return { ...localUser, authType: "local" as const };
    }
    return null;
  }, [oauthUser, localUser]);

  const isLoading = oauthLoading || localLoading;
  const isAuthenticated = !!user;
  const isAdmin = user?.role === "admin";

  const logout = useCallback(() => {
    localStorage.removeItem("local_auth_token");
    logoutMutation.mutate();
  }, [logoutMutation]);

  return useMemo(
    () => ({
      user,
      isAuthenticated,
      isAdmin,
      isLoading,
      logout,
    }),
    [user, isAuthenticated, isAdmin, isLoading, logout],
  );
}
