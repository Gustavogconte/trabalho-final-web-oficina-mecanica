"use client"

import { useFormContext } from "react-hook-form"
import { type EnderecoForm, UFS } from "@/lib/schemas/endereco"
import Campo from "./Campo"
import Selecao from "./Selecao"

const OPCOES_UF = UFS.map((uf) => ({ valor: uf, rotulo: uf }))

/**
 * Campos de endereço para qualquer formulário que tenha `endereco` no schema.
 * Lê o register e os erros do FormProvider mais próximo (useFormContext),
 * assim o cadastro e as telas do admin usam o mesmo grupo de campos.
 */
export default function CamposEndereco({ errosServidor }: { errosServidor?: string[] }) {
  const {
    register,
    formState: { errors },
  } = useFormContext<{ endereco: EnderecoForm }>()
  const erro = errors.endereco

  return (
    <fieldset className="space-y-4">
      <legend className="text-sm font-semibold text-zinc-900">Endereço</legend>
      {/* erro geral do grupo, vindo da Server Action ou do refine do schema */}
      {erro?.message || errosServidor?.[0] ? (
        <p role="alert" className="text-sm text-red-700">
          {erro?.message ?? errosServidor?.[0]}
        </p>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-6">
        <div className="sm:col-span-2">
          <Campo
            id="endereco-cep"
            rotulo="CEP"
            inputMode="numeric"
            autoComplete="postal-code"
            maxLength={9}
            placeholder="85902-000"
            erro={erro?.cep?.message}
            {...register("endereco.cep")}
          />
        </div>
        <div className="sm:col-span-4">
          <Campo
            id="endereco-logradouro"
            rotulo="Rua ou avenida"
            autoComplete="address-line1"
            maxLength={150}
            erro={erro?.logradouro?.message}
            {...register("endereco.logradouro")}
          />
        </div>
        <div className="sm:col-span-2">
          <Campo
            id="endereco-numero"
            rotulo="Número"
            maxLength={10}
            dica="Use S/N se não tiver."
            erro={erro?.numero?.message}
            {...register("endereco.numero")}
          />
        </div>
        <div className="sm:col-span-4">
          <Campo
            id="endereco-complemento"
            rotulo="Complemento (opcional)"
            autoComplete="address-line2"
            maxLength={60}
            erro={erro?.complemento?.message}
            {...register("endereco.complemento")}
          />
        </div>
        <div className="sm:col-span-3">
          <Campo
            id="endereco-bairro"
            rotulo="Bairro"
            maxLength={80}
            erro={erro?.bairro?.message}
            {...register("endereco.bairro")}
          />
        </div>
        <div className="sm:col-span-2">
          <Campo
            id="endereco-cidade"
            rotulo="Cidade"
            autoComplete="address-level2"
            maxLength={80}
            erro={erro?.cidade?.message}
            {...register("endereco.cidade")}
          />
        </div>
        <div className="sm:col-span-1">
          <Selecao
            id="endereco-uf"
            rotulo="UF"
            opcoes={OPCOES_UF}
            opcaoVazia="--"
            autoComplete="address-level1"
            erro={erro?.uf?.message}
            {...register("endereco.uf")}
          />
        </div>
      </div>
    </fieldset>
  )
}
