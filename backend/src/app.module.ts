import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AgendamentosModule } from './agendamentos/agendamentos.module';
import { AuthGuard } from './auth/auth.guard';
import { AuthModule } from './auth/auth.module';
import { PapeisGuard } from './auth/papeis.guard';
import { LoggerMiddleware } from './comum/logger.middleware';
import { OrcamentosModule } from './orcamentos/orcamentos.module';
import { OrdensServicoModule } from './ordens-servico/ordens-servico.module';
import { RelatoriosModule } from './relatorios/relatorios.module';
import { UsuariosModule } from './usuarios/usuarios.module';
import { VeiculosModule } from './veiculos/veiculos.module';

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
    // até 100 requisições por minuto em cada rota para o mesmo IP (ttl em milissegundos)
    ThrottlerModule.forRoot({
      throttlers: [{ ttl: 60000, limit: 100 }],
      errorMessage: 'Muitas requisições. Tente de novo daqui a pouco.',
    }),
    UsuariosModule,
    VeiculosModule,
    OrdensServicoModule,
    OrcamentosModule,
    RelatoriosModule,
    AuthModule,
    AgendamentosModule,
  ],
  // guards globais: rodam antes de toda rota, na ordem desta lista
  providers: [
    // primeiro o limite de requisições, para barrar o excesso antes de conferir o token
    { provide: APP_GUARD, useClass: ThrottlerGuard },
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
