import { createSign, generateKeyPairSync } from 'crypto';
import { createServer, Server } from 'http';
import { AddressInfo } from 'net';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { INestApplication } from '@nestjs/common';
import { GraphQLModule, Query, Resolver } from '@nestjs/graphql';
import { Test } from '@nestjs/testing';
import {
  AuthenticatedUser,
  KeycloakConnectModule,
  RoleMatchingMode,
  Roles,
  Unprotected,
} from 'nest-keycloak-connect';
import * as request from 'supertest';
import { CustomRoles, keycloakRoleAliases } from '../common/role';
import { siteGuards } from './siteGuards';

const CLIENT_ID = 'site-service';
const { External, Internal, SiteRegistrar, ServiceCaller } = CustomRoles;

@Resolver()
class ProbeResolver {
  @Query(() => String)
  signedIn(@AuthenticatedUser() user) {
    const { sub, identity_provider, givenName, family_name, name } = user;
    return JSON.stringify({
      sub,
      identity_provider,
      givenName,
      family_name,
      name,
    });
  }

  @Unprotected(false)
  @Query(() => String)
  open(@AuthenticatedUser() user) {
    return user?.identity_provider ?? 'nobody';
  }

  @Roles({ roles: [Internal, SiteRegistrar], mode: RoleMatchingMode.ANY })
  @Query(() => String)
  staff() {
    return 'allowed';
  }

  @Roles({ roles: [Internal, SiteRegistrar], mode: RoleMatchingMode.ALL })
  @Query(() => String)
  both() {
    return 'allowed';
  }

  @Roles({ roles: keycloakRoleAliases(ServiceCaller) })
  @Query(() => String)
  service() {
    return 'allowed';
  }
}

/** Answers as Keycloak does when a token is verified: its signing key, and whether it is active. */
class KeycloakStandIn {
  private readonly keys = generateKeyPairSync('rsa', { modulusLength: 2048 });
  private readonly server: Server = createServer((req, res) => {
    res.setHeader('content-type', 'application/json');
    res.end(
      JSON.stringify(
        req.url.endsWith('/certs')
          ? {
              keys: [
                {
                  ...this.keys.publicKey.export({ format: 'jwk' }),
                  kid: 'key-1',
                  alg: 'RS256',
                  use: 'sig',
                },
              ],
            }
          : { active: this.active },
      ),
    );
  });
  active = true;

  async start() {
    await new Promise<void>((resolve) => this.server.listen(0, resolve));
  }

  get url() {
    return `http://localhost:${(this.server.address() as AddressInfo).port}/auth`;
  }

  sign(claims: Record<string, unknown>) {
    const encode = (part: object) =>
      Buffer.from(JSON.stringify(part)).toString('base64url');
    const now = Math.floor(Date.now() / 1000);
    const body = [
      encode({ alg: 'RS256', kid: 'key-1' }),
      encode({
        typ: 'Bearer',
        iss: `${this.url}/realms/test`,
        iat: now,
        exp: now + 300,
        ...claims,
      }),
    ].join('.');
    const signature = createSign('RSA-SHA256')
      .update(body)
      .sign(this.keys.privateKey, 'base64url');
    return `${body}.${signature}`;
  }

  stop() {
    this.server.close();
  }
}

