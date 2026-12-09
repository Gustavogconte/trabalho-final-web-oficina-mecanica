import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Agendamento } from '../agendamentos/agendamento.entity';
import { OrdemServico } from '../ordens-servico/ordem-servico.entity';
import { Orcamento } from './orcamento.entity';
import { OrcamentosController } from './orcamentos.controller';
import { OrcamentosRepository } from './orcamentos.repository';
import { OrcamentosService } from './orcamentos.service';

@Module({
  // a OS e o agendamento entram para conferir quem pode orçar e acompanhar a resposta
  imports: [TypeOrmModule.forFeature([Orcamento, OrdemServico, Agendamento])],
  controllers: [OrcamentosController],
  providers: [OrcamentosService, OrcamentosRepository],
})
export class OrcamentosModule {}
