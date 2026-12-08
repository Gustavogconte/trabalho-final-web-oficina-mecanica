import { Injectable, Logger, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';

@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  private readonly logger = new Logger('HTTP');

  use(req: Request, res: Response, next: NextFunction) {
    const inicio = Date.now();

    // registra só quando a resposta termina, porque aí já existem o status e o tempo
    // o corpo fica de fora do log, porque pode ter senha
    res.on('finish', () => {
      const tempo = Date.now() - inicio;
      this.logger.log(
        `${req.method} ${req.originalUrl} ${res.statusCode} ${tempo}ms`,
      );
    });

    next();
  }
}
