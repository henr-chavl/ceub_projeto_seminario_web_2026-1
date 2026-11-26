import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsEmail, IsIn, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { UserRole, UserStatus } from '../entities/usuario.entity';

const VALID_ROLES: UserRole[] = [
  'Administrador Geral',
  'Gestor de Acessos',
  'Usuário Padrão',
  'Auditor / Somente Leitura',
];

const VALID_STATUSES: UserStatus[] = ['Ativo', 'Pendente', 'Suspenso'];

export class RegisterUserDto {
  @ApiProperty({ example: 'Ana Beatriz Oliveira' })
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name: string;

  @ApiProperty({ example: 'ana.oliveira@userflow.test' })
  @IsEmail()
  @MaxLength(160)
  email: string;

  @ApiPropertyOptional({ example: 'Operações de TI' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  department?: string;

  @ApiPropertyOptional({ enum: VALID_ROLES, example: 'Usuário Padrão' })
  @IsOptional()
  @IsIn(VALID_ROLES)
  role?: UserRole;

  @ApiProperty({ minLength: 10, example: 'SenhaForte1234' })
  @IsString()
  @MinLength(10, { message: 'A senha deve conter pelo menos 10 caracteres.' })
  @MaxLength(128)
  password: string;
}

export class CreateUserDto {
  @ApiProperty({ example: 'Lucas Ferreira' })
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name: string;

  @ApiProperty({ example: 'lucas.ferreira@userflow.test' })
  @IsEmail()
  @MaxLength(160)
  email: string;

  @ApiPropertyOptional({ example: 'Segurança e Plataforma' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  department?: string;

  @ApiPropertyOptional({ enum: VALID_ROLES, example: 'Usuário Padrão' })
  @IsOptional()
  @IsIn(VALID_ROLES)
  role?: UserRole;

  @ApiPropertyOptional({ enum: VALID_STATUSES, example: 'Ativo' })
  @IsOptional()
  @IsIn(VALID_STATUSES)
  status?: UserStatus;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  mfaEnabled?: boolean;
}

export class UpdateUserStatusDto {
  @ApiProperty({ enum: VALID_STATUSES, example: 'Ativo' })
  @IsIn(VALID_STATUSES)
  status: UserStatus;
}
