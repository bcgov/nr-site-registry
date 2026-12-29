import { ExecutionContext, Inject, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import {
  META_ROLES,
  RoleDecoratorOptionsInterface,
  RoleGuard,
  RoleMatchingMode,
} from 'nest-keycloak-connect';
import { keycloakRoleAliases } from '../common/role';
import { siteRolesOf } from '../common/tokenClaims';
import { requestOf } from './requestOf';

/**
 * Enforces `@Roles` for both realms. BC Registries' realm sends roles in `site_roles`,
 * which the library cannot read; a token of today's realm is left to the library.
 */
@Injectable()
export class SiteRoleGuard extends RoleGuard {
  // The library keeps its own reflector private.
  @Inject(Reflector) private readonly metadata: Reflector;

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const held = siteRolesOf(requestOf(context)?.user);
    if (!held) {
      return super.canActivate(context);
    }

    const required =
      this.metadata.getAllAndOverride<RoleDecoratorOptionsInterface>(
        META_ROLES,
        [context.getClass(), context.getHandler()],
      );
    if (!required?.roles?.length) {
      return true;
    }

    // The first alias is the plain name, and `site_roles` gives a role no other.
    const holds = (role: string) => held.includes(keycloakRoleAliases(role)[0]);
    return required.mode === RoleMatchingMode.ALL
      ? required.roles.every(holds)
      : required.roles.some(holds);
  }
}
