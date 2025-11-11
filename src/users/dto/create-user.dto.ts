import { IsEmail, IsNotEmpty } from 'class-validator';

export class CreateUserDto {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-call
  @IsNotEmpty({ message: 'Le nom d’utilisateur est obligatoire' })
  username: string;

  // eslint-disable-next-line @typescript-eslint/no-unsafe-call
  @IsEmail({}, { message: 'Email invalide' })
  email: string;
}
