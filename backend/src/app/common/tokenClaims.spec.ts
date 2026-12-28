import { normalizeClaims, siteRolesOf } from './tokenClaims';

describe('normalizeClaims', () => {
  const bcRegistries = {
    sub: 'user-1',
    loginSource: 'IDIR',
    firstname: 'Ada',
    lastname: 'Lovelace',
    name: 'Ada Lovelace',
    email: 'ada@example.com',
  };

  it("gives a BC Registries token the names today's realm uses", () => {
    expect(normalizeClaims(bcRegistries)).toEqual({
      ...bcRegistries,
      identity_provider: 'idir',
      given_name: 'Ada',
      family_name: 'Lovelace',
      givenName: 'Ada',
    });
  });

  it("leaves a token of today's realm as it is", () => {
    const today = {
      sub: 'user-1',
      identity_provider: 'idir',
      given_name: 'Ada',
      family_name: 'Lovelace',
      givenName: 'Ada B.',
      name: 'Ada Lovelace',
      email: 'ada@example.com',
    };

    expect(normalizeClaims(today)).toEqual(today);
  });

  it('changes nothing the second time', () => {
    const once = normalizeClaims(bcRegistries);

    expect(normalizeClaims(once)).toEqual(once);
  });

  it('believes loginSource over identity_provider', () => {
    expect(
      normalizeClaims({ loginSource: 'BCSC', identity_provider: 'idir' })
        .identity_provider,
    ).toBe('bcsc');
  });

  it.each([
    [{ name: 'Ada Lovelace', username: 'ada' }, 'Ada Lovelace'],
    [{ firstname: ' ', preferred_username: 'bceid/ada' }, 'bceid/ada'],
    [{ username: 'BCEID/ADA' }, 'BCEID/ADA'],
  ])('names a BCeID user without a first name from %j', (claims, expected) => {
    const { givenName, given_name, family_name, name } =
      normalizeClaims(claims);

    expect({ givenName, given_name, family_name, name }).toEqual({
      givenName: expected,
      given_name: expected,
      family_name: '',
      name: expected,
    });
  });

  it('names a user with neither name nor username by their sub', () => {
    const sub = '0a1b2c3d-1111-2222-3333-444455556666';
    const { givenName, name } = normalizeClaims({ sub });

    expect([givenName, name]).toEqual(Array(2).fill(sub.slice(0, 30)));
  });

  it('keeps names within the 30 characters of the audit columns', () => {
    const { given_name, givenName, name } = normalizeClaims({
      firstname: 'A'.repeat(31),
      lastname: 'B',
    });

    expect([given_name, givenName, name]).toEqual(
      Array(3).fill('A'.repeat(30)),
    );
  });
});

describe('siteRolesOf', () => {
  it.each([
    ['a list', ['site-internal-user'], ['site-internal-user']],
    ['one role', 'site-internal-user', ['site-internal-user']],
    ['an empty list', [], []],
    ['nothing', null, []],
  ])('reads %s', (_shape, site_roles, expected) => {
    expect(siteRolesOf({ site_roles })).toEqual(expected);
  });

  it('gives no roles to a BC Registries user whose token leaves the claim out', () => {
    expect(siteRolesOf({ loginSource: 'BCEID' })).toEqual([]);
  });

  it("is undefined for a token of today's realm, and without a token", () => {
    expect(siteRolesOf({ identity_provider: 'idir' })).toBeUndefined();
    expect(siteRolesOf(undefined)).toBeUndefined();
  });
});
