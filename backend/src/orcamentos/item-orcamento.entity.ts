import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Orcamento } from './orcamento.entity';

export const TIPOS_ITEM = ['peca', 'servico'] as const;
export type TipoItem = (typeof TIPOS_ITEM)[number];

@Entity('itens_orcamento')
export class ItemOrcamento {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  orcamentoId: number;

  @ManyToOne(() => Orcamento, (orcamento) => orcamento.itens)
  @JoinColumn({ name: 'orcamentoId' })
  orcamento: Orcamento;

  @Column({ type: 'simple-enum', enum: TIPOS_ITEM })
  tipo: TipoItem;

  @Column({ length: 150 })
  descricao: string;

  @Column('int')
  quantidade: number;

  @Column('decimal', { precision: 10, scale: 2 })
  valorUnitario: number;

  // quantidade x valor unitário, calculado no servidor
  @Column('decimal', { precision: 10, scale: 2 })
  subtotal: number;

  // o item não é editado depois de gravado, por isso não tem atualizadoEm
  @CreateDateColumn()
  criadoEm: Date;
}
