import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Usuario } from './usuario.entity';
import { UsuariosRepository } from './usuarios.repository';
import { UsuariosService } from './usuarios.service';

@Module({
  imports: [TypeOrmModule.forFeature([Usuario])],
  providers: [UsuariosService, UsuariosRepository],
  // o AuthModule usa o service para cadastrar e buscar usuários
  exports: [UsuariosService],
})
export class UsuariosModule {}
