import type { SituacaoDoPentest, ValidacaoDoPentest } from "../relatorio/tiposDoRelatorio.ts";
import { contarEnderecos, type ValidacaoAgrupada, type Veredito } from "./agruparValidacoes.ts";

export type SituacaoDaCelula = SituacaoDoPentest | "nao_se_aplica";

export interface LinhaDoMapa {
  grupo: ValidacaoAgrupada;
  celulas: SituacaoDaCelula[];
  comFalha: number;
}

export interface MapaDasProtecoes {
  enderecos: string[];
  linhas: LinhaDoMapa[];
}

const ORDEM_DO_VEREDITO: Record<Veredito, number> = { corrigir: 0, em_ordem: 1, sem_resposta: 2 };

function enderecosNaOrdemDaVisita(validacoes: ValidacaoDoPentest[]): string[] {
  return [...new Set(validacoes.map((validacao) => validacao.requisicao.url))];
}

function situacaoNoEndereco(validacoes: ValidacaoDoPentest[]): SituacaoDaCelula {
  if (validacoes.length === 0) {
    return "nao_se_aplica";
  }
  if (validacoes.some((validacao) => validacao.situacao === "falhou")) {
    return "falhou";
  }
  if (validacoes.some((validacao) => validacao.situacao === "passou")) {
    return "passou";
  }
  return "nao_verificada";
}

function montarLinha(grupo: ValidacaoAgrupada, enderecos: string[]): LinhaDoMapa {
  const celulas = enderecos.map((endereco) =>
    situacaoNoEndereco(grupo.validacoes.filter((validacao) => validacao.requisicao.url === endereco)),
  );
  return { grupo, celulas, comFalha: contarEnderecos(grupo).comFalha };
}

function compararLinhas(uma: LinhaDoMapa, outra: LinhaDoMapa): number {
  const porVeredito = ORDEM_DO_VEREDITO[uma.grupo.veredito] - ORDEM_DO_VEREDITO[outra.grupo.veredito];
  return porVeredito !== 0 ? porVeredito : outra.comFalha - uma.comFalha;
}

export function montarMapaDasProtecoes(validacoes: ValidacaoDoPentest[], agrupadas: ValidacaoAgrupada[]): MapaDasProtecoes {
  const enderecos = enderecosNaOrdemDaVisita(validacoes);
  const linhas = agrupadas.map((grupo) => montarLinha(grupo, enderecos)).sort(compararLinhas);
  return { enderecos, linhas };
}

export function faltaEmTodos(linha: LinhaDoMapa): boolean {
  const queSeAplicam = linha.celulas.filter((celula) => celula !== "nao_se_aplica");
  return queSeAplicam.length > 1 && queSeAplicam.every((celula) => celula === "falhou");
}

export function idDaProtecao(grupo: ValidacaoAgrupada): string {
  return `protecao-${grupo.categoria}`;
}

const MILISSEGUNDOS_POR_ENDERECO = 180;
const PAUSA_NO_FIM_EM_MILISSEGUNDOS = 400;

export function duracaoDaConferencia(enderecos: number): number {
  return enderecos * MILISSEGUNDOS_POR_ENDERECO + PAUSA_NO_FIM_EM_MILISSEGUNDOS;
}

export function enderecosConferidosNoTempo(tempo: number, enderecos: number): number {
  return Math.min(enderecos, Math.floor(tempo / MILISSEGUNDOS_POR_ENDERECO));
}

export function linhasQueFaltaramAte(linhas: LinhaDoMapa[], conferidos: number): number {
  return linhas.filter((linha) => linha.celulas.slice(0, conferidos).includes("falhou")).length;
}
