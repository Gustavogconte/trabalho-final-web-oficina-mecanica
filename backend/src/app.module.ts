import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { LoggerMiddleware } from './comum/logger.middleware';

@Module({
  imports: [
    // Lê o arquivo .env e disponibiliza o ConfigService para todos os módulos
    ConfigModule.forRoot({ isGlobal: true }),
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    // '*' aplica o log em todas as rotas da API
    consumer.apply(LoggerMiddleware).forRoutes('*');
  }
}
