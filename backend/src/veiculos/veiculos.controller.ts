import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { Papeis } from '../auth/papeis.decorator';
// UsuarioLogado é só um tipo: com emitDecoratorMetadata ele precisa vir com "type"
import {
  UsuarioAtual,
  type UsuarioLogado,
} from '../auth/usuario-atual.decorator';
import { CriarVeiculoDto } from './dto/criar-veiculo.dto';
import { ListarVeiculosQueryDto } from './dto/listar-veiculos-query.dto';
import { VeiculosService } from './veiculos.service';

@Controller('veiculos')
export class VeiculosController {
  constructor(private readonly veiculosService: VeiculosService) {}

  @Papeis('cliente', 'admin')
  @Get()
  listar(
    @UsuarioAtual() usuario: UsuarioLogado,
    @Query() query: ListarVeiculosQueryDto,
  ) {
    return this.veiculosService.listar(usuario, query);
  }

  // só o cliente cadastra, e o veículo fica no nome de quem está logado
  @Papeis('cliente')
  @Post()
  criar(@UsuarioAtual() usuario: UsuarioLogado, @Body() dto: CriarVeiculoDto) {
    return this.veiculosService.criar(usuario, dto);
  }
}
