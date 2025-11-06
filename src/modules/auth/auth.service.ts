import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { compare, hash } from 'bcrypt';
import { User } from './entity/auth.entity';
import { SignUpDto } from './dto/signup.dto';
import { SignInDto } from './dto/signin.dto';

export interface SignUpResult {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  role: string;
  licenseNumber?: string;
  licenseExpiry?: Date;
  emailVerified: boolean;
  emailVerifiedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface SignInResult {
  accessToken: string;
  user: SignUpResult;
}

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly jwtService: JwtService,
  ) {}

  async signUp(payload: SignUpDto): Promise<SignUpResult> {
    const existingUser = await this.userRepository.findOne({
      where: { email: payload.email.toLowerCase() },
    });

    if (existingUser) {
      throw new ConflictException('Email already registered');
    }

    const passwordHash = await (
      hash as unknown as (
        data: string,
        saltOrRounds: string | number,
      ) => Promise<string>
    )(payload.password, 12);

    const user = this.userRepository.create({
      email: payload.email.toLowerCase(),
      passwordHash,
      firstName: payload.firstName,
      lastName: payload.lastName,
      phoneNumber: payload.phoneNumber,
      role: 'user',
      licenseNumber: payload.licenseNumber,
      licenseExpiry: payload.licenseExpiry
        ? new Date(payload.licenseExpiry)
        : undefined,
    });

    const createdUser = await this.userRepository.save(user);

    return this.mapUserToResult(createdUser);
  }

  async signIn(payload: SignInDto): Promise<SignInResult> {
    const normalizedEmail = payload.email.toLowerCase();
    const user = await this.userRepository.findOne({
      where: { email: normalizedEmail },
    });

    if (!user) {
      throw new UnauthorizedException('User does not exist');
    }

    const isPasswordValid = await (
      compare as unknown as (
        data: string,
        encrypted: string,
      ) => Promise<boolean>
    )(payload.password, user.passwordHash);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid password');
    }

    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      accessToken,
      user: this.mapUserToResult(user),
    };
  }

  private mapUserToResult(user: User): SignUpResult {
    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      phoneNumber: user.phoneNumber ?? undefined,
      role: user.role,
      licenseNumber: user.licenseNumber ?? undefined,
      licenseExpiry: user.licenseExpiry ?? undefined,
      emailVerified: user.emailVerified,
      emailVerifiedAt: user.emailVerifiedAt ?? undefined,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}
