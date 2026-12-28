// src/middleware/jwt.middleware.ts
import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { JwtService } from '@nestjs/jwt';
import { UserService } from '../services/user/user.service';
import { ConfigService } from '@nestjs/config';
import { normalizeClaims } from '../common/tokenClaims';

@Injectable()
export class UserJWTTokenDecoderMiddleware implements NestMiddleware {
  constructor(
    private readonly jwtService: JwtService,
    private readonly userService: UserService,
    private readonly configService: ConfigService,
  ) {}

  async use(req: Request, res: Response, next: NextFunction) {
    if (req.originalUrl.startsWith('/csv/generate') && req.method === 'GET') {
      return next(); // skip middleware for this route
    }

    const token = req.headers['authorization']?.split(' ')[1];
    if (token && token !== 'undefined' && token.trim() !== '') {
      try {
        const { email, sub, identity_provider, given_name, family_name } =
          normalizeClaims(this.jwtService.decode(token));

        // A lookup without an email matches any user, and a row needs both.
        if (email && sub) {
          await this.userService.createUserIfNotFound(
            email,
            sub,
            identity_provider,
            given_name,
            family_name,
          );
        }
      } catch (error) {
        console.error('User JWTTokenDecoderMiddleware error:', error);
      }
    }

    next();
  }
}
