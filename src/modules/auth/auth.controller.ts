import { Body, Controller, Post } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import type { SignInResult, SignUpResult } from './auth.service';
import { SignUpDto } from './dto/signup.dto';
import { SignInDto } from './dto/signin.dto';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('signup')
  @ApiOperation({ summary: 'Register a new user account' })
  @ApiBody({ type: SignUpDto })
  @ApiResponse({ status: 201, description: 'User successfully registered' })
  @ApiResponse({ status: 409, description: 'Email already registered' })
  @ApiResponse({ status: 400, description: 'Validation error' })
  async signUp(@Body() payload: SignUpDto): Promise<SignUpResult> {
    return this.authService.signUp(payload);
  }

  @Post('signin')
  @ApiOperation({ summary: 'Authenticate a user' })
  @ApiBody({ type: SignInDto })
  @ApiResponse({ status: 200, description: 'User authenticated' })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  async signIn(@Body() payload: SignInDto): Promise<SignInResult> {
    return this.authService.signIn(payload);
  }
}
