import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';

export class LoginDto {
  @ApiProperty({ example: 'usuario@empresa.com' })
  @IsEmail({}, { message: 'Informe um e-mail válido.' })
  @MaxLength(160)
  email: string;

  @ApiProperty({ minLength: 10, example: 'SuaSenhaForte!2026' })
  @IsString()
  @MinLength(10, { message: 'A senha deve conter pelo menos 10 caracteres.' })
  @MaxLength(128)
  password: string;
}
