import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrdemServico } from '../ordens-servico/ordem-servico.entity';
import { Usuario } from '../usuarios/usuario.entity';
import { Veiculo } from '../veiculos/veiculo.entity';
import { Agendamento } from './agendamento.entity';
import { AgendamentosController } from './agendamentos.controller';
import { AgendamentosRepository } from './agendamentos.repository';
import { AgendamentosService } from './agendamentos.service';

@Module({
  // os repositórios de outros assuntos entram aqui para o AgendamentosRepository usar
  imports: [
    TypeOrmModule.forFeature([Agendamento, Veiculo, Usuario, OrdemServico]),
  ],
  controllers: [AgendamentosController],
  providers: [AgendamentosService, AgendamentosRepository],
})
export class AgendamentosModule {}
