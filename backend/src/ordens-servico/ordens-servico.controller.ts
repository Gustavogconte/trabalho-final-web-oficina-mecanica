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
}
