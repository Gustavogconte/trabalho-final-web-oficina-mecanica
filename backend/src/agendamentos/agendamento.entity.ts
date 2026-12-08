import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { OrdemServico } from '../ordens-servico/ordem-servico.entity';
import { Usuario } from '../usuarios/usuario.entity';
import { Veiculo } from '../veiculos/veiculo.entity';

export const TIPOS_AGENDAMENTO = ['manutencao', 'reparacao'] as const;
export type TipoAgendamento = (typeof TIPOS_AGENDAMENTO)[number];

export const STATUS_AGENDAMENTO = [
  'solicitado',
  'confirmado',
  'cancelado',
  'concluido',
] as const;
export type StatusAgendamento = (typeof STATUS_AGENDAMENTO)[number];

@Entity('agendamentos')
export class Agendamento {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  veiculoId: number;

  @ManyToOne(() => Veiculo)
  @JoinColumn({ name: 'veiculoId' })
  veiculo: Veiculo;

  // dono do veículo no momento da solicitação
  @Column()
  clienteId: number;

  @ManyToOne(() => Usuario)
  @JoinColumn({ name: 'clienteId' })
  cliente: Usuario;

  @Column('datetime')
  dataHora: Date;

  @Column({ type: 'simple-enum', enum: TIPOS_AGENDAMENTO })
  tipo: TipoAgendamento;

  @Column({ length: 500 })
  descricao: string;

  @Column({
    type: 'simple-enum',
    enum: STATUS_AGENDAMENTO,
    default: 'solicitado',
  })
  status: StatusAgendamento;

  // observação do administrador
  @Column({ type: 'varchar', length: 300, nullable: true })
  observacao: string | null;

  // lado inverso: a coluna agendamentoId fica na tabela ordens_servico
  @OneToOne(() => OrdemServico, (ordemServico) => ordemServico.agendamento)
  ordemServico: OrdemServico;

  @CreateDateColumn()
  criadoEm: Date;

  @UpdateDateColumn()
  atualizadoEm: Date;
}
