import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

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
      mensagem = exception.message;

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
