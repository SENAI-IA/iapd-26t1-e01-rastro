import type { CategoriaDoPentest, Prioridade } from "../relatorio/tiposDoRelatorio.ts";
import type { Veredito } from "../segurancaAtiva/agruparValidacoes.ts";

export interface DescricaoDaValidacao {
  nome: string;
  porque: string;
}

export const DESCRICAO_DA_VALIDACAO: Record<CategoriaDoPentest, DescricaoDaValidacao> = {
  csp: {
    nome: "Política de conteúdo (CSP)",
    porque: "Diz ao navegador de onde a página pode carregar scripts. Sem ela, um script injetado roda sem barreira.",
  },
  csp_diretiva: {
    nome: "Brechas na política de conteúdo",
    porque: "As opções unsafe-inline e unsafe-eval liberam justamente o tipo de script que a CSP deveria barrar.",
  },
  hsts: {
    nome: "HTTPS obrigatório (HSTS)",
    porque: "Faz o navegador usar sempre HTTPS. Sem isso, uma conexão numa rede insegura pode ser desviada.",
  },
  nosniff: {
    nome: "Tipo de arquivo travado (nosniff)",
    porque: "Impede o navegador de tratar como script um arquivo que não é script.",
  },
  frame: {
    nome: "Proteção contra moldura (frame)",
    porque: "Impede outro site de exibir esta página escondida dentro dele para enganar cliques.",
  },
  referrer_policy: {
    nome: "Endereço enviado a outros sites",
    porque: "Controla quanto do endereço da página vai junto quando a pessoa clica num link para fora.",
  },
  permissions_policy: {
    nome: "Recursos do navegador (câmera, local…)",
    porque: "Desliga recursos que a página não usa. É uma boa prática, não uma falha grave.",
  },
  server_version: {
    nome: "Versão do servidor à mostra",
    porque: "Mostrar a versão ajuda quem procura falhas conhecidas daquela versão.",
  },
  cors: {
    nome: "Leitura por outros sites (CORS)",
    porque: "Define quais outros sites podem ler as respostas deste. Liberado demais, outro site lê dados de quem está logado.",
  },
  cookie: {
    nome: "Proteção dos cookies",
    porque: "HttpOnly, Secure e SameSite evitam que o cookie seja lido por scripts, enviado sem HTTPS ou usado por outro site.",
  },
  execucao: {
    nome: "Endereços sem resposta",
    porque: "O site não respondeu a tempo, então nada pôde ser conferido nesses endereços.",
  },
};

export const FORA_DO_ESCOPO: string[] = [
  "Login e sessão",
  "Permissões entre usuários",
  "Injeção de código (SQL, XSS)",
  "Regras de negócio",
];

export interface GrupoDoPentest {
  veredito: Veredito;
  titulo: string;
  legenda: string;
}

export const GRUPOS_DO_PENTEST: GrupoDoPentest[] = [
  { veredito: "corrigir", titulo: "A corrigir", legenda: "falhou em pelo menos um endereço" },
  { veredito: "em_ordem", titulo: "Em ordem", legenda: "passou em todos os endereços que responderam" },
  { veredito: "sem_resposta", titulo: "Não conferido", legenda: "não deu para conferir nesta execução" },
];

export interface ComoCorrigir {
  acao: string;
  oQueFazer: string;
  exemplo: string | null;
  prioridade: Prioridade;
  quemResolve: string;
}

const EQUIPE_DO_SERVIDOR = "equipe que cuida do servidor do site (infraestrutura)";
const EQUIPE_DO_SITE = "equipe de desenvolvimento do site";

