import { useState } from "react";
import ControlesDoReplay from "../zonas/rastreado/ControlesDoReplay.tsx";
import { usarRelogioDoReplay } from "../hooks/usarRelogioDoReplay.ts";
import { DESCRICAO_DA_VALIDACAO } from "../conteudo/segurancaAtiva.ts";
import type { ResultadoDoPentest } from "../relatorio/tiposDoRelatorio.ts";
import { comPlural } from "../formatacao/formato.ts";
import { gruposDoVeredito, type ValidacaoAgrupada } from "./agruparValidacoes.ts";
import {
  duracaoDaConferencia,
  enderecosConferidosNoTempo,
  faltaEmTodos,
  linhasQueFaltaramAte,
  montarMapaDasProtecoes,
  type LinhaDoMapa,
  type SituacaoDaCelula,
} from "./mapaDasProtecoes.ts";
import MancheteDoMapa from "./MancheteDoMapa.tsx";
import "../zonas/rastreado/ReplayDaVisita.css";
import "./MapaDasProtecoes.css";

const NOME_DA_CELULA: Record<SituacaoDaCelula, string> = {
  falhou: "faltou",
  passou: "em ordem",
  nao_verificada: "não conferido",
  nao_se_aplica: "não se aplica",
};

interface Props {
  pentest: ResultadoDoPentest;
  agrupadas: ValidacaoAgrupada[];
  aoAbrirProtecao: (grupo: ValidacaoAgrupada) => void;
}

function classeDaCelula(celula: SituacaoDaCelula, posicao: number, conferidos: number, emFoco: number | null): string {
  const classes = ["mapa-das-protecoes__celula"];
  classes.push(posicao < conferidos ? `mapa-das-protecoes__celula--${celula}` : "mapa-das-protecoes__celula--pendente");
  if (posicao === emFoco) {
    classes.push("mapa-das-protecoes__celula--em-foco");
  }
  return classes.join(" ");
}

function descreverLinha(linha: LinhaDoMapa, totalDeEnderecos: number): string {
  const nome = DESCRICAO_DA_VALIDACAO[linha.grupo.categoria].nome;
  if (linha.comFalha === 0) {
    return `${nome}: sem falta nos endereços conferidos`;
  }
  return `${nome}: faltou em ${linha.comFalha} de ${comPlural(totalDeEnderecos, "endereço", "endereços")}`;
}

