import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Request } from 'express';
import { Papel } from '../usuarios/usuario.entity';

// formato do usuário logado que chega aos controllers
export type UsuarioLogado = {
  id: number;
  email: string;
  papel: Papel;
};

// requisição depois do AuthGuard, que guarda nela o usuário do token
export type RequisicaoComUsuario = Request & { usuario: UsuarioLogado };

// entrega ao controller o usuário que o AuthGuard leu do token
export const UsuarioAtual = createParamDecorator(
  (dados: unknown, context: ExecutionContext) => {
    const req = context.switchToHttp().getRequest<RequisicaoComUsuario>();
    return req.usuario;
  },
);
