import { ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';

// Opaque client-generated id (UUID v4 in practice): bounded length + charset
// so an arbitrary header value is never trusted blindly.
const GUEST_ID_PATTERN = /^[A-Za-z0-9_-]{8,64}$/;

function extractGuestId(request: Request): string | null {
  const header = request.headers['x-guest-id'];
  const candidate =
    (typeof header === 'string' && header) ||
    request.cookies?.['guestId'] ||
    null;
  return typeof candidate === 'string' && GUEST_ID_PATTERN.test(candidate)
    ? candidate
    : null;
}

/**
 * Auth-or-guest guard for learning endpoints. A valid JWT resolves to the
 * usual user principal; otherwise an `X-Guest-Id` header (or `guestId`
 * cookie, generated client-side and stored in localStorage) yields a
 * lightweight `{ guestId, isGuest: true }` principal. Requests carrying
 * neither are rejected — guest access is still an identity, not public.
 */
@Injectable()
export class OptionalJwtAuthGuard extends AuthGuard('jwt') {
  constructor(private reflector: Reflector) {
    super();
  }

  canActivate(context: ExecutionContext) {
    const isPublic = this.reflector.getAllAndOverride<boolean>('isPublic', [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    return super.canActivate(context);
  }

  handleRequest(err: any, user: any, _info: any, context: ExecutionContext) {
    if (user) {
      return user;
    }

    const guestId = extractGuestId(context.switchToHttp().getRequest<Request>());
    if (guestId) {
      return { guestId, isGuest: true };
    }

    throw err ?? new UnauthorizedException('Authentication required');
  }
}
