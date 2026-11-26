import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsEmail,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateAccessGroupDto {
  @ApiProperty({ example: 'Auditores de Conformidade' })
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  groupName: string;

  @ApiProperty({ example: 'Segurança e Plataforma' })
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  department: string;

  @ApiProperty({ example: 'Grupo para inspeção de contas e histórico de acessos.' })
  @IsString()
  @MinLength(4)
  @MaxLength(500)
  description: string;

  @ApiProperty({ example: 'Auditoria (somente leitura)' })
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  accessLevel: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  requireMfa?: boolean;

  @ApiPropertyOptional({ type: [String], example: ['ana@userflow.test'] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(50)
  @IsEmail({}, { each: true })
  users?: string[];
}
