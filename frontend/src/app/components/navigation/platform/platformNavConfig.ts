import {
  resolvePlatformNav,
  type NavItem,
  type ResolvedPlatformNav,
} from '@bcgov/srs-platform-nav';
import {
  getSiteExternalUserRole,
  getSiteInternalUserRole,
  getSiteRegistrarRole,
} from '../../../helpers/utility';

/**
 * Reads a setting from the build-time env (local development), falling back to
 * `window._env_` (OpenShift `config.js`), as elsewhere in SITE.
 */
const readEnv = (key: string): string | undefined => {
  const value = process.env[key] || (window as any)._env_?.[key];
  return typeof value === 'string' ? value.trim() : undefined;
};

/**
 * SRS-1828 feature flag: `REACT_APP_PLATFORM_NAV=true` replaces the SITE header and side
 * bar with the shared platform navigation for SITE staff. Off unless set.
 */
export const isPlatformNavEnabled = (): boolean =>
  readEnv('REACT_APP_PLATFORM_NAV')?.toLowerCase() === 'true';

/** Drops trailing slashes, so paths can be appended. A loop, not a regex: no backtracking. */
const withoutTrailingSlash = (url: string) => {
  let end = url.length;
  while (end > 0 && url[end - 1] === '/') end -= 1;
  return url.slice(0, end);
};

const DASHBOARD_LINK: NavItem = {
  id: 'dashboard',
  label: 'Dashboard',
  href: '/dashboard',
  app: 'site',
};

/**
 * Adds the SITE page the package has no link for: Dashboard, first among the SITE links.
 * Map Search is reached from the Dashboard until the Search page gets its Text | Map toggle.
 */
const withSiteLinks = (sections: NavItem[]): NavItem[] => [
  DASHBOARD_LINK,
  ...sections.filter((item) => item.app === 'site'),
  ...sections.filter((item) => item.app !== 'site'),
];

export interface SitePlatformNavInput {
  /** The token's `profile.role` claim. */
  tokenRoles: unknown;
  /** The token's `profile.identity_provider`. */
  identityProvider?: string;
}

/**
 * Works out the platform navigation for the signed-in user: which SRS apps they can open,
 * and each app's links (Site Registry Dashboard and, for site registrars, SR Approvals;
 * CATS Manage for CATS staff). The header filters the links by `requiredRoles`.
 */
export const resolveSitePlatformNav = ({
  tokenRoles,
  identityProvider,
}: SitePlatformNavInput): ResolvedPlatformNav => {
  const site = withoutTrailingSlash(
    readEnv('REACT_APP_SITE_URL') || window.location.origin,
  );
  const catsBase = readEnv('REACT_APP_CATS_URL');
  const cats = catsBase ? withoutTrailingSlash(catsBase) : undefined;

  const nav = resolvePlatformNav({
    currentApp: 'site',
    tokenRoles,
    identityProvider,
    urls: {
      // The Site Registry tab opens the Search page, the SITE home for staff (ADR 0004).
      site: `${site}/search`,
      // CATS `/` is the People search, so link to the applications list itself.
      cats: cats ? `${cats}/applications` : '#',
    },
    appBaseUrls: cats ? { cats } : undefined,
    roleConfig: {
      // The same role names as the rest of SITE, so both agree on who is staff.
      siteInternal: getSiteInternalUserRole(),
      siteSr: getSiteRegistrarRole(),
      siteClient: getSiteExternalUserRole(),
      catsInternal: readEnv('REACT_APP_CATS_INTERNAL_USER_ROLE'),
    },
    // Without a CATS URL there is nowhere to link to.
    hidden: cats ? undefined : ['cats', 'manage'],
  });

  return { ...nav, sections: withSiteLinks(nav.sections) };
};
