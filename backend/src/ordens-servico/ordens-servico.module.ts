import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Diagnostico } from './diagnostico.entity';
import { OrdemServico } from './ordem-servico.entity';
import { OrdensServicoController } from './ordens-servico.controller';
import { OrdensServicoRepository } from './ordens-servico.repository';
import { OrdensServicoService } from './ordens-servico.service';

@Module({
  imports: [TypeOrmModule.forFeature([OrdemServico, Diagnostico])],
  controllers: [OrdensServicoController],
  providers: [OrdensServicoService, OrdensServicoRepository],
})
export class OrdensServicoModule {}