describe("the application's guards", () => {
  const keycloak = new KeycloakStandIn();
  let app: INestApplication;

  const ask = async (query: string, claims?: Record<string, unknown>) => {
    const call = request(app.getHttpServer()).post('/graphql').send({ query });
    if (claims) {
      call.set('authorization', `Bearer ${keycloak.sign(claims)}`);
    }
    const { data, errors } = (await call).body;
    return errors ? errors[0].message : data;
  };

  const today = (...roles: string[]) => ({
    sub: 'user-1',
    identity_provider: 'idir',
    given_name: 'Ada',
    family_name: 'Lovelace',
    givenName: 'Ada',
    name: 'Ada Lovelace',
    resource_access: { [CLIENT_ID]: { roles } },
  });
  const bcRegistries = (site_roles: unknown) => ({
    sub: 'user-1',
    loginSource: 'IDIR',
    firstname: 'Ada',
    lastname: 'Lovelace',
    name: 'Ada Lovelace',
    site_roles,
  });

  beforeAll(async () => {
    await keycloak.start();
    const module = await Test.createTestingModule({
      imports: [
        KeycloakConnectModule.register({
          authServerUrl: keycloak.url,
          realm: 'test',
          clientId: CLIENT_ID,
          secret: 'secret',
          logLevels: [],
        }),
        GraphQLModule.forRoot<ApolloDriverConfig>({
          driver: ApolloDriver,
          autoSchemaFile: true,
        }),
      ],
      providers: [ProbeResolver, ...siteGuards],
    }).compile();
    app = await module.createNestApplication({ logger: false }).init();
  });

  afterEach(() => {
    keycloak.active = true;
  });

  afterAll(async () => {
    await app?.close();
    keycloak.stop();
  });

  it.each([
    ["today's", today(Internal), 'allowed'],
    ["today's", today(External), 'Forbidden resource'],
    ["today's", today(), 'Forbidden resource'],
    ["BC Registries'", bcRegistries([Internal]), 'allowed'],
    ["BC Registries'", bcRegistries(SiteRegistrar), 'allowed'],
    ["BC Registries'", bcRegistries([External]), 'Forbidden resource'],
    [
      "BC Registries'",
      bcRegistries([`realm:${Internal}`]),
      'Forbidden resource',
    ],
    ["BC Registries'", bcRegistries([]), 'Forbidden resource'],
    ["BC Registries'", bcRegistries(null), 'Forbidden resource'],
  ])('decides on the roles of %s token: %j', async (_realm, claims, answer) => {
    const reply = await ask('{ staff }', claims);

    expect(reply.staff ?? reply).toBe(answer);
  });

  it.each([
    ['other site_roles', { site_roles: [External] }],
    ['no site_roles', { loginSource: 'IDIR' }],
  ])(
    'ignores roles found elsewhere in a BC Registries token with %s',
    async (_roles, claims) => {
      expect(await ask('{ staff }', { ...today(Internal), ...claims })).toBe(
        'Forbidden resource',
      );
    },
  );

  it('asks for every role where an endpoint needs all of them', async () => {
    const both = bcRegistries([Internal, SiteRegistrar]);

    expect(await ask('{ both }', both)).toEqual({ both: 'allowed' });
    expect(await ask('{ both }', bcRegistries([Internal]))).toBe(
      'Forbidden resource',
    );
  });

  it('lets a service in by a realm role or by site_roles', async () => {
    const allowed = { service: 'allowed' };

    expect(
      await ask('{ service }', {
        sub: 'service',
        realm_access: { roles: [ServiceCaller] },
      }),
    ).toEqual(allowed);
    expect(await ask('{ service }', bcRegistries([ServiceCaller]))).toEqual(
      allowed,
    );
    expect(await ask('{ service }', bcRegistries([Internal]))).toBe(
      'Forbidden resource',
    );
  });

  it('shows every field of a request the same user, whichever realm signed the token', async () => {
    const user = JSON.stringify({
      sub: 'user-1',
      identity_provider: 'idir',
      givenName: 'Ada',
      family_name: 'Lovelace',
      name: 'Ada Lovelace',
    });
    const query = '{ first: signedIn second: signedIn open }';
    const expected = { first: user, second: user, open: 'idir' };

    expect(await ask(query, today())).toEqual(expected);
    expect(await ask(query, bcRegistries([]))).toEqual(expected);
  });

  it('needs a token except where an endpoint is open', async () => {
    expect(await ask('{ signedIn }')).toBe('Unauthorized');
    expect(await ask('{ open }')).toEqual({ open: 'nobody' });
  });

  it('refuses a token Keycloak has ended', async () => {
    keycloak.active = false;

    expect(await ask('{ staff }', bcRegistries([Internal]))).toBe(
      'Unauthorized',
    );
  });

  it('refuses a token without a sub, which would match every cart and folio', async () => {
    const claims = { ...bcRegistries([Internal]), sub: undefined };

    expect(await ask('{ staff }', claims)).toBe(
      'The access token has no sub claim',
    );
  });
});
