import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
  StreamableFile,
} from '@nestjs/common';
import { map } from 'rxjs';

// toda resposta de sucesso sai no formato { sucesso: true, dados };
// arquivo (StreamableFile, como a foto do diagnóstico) sai como está
@Injectable()
export class RespostaInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler) {
    return next
      .handle()
      .pipe(
        map((dados: unknown) =>
          dados instanceof StreamableFile ? dados : { sucesso: true, dados },
        ),
      );
  }
}
