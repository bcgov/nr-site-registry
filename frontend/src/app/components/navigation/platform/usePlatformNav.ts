import { useMemo } from 'react';
import { useAuth } from 'react-oidc-context';
import type { ResolvedPlatformNav } from '@bcgov/srs-platform-nav';
import {
  isPlatformNavEnabled,
  resolveSitePlatformNav,
} from './platformNavConfig';

/**
 * The platform navigation for the signed-in user, or `null` when SITE should keep its own
 * header and side bar: the flag is off, or the user is not SITE staff (clients and the
 * public keep today's header; `showPlatformNav`).
 */
export const usePlatformNav = (): ResolvedPlatformNav | null => {
  const auth = useAuth();
  const profile = auth.user?.profile;
  const tokenRoles = profile?.role;
  const identityProvider = profile?.identity_provider as string | undefined;

  return useMemo(() => {
    if (!isPlatformNavEnabled()) return null;
    const nav = resolveSitePlatformNav({ tokenRoles, identityProvider });
    return nav.showPlatformNav ? nav : null;
  }, [tokenRoles, identityProvider]);
};
