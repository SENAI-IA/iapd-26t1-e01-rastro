import type { Acao } from "../../relatorio/tiposDoRelatorio.ts";
import ItemDoPlanoDeAcao from "./ItemDoPlanoDeAcao.tsx";
import "./PlanoDeAcao.css";

const EXPLICACAO_DA_ANALISE = "Correções em ordem de prioridade e, dentro dela, da maior nota para a menor.";

interface Props {
  acoes: Acao[];
  aoAbrirTarefa: (acao: Acao) => void;
  explicacao?: string;
}

export default function PlanoDeAcao({ acoes, aoAbrirTarefa, explicacao = EXPLICACAO_DA_ANALISE }: Props) {
  const cabecalho = (
    <div>
      <h2 id="plano-de-acao-titulo">O que fazer agora</h2>
      <p>{explicacao}</p>
    </div>
  );
  if (acoes.length === 0) {
    return (
      <section className="plano-de-acao" aria-labelledby="plano-de-acao-titulo">
        {cabecalho}
        <p className="plano-de-acao__vazio">Nada a corrigir nesta gravação.</p>
      </section>
    );
  }
  return (
    <section className="plano-de-acao" aria-labelledby="plano-de-acao-titulo">
      {cabecalho}
      <ol className="plano-de-acao__lista">
        {acoes.map((acao, indice) => (
          <ItemDoPlanoDeAcao key={acao.id} acao={acao} posicao={indice + 1} aoAbrirTarefa={aoAbrirTarefa} />
        ))}
      </ol>
    </section>
  );
}
