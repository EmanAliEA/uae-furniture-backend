import { Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { or } from '@prisma/orm-postgres/orm-client';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createUserDto: CreateUserDto) { 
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

  async findOne(email:string , phone:string) {
  return await this.prisma.orm.public.User.select('id', 'name', 'email', 'phone', 'role' , 'isVerified')
    .where((u) => or(u.email.eq(email), u.phone.eq(phone)))
    .first();
}

  update(id: number, updateUserDto: UpdateUserDto) {
    return `This action updates a #${id} user`;
  }

  remove(id: number) {
    return `This action removes a #${id} user`;
  }
}
