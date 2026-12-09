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
import { CriarOrcamentoDto } from './dto/criar-orcamento.dto';
import { ListarOrcamentosQueryDto } from './dto/listar-orcamentos-query.dto';
import { ResponderOrcamentoDto } from './dto/responder-orcamento.dto';
import { OrcamentosService } from './orcamentos.service';

@Controller('orcamentos')
export class OrcamentosController {
  constructor(private readonly orcamentosService: OrcamentosService) {}

  // o service confere se quem elabora é o mecânico responsável pela OS
  @Papeis('mecanico')
  @Post()
  criar(
    @UsuarioAtual() usuario: UsuarioLogado,
    @Body() dto: CriarOrcamentoDto,
  ) {
    return this.orcamentosService.criar(usuario, dto);
  }

  // qualquer papel logado lista; o service filtra o que cada um pode ver
  @Get()
  listar(
    @UsuarioAtual() usuario: UsuarioLogado,
    @Query() query: ListarOrcamentosQueryDto,
  ) {
    return this.orcamentosService.listar(usuario, query);
  }

  @Get(':id')
  buscar(
    @Param('id', ParseIntPipe) id: number,
    @UsuarioAtual() usuario: UsuarioLogado,
  ) {
    return this.orcamentosService.buscar(id, usuario);
  }

  // o service confere se quem responde é o dono do veículo
  @Papeis('cliente')
  @Patch(':id/resposta')
  responder(
    @Param('id', ParseIntPipe) id: number,
    @UsuarioAtual() usuario: UsuarioLogado,
    @Body() dto: ResponderOrcamentoDto,
  ) {
    return this.orcamentosService.responder(id, usuario, dto);
  }
}
