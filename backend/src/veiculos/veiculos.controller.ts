import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { Papeis } from '../auth/papeis.decorator';
import { PaginacaoQueryDto } from '../comum/dto/paginacao-query.dto';
// UsuarioLogado é só um tipo: com emitDecoratorMetadata ele precisa vir com "type"
import {
  UsuarioAtual,
  type UsuarioLogado,
} from '../auth/usuario-atual.decorator';
import { AtualizarVeiculoDto } from './dto/atualizar-veiculo.dto';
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

  @Papeis('cliente', 'admin')
  @Get(':id/historico')
  historico(
    @Param('id', ParseIntPipe) id: number,
    @UsuarioAtual() usuario: UsuarioLogado,
    @Query() query: PaginacaoQueryDto,
  ) {
    return this.veiculosService.historico(id, usuario, query);
  }

  @Papeis('cliente', 'admin')
  @Get(':id')
  buscar(
    @Param('id', ParseIntPipe) id: number,
    @UsuarioAtual() usuario: UsuarioLogado,
  ) {
    return this.veiculosService.buscar(id, usuario);
  }

  // editar e remover são só do dono, por isso o admin fica de fora
  @Papeis('cliente')
  @Patch(':id')
  atualizar(
    @Param('id', ParseIntPipe) id: number,
    @UsuarioAtual() usuario: UsuarioLogado,
    @Body() dto: AtualizarVeiculoDto,
  ) {
    return this.veiculosService.atualizar(id, usuario, dto);
  }

  @Papeis('cliente')
  @Delete(':id')
  @HttpCode(204)
  remover(
    @Param('id', ParseIntPipe) id: number,
    @UsuarioAtual() usuario: UsuarioLogado,
  ) {
    return this.veiculosService.remover(id, usuario);
  }
}
