import { useState } from "react";
import { GRUPOS_DO_PENTEST } from "../conteudo/segurancaAtiva.ts";
import type { Acao, ResultadoDoPentest } from "../relatorio/tiposDoRelatorio.ts";
import CabecalhoDoPentest from "./CabecalhoDoPentest.tsx";
import EscopoDoPentest from "./EscopoDoPentest.tsx";
import GrupoDeValidacoes from "./GrupoDeValidacoes.tsx";
import MapaDasProtecoes from "./MapaDasProtecoes.tsx";
import ZonaDoPentest from "./ZonaDoPentest.tsx";
import JanelaDaTarefa from "../zonas/agir/JanelaDaTarefa.tsx";
import PlanoDeAcao from "../zonas/agir/PlanoDeAcao.tsx";
import { acoesDoPentest } from "./acoesDoPentest.ts";
import { agruparPorCategoria, gruposDoVeredito, type ValidacaoAgrupada } from "./agruparValidacoes.ts";
import { idDaProtecao } from "./mapaDasProtecoes.ts";
import { rolarAteOElemento } from "../calculosDeTela/rolagem.ts";
import { comPlural } from "../formatacao/formato.ts";
import "./PainelDaSegurancaAtiva.css";

const EXPLICACAO_DO_PLANO =
  "Uma correção por proteção que faltou, da mais importante para a boa prática. Abra a task para mandar o pedido a quem resolve.";

interface Props {
  pentest: ResultadoDoPentest;
}

function alturaDoCabecalhoFixo(): number {
  return document.querySelector<HTMLElement>(".app__cabecalho-fixo")?.offsetHeight ?? 0;
}

function abrirProtecao(grupo: ValidacaoAgrupada) {
  const item = document.getElementById(idDaProtecao(grupo));
  if (!item) {
    return;
  }
  item.querySelector("details")?.setAttribute("open", "");
  rolarAteOElemento(item, alturaDoCabecalhoFixo(), "smooth");
  item.querySelector<HTMLElement>("summary")?.focus({ preventScroll: true });
}

export default function PainelDaSegurancaAtiva({ pentest }: Props) {
  const [tarefaAberta, setTarefaAberta] = useState<Acao | null>(null);
  const agrupadas = agruparPorCategoria(pentest.validacoes);
  const gruposComItens = GRUPOS_DO_PENTEST.map((grupo) => ({ grupo, itens: gruposDoVeredito(agrupadas, grupo.veredito) })).filter(
    ({ itens }) => itens.length > 0,
  );
  return (
    <section className="painel-da-seguranca-ativa" aria-label="Segurança ativa">
      <CabecalhoDoPentest pentest={pentest} />
      <ZonaDoPentest nome="Conferido">
        <MapaDasProtecoes pentest={pentest} agrupadas={agrupadas} aoAbrirProtecao={abrirProtecao} />
      </ZonaDoPentest>
      <ZonaDoPentest nome="Agir">
        <PlanoDeAcao acoes={acoesDoPentest(agrupadas, pentest)} aoAbrirTarefa={setTarefaAberta} explicacao={EXPLICACAO_DO_PLANO} />
      </ZonaDoPentest>
      <ZonaDoPentest nome="Detalhes">
        <EscopoDoPentest />
        <div className="painel-da-seguranca-ativa__listas">
          {gruposComItens.map(({ grupo, itens }) => (
            <GrupoDeValidacoes key={grupo.veredito} grupo={grupo} itens={itens} />
          ))}
        </div>
        <p className="painel-da-seguranca-ativa__rodape">
          {comPlural(pentest.validacoes.length, "resultado", "resultados")} no arquivo <code>pentest.json</code>. &ldquo;Corrigir&rdquo; indica
          uma proteção ausente, não um ataque que funcionou.
        </p>
      </ZonaDoPentest>
      {tarefaAberta && <JanelaDaTarefa acao={tarefaAberta} aoFechar={() => setTarefaAberta(null)} />}
    </section>
  );
}
