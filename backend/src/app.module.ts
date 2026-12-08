import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    // Lê o arquivo .env e disponibiliza o ConfigService para todos os módulos
    ConfigModule.forRoot({ isGlobal: true }),
  ],
})
export class AppModule {}
