import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { map } from 'rxjs';

// toda resposta de sucesso sai no formato { sucesso: true, dados }
@Injectable()
export class RespostaInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler) {
    return next
      .handle()
      .pipe(map((dados: unknown) => ({ sucesso: true, dados })));
  }
}
