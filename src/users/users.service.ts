import { Injectable, NotFoundException } from '@nestjs/common';
import { ClerkUserDto, CreateUserDto } from './dto/create-user.dto.js';
import { UpdateClerkUserDto, UpdateUserDto } from './dto/update-user.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { isEmail, isUUID } from 'class-validator';
import { UserEntity } from './entities/user.entity.js';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createUserDto: CreateUserDto | ClerkUserDto) {
    return await this.prisma.orm.public.User.select(
      'id',
      'name',
      'email',
      'phone',
      'accountType',
      'role',
      'isVerified',
    ).create(createUserDto);
  }

  findAll() {
    return `This action returns all users`;
  }

  async findOne(data: string): Promise<UserEntity | null> {
    return await this.prisma.orm.public.User.select(
      'id',
      'name',
      'email',
      'phone',
      'password',
      'isVerified',
      'clerkUserId',
    )
      .where((u) =>
        isEmail(data)
          ? u.email.eq(data)
          : isUUID(data)
            ? u.id.eq(data)
            : u.phone.eq(data),
      )
      .first();
  }

  async findCredentials(email: string): Promise<{
    id: string;
    password: string | null;
    isVerified: boolean;
  } | null> {
    return await this.prisma.orm.public.User.select(
      'id',
      'password',
      'isVerified',
    )
      .where((u) => u.email.eq(email))
      .first();
  }

  async update(id: string, updateUserDto: UpdateUserDto | UpdateClerkUserDto) {
    const updated = await this.prisma.orm.public.User.where({ id })
      .select('name', 'email', 'phone', 'isVerified')
      .update(updateUserDto);

    if (!updated) {
      throw new NotFoundException('User not found');
    }
    return updated;
  }

  async findByClerkId(clerkUserId: string) {
    return await this.prisma.orm.public.User.select(
      'id',
      'name',
      'email',
      'phone',
      'accountType',
      'role',
      'isVerified',
    )
      .where((u) => u.clerkUserId.eq(clerkUserId))
      .first();
  }

  async syncClerkUser(data: ClerkUserDto) {
    // 1. Check if an account already exists with this email -> link clerkUserId
    const existUser = await this.prisma.orm.public.User.select(
      'id',
      'isVerified',
    )
      .where((u) => u.email.eq(data.email))
      .first();

    if (existUser)
      return await this.update(existUser.id, { clerkUserId: data.clerkUserId });
    // 2. Brand-new user -> insert into PostgreSQL
    return await this.create({ ...data, isVerified: true });
  }

  remove(id: string) {
    return `This action removes a #${id} user`;
  }
}
