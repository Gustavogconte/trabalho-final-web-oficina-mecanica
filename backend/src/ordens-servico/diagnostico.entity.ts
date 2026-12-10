import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { FotoDiagnostico } from './foto-diagnostico.entity';
import { OrdemServico } from './ordem-servico.entity';

@Entity('diagnosticos')
export class Diagnostico {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  ordemServicoId: number;

  @ManyToOne(() => OrdemServico, (ordemServico) => ordemServico.diagnosticos)
  @JoinColumn({ name: 'ordemServicoId' })
  ordemServico: OrdemServico;

  // o que foi constatado
  @Column({ length: 1000 })
  descricao: string;

  // serviços recomendados
  @Column({ length: 1000 })
  servicosNecessarios: string;

  // o diagnóstico não é editado depois de registrado, por isso não tem atualizadoEm
  @CreateDateColumn()
  criadoEm: Date;

  // cascade insert: as fotos são gravadas junto com o diagnóstico, na mesma transação
  @OneToMany(() => FotoDiagnostico, (foto) => foto.diagnostico, {
    cascade: ['insert'],
  })
  fotos: FotoDiagnostico[];
}
