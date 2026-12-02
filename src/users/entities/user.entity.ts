import { Exclude } from 'class-transformer';
export class UserEntity {
    id: string;
  email: string;
  phone:string;
  accountType:string;
  name: string;
  role: string;

  @Exclude() // Automatically removed when serialized in the response
  password: string;

  constructor(partial: Partial<UserEntity>) {
    Object.assign(this, partial);
  }
}
