import { getClientSettings } from '../auth/UserManagerSetting';
import {
  canAddToCartOrFolio,
  getLoggedInUserType,
  getUser,
  hasSiteRole,
  isUserOfType,
  UserRoleType,
} from './utility';

const base64Url = (value: object) =>
  Buffer.from(JSON.stringify(value)).toString('base64url');

const signIn = (profile: object, accessTokenClaims: object = {}) => {
  const { authority, client_id } = getClientSettings();
  localStorage.setItem(
    `oidc.user:${authority}:${client_id}`,
    JSON.stringify({
      access_token: `header.${base64Url(accessTokenClaims)}.signature`,
      token_type: 'Bearer',
      profile: { sub: 'user-1', ...profile },
    }),
  );
};

describe('the signed-in user', () => {
  const registrarSetting = process.env.REACT_APP_SITE_REGISTRAR_USER_ROLE;

  beforeEach(() => {
    localStorage.clear();
    delete process.env.REACT_APP_SITE_REGISTRAR_USER_ROLE;
  });

  afterAll(() => {
    localStorage.clear();
    if (registrarSetting !== undefined) {
      process.env.REACT_APP_SITE_REGISTRAR_USER_ROLE = registrarSetting;
    }
  });

  it('is public when nobody is signed in', () => {
    expect(getUser()).toBeNull();
    expect(getLoggedInUserType()).toBe(UserRoleType.PUBLIC);
    expect(hasSiteRole()).toBe(false);
  });

  describe("with a token of BC Registries' realm", () => {
    it.each([
      ['a list', ['site-internal-user'], UserRoleType.INTERNAL],
      ['one role', 'site-external-user', UserRoleType.CLIENT],
      ['a registrar', ['site-registrar'], UserRoleType.SR],
      ['an empty list', [], UserRoleType.PUBLIC],
      ['null', null, UserRoleType.PUBLIC],
      ['a name the API refuses', ['realm:site-registrar'], UserRoleType.PUBLIC],
      [
        'text the API reads as one role',
        '[site-registrar]',
        UserRoleType.PUBLIC,
      ],
    ])('reads site_roles sent as %s', (_shape, site_roles, expected) => {
      signIn({}, { site_roles });

      expect(getLoggedInUserType()).toBe(expected);
      expect(hasSiteRole()).toBe(expected !== UserRoleType.PUBLIC);
    });

    it.each([
      [{ site_roles: ['site-external-user'] }, UserRoleType.CLIENT],
      [{ site_roles: null }, UserRoleType.PUBLIC],
      [{ loginSource: 'BCEID' }, UserRoleType.PUBLIC],
    ])('ignores role, as the API does, beside %j', (claims, expected) => {
      signIn({ role: ['site-internal-user'] }, claims);

      expect(getLoggedInUserType()).toBe(expected);
    });

    it.each([
      ['the profile', [{ firstname: 'José', lastname: 'Núñez' }]],
      ['the access token', [{}, { firstname: 'José', lastname: 'Núñez' }]],
    ])('takes names from %s', (_place, [profile, claims]) => {
      signIn(profile, claims);

      expect(getUser()?.profile).toMatchObject({
        given_name: 'José',
        family_name: 'Núñez',
      });
    });

    it.each([
      [{ firstname: ' ', preferred_username: 'bceid/ada' }, 'bceid/ada'],
      [{ username: 'BCEID/ADA' }, 'BCEID/ADA'],
      [{}, 'user-1'],
    ])('knows a user without a name by %j', (claims, expected) => {
      signIn({}, claims);

      expect(getUser()?.profile).toMatchObject({
        given_name: expected,
        // Recently viewed sites are kept under this one.
        preferred_username: expected,
      });
    });
  });

  describe("with a token of today's realm", () => {
    it.each([
      ['a list', ['site-external-user'], UserRoleType.CLIENT],
      [
        'a list written as text',
        '[offline_access, site-internal-user]',
        UserRoleType.INTERNAL,
      ],
      ['one role', 'site-site-registrar', UserRoleType.SR],
    ])('reads role sent as %s', (_shape, role, expected) => {
      signIn({ role });

      expect(getLoggedInUserType()).toBe(expected);
    });

    it('keeps the names it has', () => {
      signIn({ given_name: 'Ada', family_name: 'Lovelace', firstname: 'X' });

      expect(getUser()?.profile).toMatchObject({
        given_name: 'Ada',
        family_name: 'Lovelace',
      });
    });
  });

  it('sees the public pages, not a crash, when it has no roles', () => {
    signIn({ given_name: 'Ada' });

    expect(getLoggedInUserType()).toBe(UserRoleType.PUBLIC);
  });

  it.each([
    [[], false],
    [['site-external-user'], true],
    [['site-registrar'], false],
    [['site-internal-user'], false],
    [['site-internal-user', 'site-external-user'], false],
  ])('with the roles %j is offered carts and folios: %s', (role, offered) => {
    expect(canAddToCartOrFolio()).toBe(true);

    signIn({ role });
    expect(canAddToCartOrFolio()).toBe(offered);
  });

  it('survives an access token that is not a JWT', () => {
    signIn({ role: ['site-internal-user'] });
    const key = localStorage.key(0) as string;
    const stored = JSON.parse(localStorage.getItem(key) as string);
    localStorage.setItem(
      key,
      JSON.stringify({ ...stored, access_token: 'opaque' }),
    );

    expect(getLoggedInUserType()).toBe(UserRoleType.INTERNAL);
  });

  it('is a registrar only by the configured name, when there is one', () => {
    process.env.REACT_APP_SITE_REGISTRAR_USER_ROLE = 'registrar-of-sites';

    signIn({ role: ['site-registrar', 'site-site-registrar'] });
    expect(isUserOfType(UserRoleType.SR)).toBe(false);

    signIn({ role: ['registrar-of-sites'] });
    expect(isUserOfType(UserRoleType.SR)).toBe(true);
  });
});
