import { useState } from "react";
import { DESCRICAO_DA_VALIDACAO } from "../conteudo/segurancaAtiva.ts";
import type { ResultadoDoPentest } from "../relatorio/tiposDoRelatorio.ts";
import { comPlural } from "../formatacao/formato.ts";
import { gruposDoVeredito, type ValidacaoAgrupada } from "./agruparValidacoes.ts";
import { faltaEmTodos, montarMapaDasProtecoes, type LinhaDoMapa, type SituacaoDaCelula } from "./mapaDasProtecoes.ts";
import MancheteDoMapa from "./MancheteDoMapa.tsx";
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

function descreverLinha(linha: LinhaDoMapa, totalDeEnderecos: number): string {
  const nome = DESCRICAO_DA_VALIDACAO[linha.grupo.categoria].nome;
  if (linha.comFalha === 0) {
    return `${nome}: sem falta nos endereços conferidos`;
  }
  return `${nome}: faltou em ${linha.comFalha} de ${comPlural(totalDeEnderecos, "endereço", "endereços")}`;
}

export default function MapaDasProtecoes({ pentest, agrupadas, aoAbrirProtecao }: Props) {
  const mapa = montarMapaDasProtecoes(pentest.validacoes, agrupadas);
  const [enderecoEmFoco, setEnderecoEmFoco] = useState<number | null>(null);
  const colunas = { gridTemplateColumns: `repeat(${mapa.enderecos.length}, minmax(0, 18px))` };
  const corrigir = gruposDoVeredito(agrupadas, "corrigir").length;
  const contagem = [
    { rotulo: "A corrigir", valor: corrigir, classe: "mapa-das-protecoes__total--corrigir" },
    { rotulo: "Em ordem", valor: gruposDoVeredito(agrupadas, "em_ordem").length, classe: "" },
    { rotulo: "Não conferido", valor: gruposDoVeredito(agrupadas, "sem_resposta").length, classe: "" },
  ];

  return (
    <section className="mapa-das-protecoes" aria-labelledby="mapa-das-protecoes-titulo">
      <div className="mapa-das-protecoes__texto">
        <h2 id="mapa-das-protecoes-titulo">As proteções, endereço por endereço</h2>
        <p className="mapa-das-protecoes__explicacao">
          Com a sua autorização, o Rastro pediu {comPlural(mapa.enderecos.length, "página", "páginas")} ao site e conferiu as proteções que
          vieram na resposta. Nenhum ataque foi feito, e nada aqui muda a nota.
        </p>
        <p className="mapa-das-protecoes__manchete">
          <MancheteDoMapa
            enderecos={mapa.enderecos.length}
            protecoes={agrupadas.length}
            faltaram={corrigir}
            emTodos={mapa.linhas.filter(faltaEmTodos).length}
          />
        </p>
        <dl className="mapa-das-protecoes__contagem">
          {contagem.map((item) => (
            <div key={item.rotulo}>
              <dt>{item.rotulo}</dt>
              <dd className={item.classe}>
                {item.valor}
                <span>/{agrupadas.length}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="mapa-das-protecoes__grade" onMouseLeave={() => setEnderecoEmFoco(null)}>
        <div className="mapa-das-protecoes__eixo" aria-hidden="true">
          endereços 1 → {mapa.enderecos.length}
        </div>
        <ul className="mapa-das-protecoes__linhas">
          {mapa.linhas.map((linha) => (
            <li key={linha.grupo.categoria} className="mapa-das-protecoes__linha">
              <button
                type="button"
                className={`mapa-das-protecoes__protecao mapa-das-protecoes__protecao--${linha.grupo.veredito}`}
                onClick={() => aoAbrirProtecao(linha.grupo)}
                aria-label={`${descreverLinha(linha, mapa.enderecos.length)}. Ver o detalhe.`}
              >
                {DESCRICAO_DA_VALIDACAO[linha.grupo.categoria].nome}
              </button>
              <div className="mapa-das-protecoes__celulas" style={colunas} aria-hidden="true">
                {linha.celulas.map((celula, posicao) => (
                  <span
                    key={mapa.enderecos[posicao]}
                    className={`mapa-das-protecoes__celula mapa-das-protecoes__celula--${celula}${posicao === enderecoEmFoco ? " mapa-das-protecoes__celula--em-foco" : ""}`}
                    title={`${mapa.enderecos[posicao]} · ${NOME_DA_CELULA[celula]}`}
                    onMouseEnter={() => setEnderecoEmFoco(posicao)}
                    onClick={() => setEnderecoEmFoco(posicao)}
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
