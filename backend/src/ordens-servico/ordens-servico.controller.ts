import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { Papeis } from '../auth/papeis.decorator';
// UsuarioLogado é só um tipo: com emitDecoratorMetadata ele precisa vir com "type"
import {
  UsuarioAtual,
  type UsuarioLogado,
} from '../auth/usuario-atual.decorator';
import { AtualizarStatusOrdemServicoDto } from './dto/atualizar-status-ordem-servico.dto';
import { CriarDiagnosticoDto } from './dto/criar-diagnostico.dto';
import { ListarOrdensServicoQueryDto } from './dto/listar-ordens-servico-query.dto';
import { OrdensServicoService } from './ordens-servico.service';

@Controller('ordens-servico')
export class OrdensServicoController {
  constructor(private readonly ordensServicoService: OrdensServicoService) {}

  // qualquer papel logado lista; o service filtra o que cada um pode ver
  @Get()
  listar(
    @UsuarioAtual() usuario: UsuarioLogado,
    @Query() query: ListarOrdensServicoQueryDto,
  ) {
    return this.ordensServicoService.listar(usuario, query);
  }

  @Get(':id')
  buscar(
    @Param('id', ParseIntPipe) id: number,
    @UsuarioAtual() usuario: UsuarioLogado,
  ) {
    return this.ordensServicoService.buscar(id, usuario);
  }

  // o service confere se quem registra é o mecânico responsável pela OS
  @Papeis('mecanico')
  @Post(':id/diagnosticos')
  registrarDiagnostico(
    @Param('id', ParseIntPipe) id: number,
    @UsuarioAtual() usuario: UsuarioLogado,
    @Body() dto: CriarDiagnosticoDto,
  ) {
    return this.ordensServicoService.registrarDiagnostico(id, usuario, dto);
  }

  // o service confere a tabela de transições e quem pode fazer cada uma
  @Papeis('mecanico', 'admin')
  @Patch(':id/status')
  mudarStatus(
    @Param('id', ParseIntPipe) id: number,
    @UsuarioAtual() usuario: UsuarioLogado,
    @Body() dto: AtualizarStatusOrdemServicoDto,
  ) {
    return this.ordensServicoService.mudarStatus(id, usuario, dto);
  }
}
