import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
} from '@nestjs/common';
import { Papeis } from '../auth/papeis.decorator';
// UsuarioLogado é só um tipo: com emitDecoratorMetadata ele precisa vir com "type"
import {
  UsuarioAtual,
  type UsuarioLogado,
} from '../auth/usuario-atual.decorator';
import { AgendamentosService } from './agendamentos.service';
import { CriarAgendamentoDto } from './dto/criar-agendamento.dto';
import { ListarAgendamentosQueryDto } from './dto/listar-agendamentos-query.dto';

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

  @Papeis('cliente', 'admin')
  @Get()
  listar(
    @Query() query: ListarAgendamentosQueryDto,
    @UsuarioAtual() usuario: UsuarioLogado,
  ) {
    return this.agendamentosService.listar(query, usuario);
  }

  @Papeis('cliente', 'admin')
  @Get(':id')
  detalhar(
    @Param('id', ParseIntPipe) id: number,
    @UsuarioAtual() usuario: UsuarioLogado,
  ) {
    return this.agendamentosService.detalhar(id, usuario);
  }
}
