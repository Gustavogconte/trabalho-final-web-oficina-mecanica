import { SetMetadata } from '@nestjs/common';
import { Papel } from '../usuarios/usuario.entity';

export const CHAVE_PAPEIS = 'papeis';

// lista os papéis que podem usar a rota, por exemplo @Papeis('admin')
export const Papeis = (...papeis: Papel[]) => SetMetadata(CHAVE_PAPEIS, papeis);
