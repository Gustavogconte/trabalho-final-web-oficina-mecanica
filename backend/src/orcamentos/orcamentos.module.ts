import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrdemServico } from '../ordens-servico/ordem-servico.entity';
import { Orcamento } from './orcamento.entity';
import { OrcamentosController } from './orcamentos.controller';
import { OrcamentosRepository } from './orcamentos.repository';
import { OrcamentosService } from './orcamentos.service';

@Module({
  // a OS entra para conferir quem pode orçar e para mudar o status dela
  imports: [TypeOrmModule.forFeature([Orcamento, OrdemServico])],
  controllers: [OrcamentosController],
  providers: [OrcamentosService, OrcamentosRepository],
})
export class OrcamentosModule {}
