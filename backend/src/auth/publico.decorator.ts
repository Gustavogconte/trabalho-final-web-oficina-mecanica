import { SetMetadata } from '@nestjs/common';

export const CHAVE_PUBLICO = 'publico';

// marca a rota como aberta: o AuthGuard deixa passar sem token
export const Publico = () => SetMetadata(CHAVE_PUBLICO, true);
