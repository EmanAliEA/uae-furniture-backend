import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service.js';
import { UserRole } from './dto/create-user.dto.js';
import { UsersService } from './users.service.js';

describe('UsersService', () => {
  let service: UsersService;
  let createMock: ReturnType<typeof vi.fn>;
  let selectMock: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    createMock = vi.fn();
    selectMock = vi.fn().mockReturnValue({ create: createMock });

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: PrismaService,
          useValue: {
            orm: {
              public: {
                User: {
                  select: selectMock,
                },
              },
            },
          },
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('creates a user and returns safe fields', async () => {
    const dto = {
      name: 'Alice',
      email: 'alice@example.com',
      password: 'Password123!',
      phone: '+971501234567',
      role: UserRole.WORKER,
    };

    createMock.mockResolvedValue({
      id: 'user-1',
      name: dto.name,
      email: dto.email,
      phone: dto.phone,
      accountType: null,
      role: UserRole.WORKER,
    });

    const result = await service.create(dto);

    expect(selectMock).toHaveBeenCalledWith(
      'id',
      'name',
      'email',
      'phone',
      'accountType',
      'role',
    );
    expect(createMock).toHaveBeenCalledWith(dto);
    expect(result).toEqual({
      id: 'user-1',
      name: dto.name,
      email: dto.email,
      phone: dto.phone,
      accountType: null,
      role: UserRole.WORKER,
    });
  });
});
