import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Diagnostico } from './diagnostico.entity';

// a foto fica no próprio SQLite: sem pasta de uploads e só sai pela rota que confere o acesso
@Entity('fotos_diagnostico')
export class FotoDiagnostico {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  diagnosticoId: number;

  @ManyToOne(() => Diagnostico, (diagnostico) => diagnostico.fotos, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'diagnosticoId' })
  diagnostico: Diagnostico;

  // tipo conferido pelos primeiros bytes do arquivo: image/jpeg, image/png ou image/webp
  @Column({ length: 20 })
  tipo: string;

  // select: false deixa os bytes fora das consultas; só a rota da foto pede por eles
  @Column({ type: 'blob', select: false })
  dados: Buffer;

  @CreateDateColumn()
  criadoEm: Date;
}
