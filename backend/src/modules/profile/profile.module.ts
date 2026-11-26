import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PreferenciaPerfilEntity } from './entities/preferencia-perfil.entity';
import { ProfileController } from './profile.controller';
import { ProfileService } from './profile.service';

@Module({
  imports: [TypeOrmModule.forFeature([PreferenciaPerfilEntity])],
  controllers: [ProfileController],
  providers: [ProfileService],
})
export class ProfileModule {}
