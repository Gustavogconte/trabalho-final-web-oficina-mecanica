import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthGuard } from './auth/auth.guard';
import { AuthModule } from './auth/auth.module';
import { PapeisGuard } from './auth/papeis.guard';
import { LoggerMiddleware } from './comum/logger.middleware';
import { UsuariosModule } from './usuarios/usuarios.module';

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
    UsuariosModule,
    AuthModule,
  ],
  // guards globais: rodam antes de toda rota, na ordem desta lista
  providers: [
    { provide: APP_GUARD, useClass: AuthGuard },
    // depois do AuthGuard, porque precisa do usuário que ele leu do token
    { provide: APP_GUARD, useClass: PapeisGuard },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    // '*' aplica o log em todas as rotas da API
    consumer.apply(LoggerMiddleware).forRoutes('*');
  }
}
