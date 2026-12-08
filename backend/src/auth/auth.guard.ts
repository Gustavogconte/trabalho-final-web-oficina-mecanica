import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { Papel } from '../usuarios/usuario.entity';
import { CHAVE_PUBLICO } from './publico.decorator';
import { RequisicaoComUsuario } from './usuario-atual.decorator';

// guard global: toda rota pede token, menos as marcadas com @Publico()
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext) {
    // procura o @Publico() no método e depois na classe do controller
    const publica = this.reflector.getAllAndOverride<boolean>(CHAVE_PUBLICO, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (publica) {
      return true;
    }

    const req = context.switchToHttp().getRequest<RequisicaoComUsuario>();

    // o token vem no cabeçalho Authorization: Bearer <token>
    const [tipo, token] = req.headers.authorization?.split(' ') ?? [];
    if (tipo !== 'Bearer' || !token) {
      throw new UnauthorizedException('Token não informado');
    }

    try {
      // confere a assinatura com o JWT_SECRET e a validade de 1h
      const payload = await this.jwtService.verifyAsync<{
        sub: number;
        email: string;
        papel: Papel;
      }>(token);
      req.usuario = {
        id: payload.sub,
        email: payload.email,
        papel: payload.papel,
      };
    } catch {
      throw new UnauthorizedException('Token inválido ou expirado');
    }

    return true;
  }
}
