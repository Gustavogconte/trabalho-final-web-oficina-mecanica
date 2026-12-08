import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Agendamento } from '../agendamentos/agendamento.entity';
import { Orcamento } from '../orcamentos/orcamento.entity';
import { Usuario } from '../usuarios/usuario.entity';
import { Veiculo } from '../veiculos/veiculo.entity';
import { Diagnostico } from './diagnostico.entity';

export const STATUS_ORDEM_SERVICO = [
  'aberta',
  'em_diagnostico',
  'aguardando_aprovacao',
  'aprovada',
  'em_execucao',
  'concluida',
  'cancelada',
] as const;
export type StatusOrdemServico = (typeof STATUS_ORDEM_SERVICO)[number];

@Entity('ordens_servico')
export class OrdemServico {
  @PrimaryGeneratedColumn()
  id: number;

  // o @OneToOne com @JoinColumn já cria o índice único: uma OS por agendamento
  @Column()
  agendamentoId: number;

  @OneToOne(() => Agendamento, (agendamento) => agendamento.ordemServico)
  @JoinColumn({ name: 'agendamentoId' })
  agendamento: Agendamento;

  @Column()
  veiculoId: number;

  @ManyToOne(() => Veiculo)
  @JoinColumn({ name: 'veiculoId' })
  veiculo: Veiculo;

  // mecânico responsável
  @Column()
  mecanicoId: number;

  @ManyToOne(() => Usuario)
  @JoinColumn({ name: 'mecanicoId' })
  mecanico: Usuario;

  @Column({
    type: 'simple-enum',
    enum: STATUS_ORDEM_SERVICO,
    default: 'aberta',
  })
  status: StatusOrdemServico;

  @Column({ type: 'datetime', nullable: true })
  concluidaEm: Date | null;

  @OneToMany(() => Diagnostico, (diagnostico) => diagnostico.ordemServico)
  diagnosticos: Diagnostico[];

  @OneToOne(() => Orcamento, (orcamento) => orcamento.ordemServico)
  orcamento: Orcamento;

  @CreateDateColumn()
  criadoEm: Date;

  @UpdateDateColumn()
  atualizadoEm: Date;
}