export const COMO_CORRIGIR: Record<CategoriaDoPentest, ComoCorrigir> = {
  csp: {
    acao: "Ativar a política de conteúdo (CSP) no site",
    oQueFazer: "Configurar o site para enviar o cabeçalho Content-Security-Policy. Comece pelo modo só de relatório (Content-Security-Policy-Report-Only) para não quebrar nenhuma página.",
    exemplo: "Content-Security-Policy: default-src 'self'",
    prioridade: "media",
    quemResolve: EQUIPE_DO_SITE,
  },
  csp_diretiva: {
    acao: "Tirar unsafe-inline e unsafe-eval da política de conteúdo",
    oQueFazer: "Levar os scripts escritos dentro do HTML para arquivos .js (ou marcá-los com nonce) e então tirar unsafe-inline e unsafe-eval da Content-Security-Policy.",
    exemplo: "Content-Security-Policy: script-src 'self' 'nonce-<valor novo a cada página>'",
    prioridade: "media",
    quemResolve: EQUIPE_DO_SITE,
  },
  hsts: {
    acao: "Obrigar o uso de HTTPS (HSTS)",
    oQueFazer: "Enviar o cabeçalho Strict-Transport-Security em todas as respostas HTTPS.",
    exemplo: "Strict-Transport-Security: max-age=31536000; includeSubDomains",
    prioridade: "media",
    quemResolve: EQUIPE_DO_SERVIDOR,
  },
  nosniff: {
    acao: "Travar o tipo dos arquivos (nosniff)",
    oQueFazer: "Enviar o cabeçalho X-Content-Type-Options com o valor nosniff em todas as respostas.",
    exemplo: "X-Content-Type-Options: nosniff",
    prioridade: "media",
    quemResolve: EQUIPE_DO_SERVIDOR,
  },
  frame: {
    acao: "Impedir que outro site mostre esta página dentro dele",
    oQueFazer: "Enviar frame-ancestors na Content-Security-Policy (ou X-Frame-Options), liberando só o próprio site.",
    exemplo: "Content-Security-Policy: frame-ancestors 'self'",
    prioridade: "media",
    quemResolve: EQUIPE_DO_SERVIDOR,
  },
  referrer_policy: {
    acao: "Limitar o endereço enviado a outros sites",
    oQueFazer: "Enviar o cabeçalho Referrer-Policy com um valor que não manda o caminho completo da página para fora do site.",
    exemplo: "Referrer-Policy: strict-origin-when-cross-origin",
    prioridade: "baixa",
    quemResolve: EQUIPE_DO_SERVIDOR,
  },
  permissions_policy: {
    acao: "Desligar os recursos do navegador que o site não usa",
    oQueFazer: "Enviar o cabeçalho Permissions-Policy desligando câmera, microfone e localização, se o site não usa esses recursos. É boa prática, não uma falha grave.",
    exemplo: "Permissions-Policy: camera=(), microphone=(), geolocation=()",
    prioridade: "baixa",
    quemResolve: EQUIPE_DO_SERVIDOR,
  },
  server_version: {
    acao: "Esconder a versão do servidor",
    oQueFazer: "Configurar o servidor para não mostrar a versão nos cabeçalhos Server e X-Powered-By. No nginx, é a opção server_tokens off.",
    exemplo: "server_tokens off;",
    prioridade: "baixa",
    quemResolve: EQUIPE_DO_SERVIDOR,
  },
  cors: {
    acao: "Restringir quais sites podem ler as respostas (CORS)",
    oQueFazer: "Trocar o Access-Control-Allow-Origin liberado (* ou refletindo qualquer origem) pela lista dos sites que realmente precisam ler as respostas.",
    exemplo: "Access-Control-Allow-Origin: https://app.exemplo.com.br",
    prioridade: "media",
    quemResolve: EQUIPE_DO_SITE,
  },
  cookie: {
    acao: "Proteger os cookies com HttpOnly, Secure e SameSite",
    oQueFazer: "Ao criar cada cookie apontado, acrescentar Secure e SameSite, e HttpOnly quando o JavaScript da página não precisa lê-lo. Se o cookie é de uma ferramenta de terceiros, veja a configuração dela.",
    exemplo: "Set-Cookie: nome=valor; HttpOnly; Secure; SameSite=Lax",
    prioridade: "media",
    quemResolve: EQUIPE_DO_SITE,
  },
  execucao: {
    acao: "Conferir por que o site não respondeu",
    oQueFazer: "Ver se o site estava no ar ou se um firewall barrou o Rastro, e rodar o pentest de novo.",
    exemplo: null,
    prioridade: "a avaliar",
    quemResolve: EQUIPE_DO_SERVIDOR,
  },
};
