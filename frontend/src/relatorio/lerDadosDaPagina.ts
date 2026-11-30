import type { Relatorio, ResultadoDoPentest } from "./tiposDoRelatorio.ts";

export interface DadosDaPagina {
  relatorio: Relatorio | null;
  pentestAvulso: ResultadoDoPentest | null;
}

const PAGINA_SEM_DADOS: DadosDaPagina = { relatorio: null, pentestAvulso: null };

function lerJsonEmbutido(documento: Document): Record<string, unknown> | null {
  const conteudo = documento.getElementById("dados")?.textContent?.trim();
  if (!conteudo) {
    return null;
  }
  try {
    const dados: unknown = JSON.parse(conteudo);
    return typeof dados === "object" && dados !== null ? (dados as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

export function lerDadosDaPaginaSemValidar(documento: Document): DadosDaPagina {
  const dados = lerJsonEmbutido(documento);
  if (dados === null) {
    return PAGINA_SEM_DADOS;
  }
  if ("analise" in dados) {
    return { relatorio: dados as unknown as Relatorio, pentestAvulso: null };
  }
  if (typeof dados.pentest === "object" && dados.pentest !== null) {
    return { relatorio: null, pentestAvulso: dados.pentest as ResultadoDoPentest };
  }
  return PAGINA_SEM_DADOS;
}
