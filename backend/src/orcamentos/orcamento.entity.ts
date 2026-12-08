import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { OrdemServico } from '../ordens-servico/ordem-servico.entity';
import { ItemOrcamento } from './item-orcamento.entity';

export const STATUS_ORCAMENTO = ['pendente', 'aprovado', 'rejeitado'] as const;
export type StatusOrcamento = (typeof STATUS_ORCAMENTO)[number];

@Entity('orcamentos')
export class Orcamento {
  @PrimaryGeneratedColumn()
  id: number;

  // o @OneToOne com @JoinColumn já cria o índice único: um orçamento por OS
  @Column()
  ordemServicoId: number;

  @OneToOne(() => OrdemServico, (ordemServico) => ordemServico.orcamento)
  @JoinColumn({ name: 'ordemServicoId' })
  ordemServico: OrdemServico;

  @Column({
    type: 'simple-enum',
    enum: STATUS_ORCAMENTO,
    default: 'pendente',
  })
  status: StatusOrcamento;

  // soma dos subtotais, calculada no servidor
  @Column('decimal', { precision: 10, scale: 2 })
  valorTotal: number;

  @Column({ type: 'varchar', length: 500, nullable: true })
  observacao: string | null;

  @Column({ type: 'datetime', nullable: true })
  respondidoEm: Date | null;

  // cascade grava os itens junto com o orçamento
  @OneToMany(() => ItemOrcamento, (item) => item.orcamento, { cascade: true })
  itens: ItemOrcamento[];

  @CreateDateColumn()
  criadoEm: Date;

  @UpdateDateColumn()
  atualizadoEm: Date;
}
