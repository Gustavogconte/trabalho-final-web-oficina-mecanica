import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Agendamento } from '../agendamentos/agendamento.entity';
import { Diagnostico } from './diagnostico.entity';
import { FotoDiagnostico } from './foto-diagnostico.entity';
import { OrdemServico } from './ordem-servico.entity';
import { OrdensServicoController } from './ordens-servico.controller';
import { OrdensServicoRepository } from './ordens-servico.repository';
import { OrdensServicoService } from './ordens-servico.service';

@Module({
  // o agendamento entra para ser concluído ou cancelado junto com a OS
  imports: [
    TypeOrmModule.forFeature([
      OrdemServico,
      Diagnostico,
      FotoDiagnostico,
      Agendamento,
    ]),
  ],
  controllers: [OrdensServicoController],
  providers: [OrdensServicoService, OrdensServicoRepository],
})
export class OrdensServicoModule {}
