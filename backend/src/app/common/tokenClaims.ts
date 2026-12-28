/** The claims Site reads from a token, as today's realm and BC Registries' name them. */
interface TokenClaims {
  sub?: string;
  email?: string;
  preferred_username?: string;
  username?: string;
  name?: string;
  given_name?: string;
  givenName?: string;
  firstname?: string;
  family_name?: string;
  lastname?: string;
  identity_provider?: string;
  loginSource?: string;
  site_roles?: unknown;
}

/** who_created, who_updated and who_deleted hold 30 characters. */
const AUDIT_NAME_LENGTH = 30;

/** site_profile_land_uses.who_created and site_registry.reg_userid hold only 16. */
const SHORT_AUDIT_NAME_LENGTH = 16;

function firstText(...values: unknown[]): string | undefined {
  return values.find(
    (value): value is string =>
      typeof value === 'string' && value.trim() !== '',
  );
}

/**
 * The services read a token's claims under the names today's realm gives them.
 * BC Registries' realm sends `loginSource`, `firstname` and `lastname` instead, so
 * those are filled in here and nothing else needs to know which realm signed the token.
 */
export function normalizeClaims(claims: TokenClaims): TokenClaims {
  const givenName = firstText(
    claims.given_name,
    claims.firstname,
    claims.givenName,
    // A BCeID sign-in can carry no names, and who_created is required.
    claims.name,
    claims.preferred_username,
    claims.username,
    claims.sub,
  )?.slice(0, AUDIT_NAME_LENGTH);
  const familyName = firstText(claims.family_name, claims.lastname) ?? '';

  return {
    ...claims,
    identity_provider: firstText(
      claims.loginSource,
      claims.identity_provider,
    )?.toLowerCase(),
    given_name: givenName,
    family_name: familyName,
    givenName: firstText(claims.givenName, givenName)?.slice(
      0,
      AUDIT_NAME_LENGTH,
    ),
    name: firstText(
      claims.name,
      `${givenName ?? ''} ${familyName}`.trim(),
    )?.slice(0, AUDIT_NAME_LENGTH),
  };
}

/** The name for a column that holds SHORT_AUDIT_NAME_LENGTH characters. */
export function shortAuditName(claims?: TokenClaims): string {
  return (claims?.givenName ?? '').slice(0, SHORT_AUDIT_NAME_LENGTH);
}

/**
 * The roles in `site_roles`, or undefined for a token of today's realm. `loginSource` alone
 * also marks a token as BC Registries': Keycloak leaves `site_roles` out when a user has no
 * role to put in it.
 */
export function siteRolesOf(claims?: TokenClaims): string[] | undefined {
  const { site_roles, loginSource } = claims ?? {};
  return site_roles === undefined && !loginSource
    ? undefined
    : [].concat(site_roles ?? []);
}
