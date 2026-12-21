import { Global, Module } from '@nestjs/common';
import { UserRepository } from 'src/repositories/user.repository';
import { HttpModule } from '@nestjs/axios';
import { AuthService } from './services/auth.service';
import { AuthController } from './auth.controller';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { JwtStrategy } from './jwt-strategy';
import { NeonDBProvider } from 'src/providers/postgres-db';
import { GoogleOAuthConfig } from 'src/providers/google-oauth-config';
import { CookieService } from './services/cookie.service';
import { TokensService } from './services/tokens.service';
import { AccessTokenStrategy } from './strategies/access-token.strategy';
import { RefreshTokenStrategy } from './strategies/refresh-token.strategy';

@Global()
@Module({
  imports: [
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.register({}),
    HttpModule,
  ],
  providers: [
    AuthService,
    JwtStrategy,
    GoogleOAuthConfig,
    NeonDBProvider,
    RefreshTokenStrategy,
    AccessTokenStrategy,
    TokensService,
    CookieService,
    UserRepository,
  ],
  controllers: [AuthController],
  exports: [PassportModule, JwtStrategy, AuthService],
})
export class AuthModule {}
