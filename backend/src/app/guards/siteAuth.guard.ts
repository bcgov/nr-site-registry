import {
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthGuard } from 'nest-keycloak-connect';
import { normalizeClaims } from '../common/tokenClaims';
import { requestOf } from './requestOf';

/**
 * Verifies the token as the library does, then gives every `@AuthenticatedUser()` the
 * same claim names whichever realm signed it.
 */
@Injectable()
export class SiteAuthGuard extends AuthGuard {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const allowed = await super.canActivate(context);
    const request = requestOf(context);

    if (request?.user) {
      // Carts, folios and purchases are found by `sub`, and TypeORM ignores a condition
      // whose value is undefined: without one, a user would be given everybody's.
      if (!request.user.sub) {
        throw new UnauthorizedException('The access token has no sub claim');
      }
      request.user = normalizeClaims(request.user);
    }
    return allowed;
  }
}
