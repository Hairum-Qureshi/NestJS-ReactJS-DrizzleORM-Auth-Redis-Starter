import {
  Controller,
  Cookies,
  Get,
  HttpCode,
  HttpException,
  HttpStatus,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import {
  ApiResponse,
  ApiUnauthorizedResponse,
  ApiNotFoundResponse,
} from '@nestjs/swagger';
import { AuthService } from './services/auth.service';
import { AuthGuard } from '@nestjs/passport';
import { CurrentUser } from '../decorators/currentUser.decorator';
import express from 'express';
import type { Request, Response } from 'express';
import { BearerToken } from 'src/decorators/bearerToken.decorator';
import * as sharedTypes from '@repo/shared-types';
import { TokensDto } from 'src/DTOs/api-property-schemas/tokens.dto';
import { UserResponseDto } from 'src/DTOs/api-property-schemas/user-response.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('google/sign-in')
  @HttpCode(HttpStatus.OK)
  @ApiResponse({
    status: 200,
    description: 'Successfully signed user in with Google',
    schema: {
      type: 'object',
      properties: {
        accessToken: {
          type: 'string',
        },
      },
    },
  })
  @ApiUnauthorizedResponse({
    description:
      'Unauthorized. Possible reasons: invalid Google Access Token or user already exists.',
  })
  async googleAuth(
    @BearerToken() accessToken: string,
    @Res({ passthrough: true }) res: express.Response,
  ) {
    return await this.authService.googleAuth(accessToken, res);
  }

  @UseGuards(AuthGuard('jwt'))
  @Post('sign-out')
  @HttpCode(HttpStatus.OK)
  signOut(
    @Res({ passthrough: true }) response: Response,
    @Req() request: Request,
  ) {
    const user = request.user;

    if (!user) throw new HttpException('Unauthorized', HttpStatus.UNAUTHORIZED);

    const sid = request.cookies['sid'] as string;
    return this.authService.signOut(response, sid, user['sub'] as string);
  }

  @UseGuards(AuthGuard('jwt-refresh'))
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiResponse({
    status: 200,
    description: 'Successfully generated authentication tokens',
    type: TokensDto,
  })
  @Post('refresh')
  refreshTokens(
    @Req() request: sharedTypes.AuthRequest,
    @Res({ passthrough: true }) response: Response,
    @Cookies('sid') sid: string,
  ) {
    const user = request.user!;

    return this.authService.refreshTokens(
      user['sub'] as string,
      user['refreshToken'] as string,
      sid,
      response,
    );
  }

  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  @ApiResponse({
    status: 200,
    description: 'Successfully retrieved current user',
    type: UserResponseDto,
  })
  @ApiNotFoundResponse({
    description: 'User not found',
  })
  @Get('current-user')
  getCurrentUser(@CurrentUser('sub') userId: string) {
    return this.authService.getCurrentUser(userId);
  }
}
