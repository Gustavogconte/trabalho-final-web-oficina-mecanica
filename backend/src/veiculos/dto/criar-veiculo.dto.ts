import { Transform } from 'class-transformer';
import { IsInt, IsString, Length, Matches, Max, Min } from 'class-validator';

export class CriarVeiculoDto {
  @IsString({ message: 'marca deve ser um texto' })
  @Length(2, 50, { message: 'marca deve ter de 2 a 50 caracteres' })
  marca: string;

  @IsString({ message: 'modelo deve ser um texto' })
  @Length(2, 80, { message: 'modelo deve ter de 2 a 80 caracteres' })
  modelo: string;

  // a placa é gravada em maiúsculas e sem hífen: "abc-1d23" vira "ABC1D23" antes de validar
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string'
      ? value.trim().toUpperCase().replace('-', '')
      : value,
  )
  @IsString({ message: 'placa deve ser um texto' })
  // AAA9999 é a placa antiga e AAA9A99 a do Mercosul
  @Matches(/^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/, {
    message: 'placa deve estar no formato ABC1234 ou ABC1D23',
  })
  placa: string;

  @IsInt({ message: 'anoFabricacao deve ser um número inteiro' })
  @Min(1950, { message: 'anoFabricacao deve ser no mínimo 1950' })
  // o limite é o ano seguinte ao atual, calculado quando a API sobe
  @Max(new Date().getFullYear() + 1, {
    message: 'anoFabricacao não pode passar do ano que vem',
  })
  anoFabricacao: number;
}
