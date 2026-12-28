import { Provider } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ResourceGuard } from 'nest-keycloak-connect';
import { SiteAuthGuard } from './siteAuth.guard';
import { SiteRoleGuard } from './siteRole.guard';

/** Run in this order on every route and GraphQL field; the role guard needs the verified user. */
export const siteGuards: Provider[] = [
  { provide: APP_GUARD, useClass: SiteAuthGuard },
  { provide: APP_GUARD, useClass: ResourceGuard },
  { provide: APP_GUARD, useClass: SiteRoleGuard },
];
