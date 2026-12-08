import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Papel } from '../usuarios/usuario.entity';
import { CHAVE_PAPEIS } from './papeis.decorator';
import { RequisicaoComUsuario } from './usuario-atual.decorator';

// roda depois do AuthGuard, quando o usuário do token já está na requisição
@Injectable()
export class PapeisGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext) {
    const papeis = this.reflector.getAllAndOverride<Papel[]>(CHAVE_PAPEIS, [
      context.getHandler(),
      context.getClass(),
    ]);
    // rota sem @Papeis(): basta estar logado
    if (!papeis) {
      return true;
    }

    const req = context.switchToHttp().getRequest<RequisicaoComUsuario>();
    if (!papeis.includes(req.usuario.papel)) {
      throw new ForbiddenException('Seu perfil não tem acesso a este recurso');
    }
    return true;
  }
}
