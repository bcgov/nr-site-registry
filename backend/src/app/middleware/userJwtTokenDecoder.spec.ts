import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Request, Response } from 'express';
import { UserService } from '../services/user/user.service';
import { UserJWTTokenDecoderMiddleware } from './userJwtTokenDecoder';

describe('UserJWTTokenDecoderMiddleware', () => {
  const jwtService = new JwtService({ secret: 'test' });
  const createUserIfNotFound = jest.fn();
  const next = jest.fn();

  const call = (claims: Record<string, unknown>) =>
    new UserJWTTokenDecoderMiddleware(
      jwtService,
      { createUserIfNotFound } as Partial<UserService> as UserService,
      new ConfigService(),
    ).use(
      {
        originalUrl: '/graphql',
        method: 'POST',
        headers: { authorization: `Bearer ${jwtService.sign(claims)}` },
      } as Request,
      {} as Response,
      next,
    );

  beforeEach(() => jest.clearAllMocks());

  it.each([
    [
      "today's realm",
      { identity_provider: 'idir', given_name: 'Ada', family_name: 'Lovelace' },
    ],
    [
      "BC Registries' realm",
      { loginSource: 'IDIR', firstname: 'Ada', lastname: 'Lovelace' },
    ],
  ])('records a user of %s under the same names', async (_realm, claims) => {
    await call({ sub: 'user-1', email: 'ada@example.com', ...claims });

    // The staff list looks for `idir` exactly.
    expect(createUserIfNotFound).toHaveBeenCalledWith(
      'ada@example.com',
      'user-1',
      'idir',
      'Ada',
      'Lovelace',
    );
    expect(next).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['email', { sub: 'user-1' }],
    ['sub', { email: 'ada@example.com' }],
  ])('records nobody when the token has no %s', async (_claim, claims) => {
    await call(claims);

    expect(createUserIfNotFound).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalledTimes(1);
  });
});
