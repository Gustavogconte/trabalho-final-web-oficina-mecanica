import { IsIn } from 'class-validator';

export const DECISOES_ORCAMENTO = ['aprovado', 'rejeitado'] as const;
export type DecisaoOrcamento = (typeof DECISOES_ORCAMENTO)[number];

export class ResponderOrcamentoDto {
  @IsIn(DECISOES_ORCAMENTO, {
    message: 'decisao deve ser aprovado ou rejeitado',
  })
  decisao: DecisaoOrcamento;
}
