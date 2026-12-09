import { PartialType } from '@nestjs/mapped-types';
import { CriarVeiculoDto } from './criar-veiculo.dto';

// os mesmos campos e validações do cadastro, todos opcionais
export class AtualizarVeiculoDto extends PartialType(CriarVeiculoDto) {}
