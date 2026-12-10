import { Controller, Get, Query } from '@nestjs/common';
import { Papeis } from '../auth/papeis.decorator';
// UsuarioLogado é só um tipo: com emitDecoratorMetadata ele precisa vir com "type"
import {
  UsuarioAtual,
  type UsuarioLogado,
} from '../auth/usuario-atual.decorator';
import { PaginacaoQueryDto } from '../comum/dto/paginacao-query.dto';
import { RelatoriosService } from './relatorios.service';

@Controller('relatorios')
export class RelatoriosController {
  constructor(private readonly relatoriosService: RelatoriosService) {}

  // o service decide o escopo: a oficina para o admin, as próprias OS para o mecânico
  @Papeis('admin', 'mecanico')
  @Get('resumo')
  resumo(@UsuarioAtual() usuario: UsuarioLogado) {
    return this.relatoriosService.resumo(usuario);
  }

  @Papeis('admin')
  @Get('clientes')
  listarClientes(@Query() query: PaginacaoQueryDto) {
    return this.relatoriosService.listarClientes(query);
  }
}