export default function MapaDasProtecoes({ pentest, agrupadas, aoAbrirProtecao }: Props) {
  const mapa = montarMapaDasProtecoes(pentest.validacoes, agrupadas);
  const totalDeEnderecos = mapa.enderecos.length;
  const duracao = duracaoDaConferencia(totalDeEnderecos);
  const relogio = usarRelogioDoReplay(duracao, "conferencia");
  const conferidos = enderecosConferidosNoTempo(relogio.tempo, totalDeEnderecos);
  const terminou = conferidos >= totalDeEnderecos;
  const [enderecoSobOMouse, setEnderecoSobOMouse] = useState<number | null>(null);
  const enderecoDaVarredura = relogio.tocando && conferidos > 0 ? conferidos - 1 : null;
  const enderecoEmFoco = enderecoDaVarredura ?? enderecoSobOMouse;
  const colunas = { gridTemplateColumns: `repeat(${totalDeEnderecos}, minmax(0, 18px))` };
  const corrigir = gruposDoVeredito(agrupadas, "corrigir").length;
  const faltaramAteAgora = linhasQueFaltaramAte(mapa.linhas, conferidos);

  return (
    <section className="mapa-das-protecoes" aria-labelledby="mapa-das-protecoes-titulo">
      <div className="mapa-das-protecoes__texto">
        <h2 id="mapa-das-protecoes-titulo">As proteções, endereço por endereço</h2>
        <p className="mapa-das-protecoes__explicacao">
          Com a sua autorização, o Rastro pediu {comPlural(totalDeEnderecos, "página", "páginas")} ao site e conferiu as proteções que
          vieram na resposta. Nenhum ataque foi feito, e nada aqui muda a nota.
        </p>
        <p className="mapa-das-protecoes__manchete" aria-live="polite">
          {terminou ? (
            <MancheteDoMapa
              enderecos={totalDeEnderecos}
              protecoes={agrupadas.length}
              faltaram={corrigir}
              emTodos={mapa.linhas.filter(faltaEmTodos).length}
            />
          ) : (
            <>Conferindo o endereço {Math.max(conferidos, 1)} de {totalDeEnderecos}…</>
          )}
        </p>
        <dl className="replay__contagem">
          <div>
            <dt>Endereços</dt>
            <dd>
              {conferidos}
              <span>/{totalDeEnderecos}</span>
            </dd>
          </div>
          <div>
            <dt>A corrigir</dt>
            <dd key={faltaramAteAgora} className={faltaramAteAgora > 0 ? "replay__contagem--alerta" : ""}>
              {faltaramAteAgora}
              <span>/{agrupadas.length}</span>
            </dd>
          </div>
        </dl>
        <ControlesDoReplay
          relogio={relogio}
          duracaoDoReplay={duracao}
          oQue="a conferência"
          rotuloDaLinhaDoTempo="Momento da conferência"
          textoDoTotal={comPlural(totalDeEnderecos, "endereço", "endereços")}
        />
      </div>
      <div
        className={relogio.tocando ? "mapa-das-protecoes__grade mapa-das-protecoes__grade--tocando" : "mapa-das-protecoes__grade"}
        onMouseLeave={() => setEnderecoSobOMouse(null)}
      >
        <div className="mapa-das-protecoes__eixo" aria-hidden="true">
          endereços 1 → {totalDeEnderecos}
        </div>
        <ul className="mapa-das-protecoes__linhas">
          {mapa.linhas.map((linha) => (
            <li key={linha.grupo.categoria} className="mapa-das-protecoes__linha">
              <button
                type="button"
                className={`mapa-das-protecoes__protecao mapa-das-protecoes__protecao--${linha.grupo.veredito}`}
                onClick={() => aoAbrirProtecao(linha.grupo)}
                aria-label={`${descreverLinha(linha, totalDeEnderecos)}. Ver o detalhe.`}
              >
                {DESCRICAO_DA_VALIDACAO[linha.grupo.categoria].nome}
              </button>
              <div className="mapa-das-protecoes__celulas" style={colunas} aria-hidden="true">
                {linha.celulas.map((celula, posicao) => (
                  <span
                    key={mapa.enderecos[posicao]}
                    className={classeDaCelula(celula, posicao, conferidos, enderecoEmFoco)}
                    title={`${mapa.enderecos[posicao]} · ${NOME_DA_CELULA[celula]}`}
                    onMouseEnter={() => setEnderecoSobOMouse(posicao)}
                    onClick={() => setEnderecoSobOMouse(posicao)}
                  />
                ))}
              </div>
            </li>
          ))}
        </ul>
        <p className="mapa-das-protecoes__endereco" aria-live="polite">
          {enderecoEmFoco === null ? (
            "Passe o mouse num quadrado para ver o endereço."
          ) : (
            <>
              Endereço {enderecoEmFoco + 1}: <code>{mapa.enderecos[enderecoEmFoco]}</code>
            </>
          )}
        </p>
        <ul className="mapa-das-protecoes__legenda" aria-label="Legenda do mapa">
          <li><span className="mapa-das-protecoes__celula mapa-das-protecoes__celula--falhou" /> faltou</li>
          <li><span className="mapa-das-protecoes__celula mapa-das-protecoes__celula--passou" /> em ordem</li>
          <li><span className="mapa-das-protecoes__celula mapa-das-protecoes__celula--nao_verificada" /> não conferido</li>
          <li><span className="mapa-das-protecoes__celula mapa-das-protecoes__celula--nao_se_aplica" /> não se aplica</li>
        </ul>
      </div>
    </section>
  );
}
