import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export const PAPEIS = ['cliente', 'mecanico', 'admin'] as const;
export type Papel = (typeof PAPEIS)[number];

@Entity('usuarios')
export class Usuario {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 100 })
  nome: string;

  // o service grava sempre em minúsculas
  @Column({ length: 150, unique: true })
  email: string;

  // hash do bcrypt; select: false deixa a senha fora das consultas
  @Column({ select: false })
  senha: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  telefone: string | null;

  @Column({ type: 'simple-enum', enum: PAPEIS, default: 'cliente' })
  papel: Papel;

  // conta desativada pelo admin não entra mais; o histórico (OS, agendamentos) continua
  @Column({ default: true })
  ativo: boolean;

  @CreateDateColumn()
  criadoEm: Date;

  @UpdateDateColumn()
  atualizadoEm: Date;
}
