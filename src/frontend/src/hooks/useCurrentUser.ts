import { useInternetIdentity } from './useInternetIdentity';
import { useGetCallerUserProfile } from './useQueries';

export function useCurrentUser() {
  const { identity, loginStatus } = useInternetIdentity();
  const { data: userProfile, isLoading: profileLoading } = useGetCallerUserProfile();

  const isAuthenticated = !!identity;
  const principal = identity?.getPrincipal().toString() || null;
  const displayName = userProfile?.name || null;
  const isLoading = loginStatus === 'initializing' || profileLoading;

  return {
    isAuthenticated,
    principal,
    displayName,
    isLoading,
    userProfile,
  };
}
