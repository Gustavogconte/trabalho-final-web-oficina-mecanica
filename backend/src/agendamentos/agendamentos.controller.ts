import { Body, Controller, Post } from '@nestjs/common';
import { Papeis } from '../auth/papeis.decorator';
// UsuarioLogado é só um tipo: com emitDecoratorMetadata ele precisa vir com "type"
import {
  UsuarioAtual,
  type UsuarioLogado,
} from '../auth/usuario-atual.decorator';
import { AgendamentosService } from './agendamentos.service';
import { CriarAgendamentoDto } from './dto/criar-agendamento.dto';

@Controller('agendamentos')
export class AgendamentosController {
  constructor(private readonly agendamentosService: AgendamentosService) {}

  @Papeis('cliente')
  @Post()
  criar(
    @Body() dto: CriarAgendamentoDto,
    @UsuarioAtual() usuario: UsuarioLogado,
  ) {
    return this.agendamentosService.criar(dto, usuario);
  }
}
