import { Test, TestingModule } from '@nestjs/testing';
import { PasswordHasher, TokenService } from '@nestjs/authentication';
import { AuthService } from '../services/auth.service.js';
import { OtpService } from '../services/otp.service.js';
import { UsersService } from '../../users/users.service.js';

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: UsersService,
          useValue: {
            findOne: vi.fn(),
            create: vi.fn(),
            update: vi.fn(),
            findCredentials: vi.fn(),
          },
        },
        {
          provide: OtpService,
          useValue: { sendOtp: vi.fn(), verifyOtp: vi.fn() },
        },
        { provide: PasswordHasher, useValue: new PasswordHasher({ logN: 10 }) },
        {
          provide: TokenService,
          useValue: { issue: vi.fn(), refresh: vi.fn(), revoke: vi.fn() },
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
