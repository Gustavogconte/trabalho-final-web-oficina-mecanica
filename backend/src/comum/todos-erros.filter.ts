import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

// o multer (upload das fotos do diagnóstico) responde em inglês quando um limite estoura
function traduzirErroDeUpload(mensagem: string) {
  if (mensagem === 'File too large') {
    return 'Cada foto pode ter no máximo 2 MB';
  }
  if (
    mensagem.startsWith('Unexpected file field') ||
    mensagem === 'Too many files'
  ) {
    return 'Envie no máximo 3 fotos, no campo "fotos"';
  }
  return mensagem;
}

// @Catch() vazio pega qualquer erro, inclusive os que não são do Nest
@Catch()
export class TodosErrosFilter implements ExceptionFilter {
  private readonly logger = new Logger('Erro');

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const req = ctx.getRequest<Request>();
    const res = ctx.getResponse<Response>();

    let status = 500;
    let mensagem = 'Erro interno do servidor';
    let detalhes: string[] | undefined;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      mensagem = traduzirErroDeUpload(exception.message);

      // o ValidationPipe manda uma lista com uma mensagem para cada campo
      const resposta = exception.getResponse() as { message?: unknown };
      if (Array.isArray(resposta.message)) {
        mensagem = 'Dados inválidos';
        detalhes = resposta.message as string[];
      }
    } else {
      // erro inesperado: o stack fica só no log, nunca vai para o cliente
      this.logger.error(
        exception instanceof Error ? exception.stack : exception,
      );
    }

    res.status(status).json({
      sucesso: false,
      erro: { status, mensagem, detalhes },
      caminho: req.url,
      timestamp: new Date().toISOString(),
    });
  }
}
