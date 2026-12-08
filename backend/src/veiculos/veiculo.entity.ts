import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Usuario } from '../usuarios/usuario.entity';

@Entity('veiculos')
export class Veiculo {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 50 })
  marca: string;

  @Column({ length: 80 })
  modelo: string;

  // o unique vale também para os removidos, porque o soft delete mantém a linha no banco
  @Column({ length: 7, unique: true })
  placa: string;

  @Column('int')
  anoFabricacao: number;

  @Column()
  clienteId: number;

  @ManyToOne(() => Usuario)
  @JoinColumn({ name: 'clienteId' })
  cliente: Usuario;

  @CreateDateColumn()
  criadoEm: Date;

  @UpdateDateColumn()
  atualizadoEm: Date;

  // soft delete: o veículo some das listas, mas o histórico continua no banco
  @DeleteDateColumn()
  removidoEm: Date | null;
}
