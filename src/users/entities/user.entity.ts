import type { Models } from '../../prisma/contract.js';

export class UserEntity {
  id: string;
  email: string;
  phone: string | null;
  name: string;
  isVerified: boolean;
  password: string | null;
  clerkUserId: string | null;

  constructor(partial: Partial<UserEntity>) {
    Object.assign(this, partial);
  }
}
