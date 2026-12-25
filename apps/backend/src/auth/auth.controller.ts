import {
  Cookies,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UseGuards,
  UnauthorizedException,
} from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';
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
import { UserResponseDto } from 'src/DTOs/api-property-schemas/user-response.dto';

@ApiExcludeController()
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('google/sign-in')
  @HttpCode(HttpStatus.OK)
  @ApiResponse({
    status: 200,
    description: 'Successfully signed user in with Google',
  })
  @ApiUnauthorizedResponse({
    description: 'Unauthorized due to invalid Google Access Token',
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
  @ApiUnauthorizedResponse({
    description: 'Unauthorized due to invalid JWT token',
  })
  signOut(
    @Res({ passthrough: true }) response: Response,
    @Req() request: Request,
  ) {
    const user = request.user;

    if (!user) throw new UnauthorizedException('User not authenticated');

    const sid = request.cookies['sid'] as string;
    return this.authService.signOut(response, sid, user['sub'] as string);
  }

  @UseGuards(AuthGuard('jwt-refresh'))
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiResponse({
    status: 200,
    description: 'Successfully generated authentication tokens',
    schema: {
      type: 'object',
      properties: {
        message: {
          type: 'string',
        },
      },
    },
  })
  refreshTokens(
    @Req() request: sharedTypes.AuthRequest,
    @Res({ passthrough: true }) response: Response,
    @Cookies('sid') sid: string,
  ) {
    const user = request.user;

    return this.authService.refreshTokens(
      user['sub'],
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
