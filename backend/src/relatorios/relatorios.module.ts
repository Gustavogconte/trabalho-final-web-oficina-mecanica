import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Agendamento } from '../agendamentos/agendamento.entity';
import { Orcamento } from '../orcamentos/orcamento.entity';
import { OrdemServico } from '../ordens-servico/ordem-servico.entity';
import { Usuario } from '../usuarios/usuario.entity';
import { Veiculo } from '../veiculos/veiculo.entity';
import { RelatoriosController } from './relatorios.controller';
import { RelatoriosRepository } from './relatorios.repository';
import { RelatoriosService } from './relatorios.service';

// números da oficina: só lê os outros assuntos, não grava nada
@Module({
  imports: [
    TypeOrmModule.forFeature([
      OrdemServico,
      Orcamento,
      Agendamento,
      Veiculo,
      Usuario,
    ]),
  ],
  controllers: [RelatoriosController],
  providers: [RelatoriosService, RelatoriosRepository],
})
export class RelatoriosModule {}
