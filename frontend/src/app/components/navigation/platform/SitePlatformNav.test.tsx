import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { Provider } from 'react-redux';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { useAuth } from 'react-oidc-context';
import App from '../../../../App';
import { store } from '../../../Store';

jest.mock('react-oidc-context', () => ({
  useAuth: jest.fn(),
}));

const SITE_INTERNAL = 'site-internal-user';
const SITE_REGISTRAR = 'site-registrar';
const SITE_EXTERNAL = 'site-external-user';
const CATS_INTERNAL = 'cats-internal-user';

const ENV_KEYS = [
  'REACT_APP_PLATFORM_NAV',
  'REACT_APP_SITE_URL',
  'REACT_APP_CATS_URL',
  'REACT_APP_CATS_INTERNAL_USER_ROLE',
  'REACT_APP_SITE_INTERNAL_USER_ROLE',
  'REACT_APP_SITE_REGISTRAR_USER_ROLE',
  'REACT_APP_SITE_EXTERNAL_USER_ROLE',
] as const;
const savedEnv: Record<string, string | undefined> = {};

// CRA resets mocks before each test, so signIn sets the implementation.
const removeUser = jest.fn();

function signIn(roles: string[] | null) {
  removeUser.mockResolvedValue(undefined);
  (useAuth as jest.Mock).mockReturnValue({
    isAuthenticated: roles !== null,
    isLoading: false,
    events: { addAccessTokenExpiring: () => () => {} },
    user:
      roles === null
        ? null
        : {
            profile: {
              given_name: 'Jane',
              family_name: 'Doe',
              email: 'jane.doe@example.com',
              identity_provider: 'idir',
              role: roles,
            },
            id_token: 'id-token',
          },
    signinRedirect: jest.fn(),
    removeUser,
  });
}

function renderApp(path = '/search') {
  const router = createMemoryRouter(
    [{ element: <App />, children: [{ path: '*', element: <h2>Page</h2> }] }],
    { initialEntries: [path] },
  );
  return render(
    <Provider store={store}>
      <RouterProvider router={router} />
    </Provider>,
  );
}

const appsNav = () => screen.getByRole('navigation', { name: 'Applications' });
const link = (name: string) => within(appsNav()).getByRole('link', { name });
const linkLabels = () =>
  within(appsNav())
    .getAllByRole('link')
    .map((item) => item.textContent);

describe('platform navigation (SRS-1828)', () => {
  beforeEach(() => {
    ENV_KEYS.forEach((key) => {
      savedEnv[key] = process.env[key];
    });
    process.env.REACT_APP_PLATFORM_NAV = 'true';
    process.env.REACT_APP_SITE_URL = 'https://site.example/';
    process.env.REACT_APP_CATS_URL = 'https://cats.example/';
    process.env.REACT_APP_CATS_INTERNAL_USER_ROLE = CATS_INTERNAL;
    process.env.REACT_APP_SITE_INTERNAL_USER_ROLE = SITE_INTERNAL;
    process.env.REACT_APP_SITE_REGISTRAR_USER_ROLE = SITE_REGISTRAR;
    process.env.REACT_APP_SITE_EXTERNAL_USER_ROLE = SITE_EXTERNAL;
    signIn([SITE_INTERNAL, CATS_INTERNAL]);
  });

  afterEach(() => {
    ENV_KEYS.forEach((key) => {
      if (savedEnv[key] === undefined) delete process.env[key];
      else process.env[key] = savedEnv[key];
    });
  });

  it('replaces the SITE header and side bar for SITE staff', () => {
    renderApp();
    expect(
      screen.getByRole('link', { name: /Environmental Protection Platform/ }),
    ).toBeInTheDocument();
    expect(screen.queryByText('Site Remediation')).toBeNull();
    // Text Search is a side bar (and mobile menu) item.
    expect(screen.queryAllByText('Text Search')).toHaveLength(0);
    expect(screen.getByRole('heading', { name: 'Page' })).toBeInTheDocument();
  });

  it('links Site Registry to Search, adds Dashboard, and links CATS by full URL', () => {
    renderApp();
    expect(link('Site Registry')).toHaveAttribute(
      'href',
      'https://site.example/search',
    );
    expect(link('Dashboard')).toHaveAttribute('href', '/dashboard');
    expect(link('Applications')).toHaveAttribute(
      'href',
      'https://cats.example/applications',
    );
    expect(link('Manage')).toHaveAttribute(
      'href',
      'https://cats.example/people',
    );
    expect(linkLabels()).not.toContain('SR Approvals');
  });

  it('shows the program rail: SRS current, the other programs muted', () => {
    renderApp();
    const rail = screen.getByRole('navigation', { name: 'Programs' });
    const srs = within(rail).getByRole('link', {
      name: 'Site Remediation Services',
    });
    expect(srs).toHaveAttribute('href', 'https://site.example/search');
    expect(srs).toHaveAttribute('aria-current', 'true');
    expect(within(rail).getAllByRole('link')).toHaveLength(1);
    ['IPM', 'ORI', 'HAZ'].forEach((program) =>
      expect(
        within(rail).getByText(`${program} (not available yet)`),
      ).toBeInTheDocument(),
    );
  });

  it('shows SR Approvals to site registrars', () => {
    signIn([SITE_REGISTRAR]);
    renderApp('/review');
    expect(link('SR Approvals')).toHaveAttribute('href', '/review');
    expect(link('SR Approvals')).toHaveAttribute('aria-current', 'page');
  });

  it('leaves out CATS when the user is not CATS staff', () => {
    signIn([SITE_INTERNAL]);
    renderApp();
    expect(linkLabels()).not.toContain('Applications');
    expect(linkLabels()).not.toContain('Manage');
  });

  it('leaves out CATS when no CATS URL is configured', () => {
    delete process.env.REACT_APP_CATS_URL;
    renderApp();
    expect(linkLabels()).not.toContain('Applications');
    expect(linkLabels()).not.toContain('Manage');
  });

  it('keeps the SITE header when the flag is off', () => {
    process.env.REACT_APP_PLATFORM_NAV = 'false';
    renderApp();
    expect(screen.getByText('Site Remediation')).toBeInTheDocument();
    expect(screen.getAllByText('Text Search').length).toBeGreaterThan(0);
    expect(
      screen.queryByRole('navigation', { name: 'Applications' }),
    ).toBeNull();
  });

  it('keeps the SITE header for clients and the public', () => {
    signIn([SITE_EXTERNAL]);
    const { unmount } = renderApp();
    expect(screen.getByText('Site Remediation')).toBeInTheDocument();
    unmount();

    signIn(null);
    renderApp();
    expect(screen.getByText('Site Remediation')).toBeInTheDocument();
  });

  it('logs out through the account menu', async () => {
    renderApp();
    fireEvent.click(
      screen.getAllByRole('button', { name: 'Account: Jane Doe' })[0],
    );
    fireEvent.click(screen.getAllByRole('button', { name: 'Log out' })[0]);
    expect(removeUser).toHaveBeenCalledTimes(1);
  });

  it('finishes logging out when the local user cannot be removed', async () => {
    localStorage.setItem('siteFilterPills', '[]');
    removeUser.mockRejectedValue(new Error('storage unavailable'));
    renderApp();
    fireEvent.click(
      screen.getAllByRole('button', { name: 'Account: Jane Doe' })[0],
    );
    fireEvent.click(screen.getAllByRole('button', { name: 'Log out' })[0]);
    await waitFor(() =>
      expect(localStorage.getItem('siteFilterPills')).toBeNull(),
    );
  });
});
