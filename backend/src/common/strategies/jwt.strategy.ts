import { Injectable, Req } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: (req) => {
        if (req?.cookies?.token) {
          return req.cookies.token;
        }
        return ExtractJwt.fromAuthHeaderAsBearerToken()(req);
      },
      secretOrKey: 'supersecret',
    });
  }

  async validate(payload: any) {
    return payload;
  }
}