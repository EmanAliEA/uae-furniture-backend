import {
  BadRequestException,
  HttpException,
  NotFoundException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { OtpService } from '../services/otp.service.js';
import { RedisService } from '../../redis/redis.service.js';
import { SmsService } from '../services/sms.service.js';
import { EmailService } from '../services/email.service.js';
import { UsersService } from '../../users/users.service.js';

describe('OtpService', () => {
  let service: OtpService;
  const redisMock = {
    setValue: vi.fn().mockResolvedValue('OK'),
    getValue: vi.fn(),
    getTtl: vi.fn().mockResolvedValue(-2),
    delValue: vi.fn(),
  };
  const smsMock = { sendSms: vi.fn().mockResolvedValue(undefined) };
  const emailMock = { sendOtpEmail: vi.fn().mockResolvedValue(undefined) };
  const usersMock = { findOne: vi.fn() };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OtpService,
        { provide: RedisService, useValue: redisMock },
        { provide: SmsService, useValue: smsMock },
        { provide: EmailService, useValue: emailMock },
        { provide: UsersService, useValue: usersMock },
      ],
    }).compile();

    service = module.get<OtpService>(OtpService);
  });

  it('sends an SMS OTP when given a phone number', async () => {
    usersMock.findOne.mockResolvedValue({
      id: '019388c4-7c00-7000-8000-000000000001',
      email: 'alice@example.com',
      phone: '+971501234567',
      isVerified: false,
    });

    const result = await service.requestOtp({
      data: '+971501234567',
    });

    expect(redisMock.setValue).toHaveBeenCalledWith(
      'otp:019388c4-7c00-7000-8000-000000000001',
      expect.stringMatching(/^\d{6}$/),
      300,
    );
    expect(smsMock.sendSms).toHaveBeenCalledWith(
      '+971501234567',
      expect.stringContaining('Your verification code is'),
    );
    expect(result).toEqual({
      message: 'Verification code sent successfully',
      expiresIn: 300,
    });
  });

  it('sends an email OTP when given an email address', async () => {
    usersMock.findOne.mockResolvedValue({
      id: '019388c4-7c00-7000-8000-000000000001',
      email: 'alice@example.com',
      phone: '+971501234567',
      isVerified: true,
    });

    await service.requestOtp({
      data: 'alice@example.com',
    });

    expect(emailMock.sendOtpEmail).toHaveBeenCalledWith(
      'alice@example.com',
      expect.stringMatching(/^\d{6}$/),
    );
  });

  it('throws NotFoundException when user does not exist', async () => {
    usersMock.findOne.mockResolvedValue(null);

    await expect(
      service.requestOtp({ data: 'missing@example.com' }),
    ).rejects.toThrow(NotFoundException);
  });

  it('verifies and deletes a matching OTP', async () => {
    redisMock.getValue.mockResolvedValue('123456');

    await service.verifyOtp('user-1', '123456');

    expect(redisMock.getValue).toHaveBeenCalledWith('otp:user-1');
    expect(redisMock.delValue).toHaveBeenCalledWith('otp:user-1');
  });

  it('throws Too Many Requests when an active OTP already exists', async () => {
    redisMock.getTtl.mockResolvedValueOnce(180);

    await expect(service.checkOtpBeforeTTL('user-1')).rejects.toThrow(
      HttpException,
    );
    expect(redisMock.setValue).not.toHaveBeenCalled();
  });

  it('throws BadRequestException on invalid OTP', async () => {
    redisMock.getValue.mockResolvedValue('123456');

    await expect(service.verifyOtp('user-1', '654321')).rejects.toThrow(
      BadRequestException,
    );
  });
});
