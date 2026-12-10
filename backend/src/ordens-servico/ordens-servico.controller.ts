import {
  Body,
  Controller,
  Get,
  Header,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  StreamableFile,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { Papeis } from '../auth/papeis.decorator';
// UsuarioLogado é só um tipo: com emitDecoratorMetadata ele precisa vir com "type"
import {
  UsuarioAtual,
  type UsuarioLogado,
} from '../auth/usuario-atual.decorator';
import { AtualizarStatusOrdemServicoDto } from './dto/atualizar-status-ordem-servico.dto';
import { CriarDiagnosticoDto } from './dto/criar-diagnostico.dto';
import { ListarOrdensServicoQueryDto } from './dto/listar-ordens-servico-query.dto';
import { ArquivoEnviado, MAXIMO_FOTOS, TAMANHO_MAXIMO_FOTO } from './fotos';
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

  // o service confere se quem registra é o mecânico responsável pela OS.
  // Aceita JSON ou multipart/form-data com até 3 arquivos no campo "fotos";
  // sem "storage", o multer guarda o arquivo na memória e o service decide se grava
  @Papeis('mecanico')
  @Post(':id/diagnosticos')
  @UseInterceptors(
    FilesInterceptor('fotos', MAXIMO_FOTOS, {
      limits: { fileSize: TAMANHO_MAXIMO_FOTO },
    }),
  )
  registrarDiagnostico(
    @Param('id', ParseIntPipe) id: number,
    @UsuarioAtual() usuario: UsuarioLogado,
    @Body() dto: CriarDiagnosticoDto,
    @UploadedFiles() fotos?: ArquivoEnviado[],
  ) {
    return this.ordensServicoService.registrarDiagnostico(
      id,
      usuario,
      dto,
      fotos,
    );
  }

  // a imagem sai como arquivo (fora do envelope { sucesso, dados }); private: só o navegador guarda
  @Get(':id/fotos/:fotoId')
  @Header('Cache-Control', 'private, max-age=3600')
  async buscarFoto(
    @Param('id', ParseIntPipe) id: number,
    @Param('fotoId', ParseIntPipe) fotoId: number,
    @UsuarioAtual() usuario: UsuarioLogado,
  ) {
    const foto = await this.ordensServicoService.buscarFoto(
      id,
      fotoId,
      usuario,
    );
    return new StreamableFile(foto.dados, { type: foto.tipo });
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
