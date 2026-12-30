import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from 'react-oidc-context';
import {
  PlatformLayout,
  UserMenu,
  type RenderLink,
  type ResolvedPlatformNav,
} from '@bcgov/srs-platform-nav';
import '@bcgov/design-tokens/css/variables.css';
import '@bcgov/srs-platform-nav/style.css';
import logo from '../../../images/logos/logo-banner.png';

/** SITE links go through React Router; it renders a real `<a href>`. */
const renderLink: RenderLink = (item, { href: _href, ...props }) => (
  <Link to={item.href} {...props} />
);

const logoutRedirectUri = (): string | undefined =>
  (window as any)._env_?.REACT_APP_AUTH_LOGOUT_REDIRECT_URI ||
  process.env.REACT_APP_AUTH_LOGOUT_REDIRECT_URI;

interface SitePlatformLayoutProps {
  nav: ResolvedPlatformNav;
  children: ReactNode;
}

/**
 * SITE page frame with the shared platform navigation (SRS-1828): top bar, the SRS apps with
 * their links, the account menu, the program rail, and the page in `<main>`. Replaces the SITE
 * header and side bar for staff while `REACT_APP_PLATFORM_NAV` is on.
 */
const SitePlatformLayout = ({ nav, children }: SitePlatformLayoutProps) => {
  const auth = useAuth();
  const location = useLocation();
  const profile = auth.user?.profile;
  const name = [profile?.given_name, profile?.family_name]
    .filter(Boolean)
    .join(' ');

  // The same logout as the SITE account menu (UserAccount). It finishes even if the local
  // user cannot be removed: the redirect still ends the Keycloak session.
  const finishSignOut = () => {
    localStorage.removeItem('siteFilterPills');
    const redirect = logoutRedirectUri();
    if (redirect) window.location.href = redirect;
  };
  const signOut = () => {
    auth.removeUser().then(finishSignOut, finishSignOut);
  };

  return (
    <PlatformLayout
      currentApp={nav.currentApp}
      apps={nav.apps}
      sections={nav.sections}
      userRoles={nav.userRoles}
      programs={nav.programs}
      currentProgram={nav.currentProgram}
      activePath={location.pathname}
      renderLink={renderLink}
      logoSrc={logo}
      account={
        <UserMenu
          user={
            auth.user
              ? {
                  name: name || profile?.preferred_username || '',
                  email: profile?.email,
                }
              : null
          }
          onLogin={() =>
            auth.signinRedirect({ extraQueryParams: { kc_idp_hint: 'idir' } })
          }
          onLogout={signOut}
        />
      }
    >
      {children}
    </PlatformLayout>
  );
};

export default SitePlatformLayout;
