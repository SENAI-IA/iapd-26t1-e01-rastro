import { useId, useRef } from "react";
import Icone from "../basicos/Icone.tsx";
import {
  baixarArquivo,
  guiaComoUsar,
  paginaDoPentest,
  planilhaDeFalhas,
  relatorioCompleto,
  type ArquivoParaBaixar,
} from "../exportacao/arquivosParaBaixar.ts";
import { comPlural } from "../formatacao/formato.ts";
import { usarMenuAberto } from "../hooks/usarMenuAberto.ts";
import type { Relatorio, ResultadoDoPentest } from "../relatorio/tiposDoRelatorio.ts";
import OpcaoDeBaixar from "./OpcaoDeBaixar.tsx";
import "./MenuDeBaixar.css";

interface Props {
  relatorio: Relatorio | null;
  pentestAvulso: ResultadoDoPentest | null;
}

function descricaoDaPlanilha(falhas: number): string {
  if (falhas === 0) {
    return "Nenhuma falha conhecida: a planilha sai só com o cabeçalho.";
  }
  return `${comPlural(falhas, "falha conhecida", "falhas conhecidas")}, uma por linha, com nota, prioridade e versão corrigida.`;
}

export default function MenuDeBaixar({ relatorio, pentestAvulso }: Props) {
  const caixa = useRef<HTMLDivElement>(null);
  const menu = usarMenuAberto(caixa);
  const idDaLista = useId();
  const baixar = (arquivo: ArquivoParaBaixar) => {
    baixarArquivo(arquivo);
    menu.fechar();
  };

  return (
    <div className="menu-de-baixar" ref={caixa}>
      <button
        type="button"
        className="menu-de-baixar__botao"
        onClick={menu.alternar}
        aria-expanded={menu.aberto}
        aria-controls={idDaLista}
        title="Baixar para compartilhar: planilha de falhas, relatório ou guia"
      >
        <Icone nome="baixar" tamanho={16} />
        <span className="barra-superior__rotulo">Baixar</span>
      </button>
      {menu.aberto && (
        <div className="menu-de-baixar__lista" id={idDaLista}>
          {relatorio && (
            <>
              <OpcaoDeBaixar
                titulo="Falhas das bibliotecas (CSV)"
                descricao={descricaoDaPlanilha(relatorio.achados.length)}
                aoEscolher={() => baixar(planilhaDeFalhas(relatorio))}
              />
              <OpcaoDeBaixar
                titulo="Relatório completo (HTML)"
                descricao="Um arquivo só, com todas as abas: abre sozinho no navegador e pode ir por e-mail ou chat. Não leva o login do site."
                aoEscolher={() => baixar(relatorioCompleto(relatorio))}
              />
            </>
          )}
          {pentestAvulso && (
            <OpcaoDeBaixar
              titulo="Segurança ativa (HTML)"
              descricao="Esta página num arquivo só: abre sozinha no navegador e pode ir por e-mail ou chat. Não leva cookies nem a query string."
              aoEscolher={() => baixar(paginaDoPentest(pentestAvulso))}
            />
          )}
          <OpcaoDeBaixar
            titulo="Guia Como usar (HTML)"
            descricao="Só o passo a passo, sem os dados desta análise: para mandar a quem vai começar a usar o Rastro."
            aoEscolher={() => baixar(guiaComoUsar())}
          />
        </div>
      )}
    </div>
  );
}
