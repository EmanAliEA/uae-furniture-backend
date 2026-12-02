import type { Models } from '../../prisma/contract.js';

export class UserEntity {
  id: string;
  email: string;
  phone: string;
  accountType: string | null;
  name: string;
  role: Models.public_User['role'];
  isVerified: boolean;
  password:string

  constructor(partial: Partial<UserEntity>) {
    Object.assign(this, partial);
  }
}
