import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Agendamento } from '../agendamentos/agendamento.entity';
import { OrdemServico } from '../ordens-servico/ordem-servico.entity';
import { Veiculo } from './veiculo.entity';
import { VeiculosController } from './veiculos.controller';
import { VeiculosRepository } from './veiculos.repository';
import { VeiculosService } from './veiculos.service';

@Module({
  // agendamentos e OS entram para conferir se o veículo pode ser removido
  imports: [TypeOrmModule.forFeature([Veiculo, Agendamento, OrdemServico])],
  controllers: [VeiculosController],
  providers: [VeiculosService, VeiculosRepository],
})
export class VeiculosModule {}
