import { IsEmail, IsEnum, IsOptional, IsString } from 'class-validator';

export class CreateUserDto {
  @IsEmail({}, { message: 'Email invalide' })
  email: string;

  @IsEnum(['admin', 'client'], {
    message: 'Le rôle doit être "admin" ou "client"',
  })
  role: 'admin' | 'client';

  @IsOptional()
  @IsString()
  password?: string;
}
