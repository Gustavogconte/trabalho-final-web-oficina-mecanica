import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrdemServico } from '../ordens-servico/ordem-servico.entity';
import { Usuario } from './usuario.entity';
import { UsuariosController } from './usuarios.controller';
import { UsuariosRepository } from './usuarios.repository';
import { UsuariosService } from './usuarios.service';

@Module({
  imports: [TypeOrmModule.forFeature([Usuario, OrdemServico])],
  controllers: [UsuariosController],
  providers: [UsuariosService, UsuariosRepository],
  // o AuthModule usa o service para cadastrar e buscar usuários
  exports: [UsuariosService],
})
export class UsuariosModule {}
