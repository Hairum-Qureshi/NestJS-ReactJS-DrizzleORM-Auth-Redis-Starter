import {
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import type { Response } from 'express';
import { UserRepository } from 'src/repositories/user.repository';
import { OAuth2Client } from 'google-auth-library';
import { HttpService } from '@nestjs/axios';
import SnowflakeId from 'snowflake-id';
import { firstValueFrom } from 'rxjs';
import type { Database } from 'src/providers/postgres-db';
import type { UserPayload } from '@repo/shared-types';
import { TokensService } from './tokens.service';
import { CookieService } from './cookie.service';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import crypto from 'crypto';
import type { Cache } from 'cache-manager';

@Injectable()
export class AuthService {
  constructor(
    @Inject('GoogleOAuthClient') private googleOAuthClient: OAuth2Client,
    @Inject('NeonDBProvider') private readonly db: Database,
    private httpService: HttpService,
    private readonly userRepository: UserRepository,
    private tokensService: TokensService,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
    private cookieService: CookieService,
  ) {}

  private configureTokenCookies = async (
    res: Response,
    userId: string,
    email: string,
  ) => {
    const { accessToken, refreshToken } =
      await this.tokensService.generateTokens(userId, email);

    const sid = crypto.randomBytes(16).toString('hex');

    await this.tokensService.setRefreshToken(userId, sid, refreshToken);

    this.cookieService.setAuthCookies(res, refreshToken, accessToken, sid);
  };

  async googleAuth(googleAccessToken: string, res: Response) {
    const response = await firstValueFrom(
      this.httpService.get('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: {
          Authorization: `Bearer ${googleAccessToken}`,
        },
      }),
    );

    if (response.status !== 200)
      throw new UnauthorizedException('Invalid Google access token');

    const googleUser = (await response.data) as {
      email: string;
      picture: string;
      given_name: string;
      family_name: string;
    };

    const { email, picture, given_name, family_name } = googleUser;

    const user = await this.userRepository.findUserByEmail(email);

    if (user) {
      await this.configureTokenCookies(res, user.id, user.email);
      return;
    }

    const snowflake = new SnowflakeId({
      mid: 42,
      offset: (2026 - 1970) * 31536000 * 1000,
    });

    const createdUser = await this.userRepository.createUser({
      id: snowflake.generate(),
      first_name: given_name,
      last_name: family_name,
      email,
      profile_picture: picture,
      created_at: new Date(),
      updated_at: new Date(),
    });

    await this.configureTokenCookies(res, createdUser.id, createdUser.email);
  }

  async refreshTokens(
    userId: string,
    refreshToken: string,
    sid: string,
    response: Response,
  ) {
    const RT_KEY = `rt:${sid}`;

    const sessionData = await this.cacheManager.get<{
      refreshTokenHash: string;
      userId: string;
    }>(RT_KEY);

    if (!sessionData || sessionData.userId !== userId)
      throw new UnauthorizedException('Unauthorized');

    // hash the refresh token being passed in
    const currentHashedRefreshToken =
      this.tokensService.hashRefreshToken(refreshToken);

    // compare the hashed refresh token with the stored hash via crypto
    if (currentHashedRefreshToken !== sessionData.refreshTokenHash)
      throw new ForbiddenException('Access Denied');

    const user = await this.userRepository.getUserById(userId);

    if (!user) throw new UnauthorizedException('Unauthorized');

    await this.cacheManager.del(RT_KEY);

    const tokens = await this.tokensService.generateTokens(user.id, user.email);

    await this.tokensService.setRefreshToken(userId, sid, tokens.refreshToken);

    this.cookieService.setAuthCookies(
      response,
      tokens.refreshToken,
      tokens.accessToken,
    );

    return { message: 'Tokens refreshed successfully' };
  }

  async signOut(response: Response, sid: string, userId: string) {
    // find the refresh token in the cache using the sid
    const RT_KEY = `rt:${sid}`;
    const sessionData = await this.cacheManager.get<{
      refreshTokenHash: string;
      userId: string;
    }>(RT_KEY);

    if (!sessionData || sessionData.userId !== userId)
      throw new UnauthorizedException('Unauthorized');

    await this.cacheManager.del(RT_KEY);

    this.cookieService.removeCookies(response);
  }

  async getCurrentUser(userId: string): Promise<UserPayload> {
    const user = await this.userRepository.getCachedUserById(userId);

    if (!user) throw new NotFoundException('User not found');

    return user;
  }
}
