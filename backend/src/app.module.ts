import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LoggerMiddleware } from './comum/logger.middleware';

@Module({
  imports: [
    // Lê o arquivo .env e disponibiliza o ConfigService para todos os módulos
    ConfigModule.forRoot({ isGlobal: true }),
    // forRootAsync espera o ConfigService para montar a conexão com os dados do .env
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'sqlite',
        database: config.getOrThrow<string>('DB_DATABASE'),
        entities: [__dirname + '/**/*.entity{.ts,.js}'],
        // cria e ajusta as tabelas sozinho só fora de produção, porque lá isso pode apagar dados
        synchronize: config.get<string>('NODE_ENV') !== 'production',
      }),
    }),
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    // '*' aplica o log em todas as rotas da API
    consumer.apply(LoggerMiddleware).forRoutes('*');
  }
}
