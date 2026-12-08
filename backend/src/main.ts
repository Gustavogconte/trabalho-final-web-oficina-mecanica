import { Logger, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { RespostaInterceptor } from './comum/resposta.interceptor';
import { TodosErrosFilter } from './comum/todos-erros.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);

  // helmet liga os cabeçalhos de segurança do HTTP e esconde que a API usa Express
  app.use(helmet());

  // só as origens do .env podem chamar a API pelo navegador
  const origens = (config.get<string>('CORS_ORIGIN') ?? 'http://localhost:3000')
    .split(',')
    .map((origem) => origem.trim());
  app.enableCors({ origin: origens });

  // sucesso sai como { sucesso: true, dados } e erro como { sucesso: false, erro }
  app.useGlobalInterceptors(new RespostaInterceptor());
  app.useGlobalFilters(new TodosErrosFilter());

  // todo body e toda query passam pelo DTO: campo que não está no DTO responde 400
  // e o transform entrega ao controller a classe do DTO com os tipos convertidos
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // O Next.js ocupa a porta 3000, então a API usa a 3001 por padrão
  const porta = Number(config.get<string>('PORT') ?? 3001);
  const ambiente = config.get<string>('NODE_ENV') ?? 'development';

  await app.listen(porta);
  Logger.log(
    `API rodando em http://localhost:${porta} (${ambiente})`,
    'Bootstrap',
  );
}

void bootstrap();
