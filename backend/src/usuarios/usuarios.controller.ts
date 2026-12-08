import { Controller, Get, Query } from '@nestjs/common';
import { Papeis } from '../auth/papeis.decorator';
import { ListarUsuariosQueryDto } from './dto/listar-usuarios-query.dto';
import { UsuariosService } from './usuarios.service';

@Controller('usuarios')
export class UsuariosController {
  constructor(private readonly usuariosService: UsuariosService) {}

  // o admin usa a lista, por exemplo, para escolher o mecânico de um agendamento
  @Papeis('admin')
  @Get()
  listar(@Query() query: ListarUsuariosQueryDto) {
    return this.usuariosService.listar(query);
  }
}
