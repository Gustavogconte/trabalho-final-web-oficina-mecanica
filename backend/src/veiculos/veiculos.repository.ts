import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Like, Repository } from 'typeorm';
import { ListarVeiculosQueryDto } from './dto/listar-veiculos-query.dto';
import { Veiculo } from './veiculo.entity';

@Injectable()
export class VeiculosRepository {
  constructor(
    @InjectRepository(Veiculo)
    private readonly repositorio: Repository<Veiculo>,
  ) {}

  // withDeleted inclui os removidos, porque a placa continua ocupada depois do soft delete
  buscarPorPlacaInclusiveRemovidos(placa: string) {
    return this.repositorio.findOne({ where: { placa }, withDeleted: true });
  }

  criar(dados: Partial<Veiculo>) {
    return this.repositorio.save(this.repositorio.create(dados));
  }

  // clienteId undefined não filtra: é o caso do admin, que vê todos
  listar(query: ListarVeiculosQueryDto, clienteId?: number) {
    // cada objeto da lista é uma condição do OR; a placa é gravada sem hífen
    const where = query.busca
      ? [
          { clienteId, placa: Like(`%${query.busca.replace('-', '')}%`) },
          { clienteId, modelo: Like(`%${query.busca}%`) },
        ]
      : { clienteId };

    return this.repositorio.findAndCount({
      where,
      relations: { cliente: true },
      // do dono vem só o id e o nome
      select: {
        id: true,
        marca: true,
        modelo: true,
        placa: true,
        anoFabricacao: true,
        clienteId: true,
        criadoEm: true,
        atualizadoEm: true,
        cliente: { id: true, nome: true },
      },
      // os cadastrados por último aparecem primeiro
      order: { id: 'DESC' },
      skip: (query.pagina - 1) * query.limite,
      take: query.limite,
    });
  }
}
