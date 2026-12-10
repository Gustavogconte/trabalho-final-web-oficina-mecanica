import { Column } from 'typeorm';

export const UFS = [
  'AC',
  'AL',
  'AP',
  'AM',
  'BA',
  'CE',
  'DF',
  'ES',
  'GO',
  'MA',
  'MT',
  'MS',
  'MG',
  'PA',
  'PB',
  'PR',
  'PE',
  'PI',
  'RJ',
  'RN',
  'RS',
  'RO',
  'RR',
  'SC',
  'SP',
  'SE',
  'TO',
] as const;

// colunas embutidas na tabela de usuários (enderecoCep, enderecoCidade...):
// nulas para mecânico e admin, obrigatórias no cadastro de cliente
export class Endereco {
  // só os 8 dígitos, sem hífen
  @Column({ type: 'varchar', length: 8, nullable: true })
  cep: string | null;

  @Column({ type: 'varchar', length: 150, nullable: true })
  logradouro: string | null;

  // texto para aceitar "S/N" e "120A"
  @Column({ type: 'varchar', length: 10, nullable: true })
  numero: string | null;

  @Column({ type: 'varchar', length: 60, nullable: true })
  complemento: string | null;

  @Column({ type: 'varchar', length: 80, nullable: true })
  bairro: string | null;

  @Column({ type: 'varchar', length: 80, nullable: true })
  cidade: string | null;

  @Column({ type: 'varchar', length: 2, nullable: true })
  uf: string | null;
}
