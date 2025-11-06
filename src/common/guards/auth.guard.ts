import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JsonWebTokenError, JwtService, TokenExpiredError } from '@nestjs/jwt';
import type { Request } from 'express';

interface JwtPayload {
  id: string;
  name: string;
}

type AuthenticatedRequest = Request & {
  headers: Request['headers'] & { authorization?: string };
  user?: {
    userId: string;
    userName: string;
  };
};

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const authorization = request.headers?.authorization;

    if (!authorization || !authorization.startsWith('Bearer')) {
      throw new UnauthorizedException('Token not found');
    }

    const [, token] = authorization.split(' ');
    try {
      const userVerified = await this.jwtService.verifyAsync<JwtPayload>(token);

      request.user = {
        userId: userVerified.id,
        userName: userVerified.name,
      };

      return true;
    } catch (error) {
      if (error instanceof TokenExpiredError) {
        throw new UnauthorizedException('Token has expired');
      }

      if (error instanceof JsonWebTokenError) {
        throw new UnauthorizedException('Invalid token');
      }

      // Generic error
      throw new UnauthorizedException('Authentication failed');
    }
  }
}
