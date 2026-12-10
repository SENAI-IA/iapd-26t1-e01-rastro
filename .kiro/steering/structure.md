# Estrutura

## Princípios

- **Clareza e qualidade, sem over engineering.** Só existe abstração que resolve um problema de hoje. Na dúvida, a solução simples.
- **Responsabilidade única (SRP) em pasta, arquivo e função.** Se a descrição precisa de "e", está fazendo coisas demais.
- **Núcleo puro, entrada e saída nas bordas.** Ler arquivo, chamar API, chamar IA e gravar relatório ficam nas bordas. Nota, prioridade, checagens e travas são funções puras.
- **Interface só onde há troca real:** a fonte de dados (`ConectorDeAvisos`), o registro do npm (`RegistroDePacotes`), o provedor da IA (`ProvedorDeIA`, em `ia/provedor.py`, com três provedores reais), o CVSS do NVD (`BuscaDeCvss`, ver `docs/decisoes/10-interface-do-nvd.md`) e o navegador que grava a visita (`SessaoDeGravacao`, ver `docs/decisoes/12-gravar-com-playwright.md`). Nos testes, os cinco viram dublês. Nenhuma outra parte ganha interface.
- **A IA sugere, a regra confirma:** toda saída da IA passa por `travas/` antes de virar dado.
- **Um único ponto de chamada à IA**, que mede tempo e tokens.
- **Dados separados da apresentação.** O núcleo gera JSON; o React só exibe.
- **O código segue o fluxo da apresentação:** HAR → identificar → conferir → consultar → calcular → explicar → relatar, nessa ordem em `fluxo_da_analise.py`.
- **Pentest ativo isolado:** `pentest/` tem fluxo próprio para `pentest --autorizo`, que o `gravar` e o `analisar` também oferecem, com pergunta ou `--pentest-ativo --autorizo` (`comandos/pentest_junto.py`); o resultado nunca entra na nota nem no plano (`docs/decisoes/13-pentest-por-comando-separado.md` e `14-pentest-junto-da-analise.md`).

## Pastas

```
rastro/
  cli.py                   entrada do comando rastro: lê os argumentos e despacha para o comando escolhido
  comandos/                um arquivo por comando da linha de comando: comando_analisar.py, comando_gravar.py,
                           comando_pentest.py, comando_como_usar.py, comando_instalar.py, comando_desinstalar.py;
                           e as peças que eles dividem: argumentos.py, resumo_no_terminal.py, navegador.py, saida_de_erro.py,
                           pentest_junto.py (a pergunta e o --pentest-ativo do gravar e do analisar)
  instalacao/              instalar e desinstalar o comando rastro na pasta do usuário: instalador.py (instalar e desinstalar
                           no Unix e no Windows), atalho.py (cria e remove o arquivo do atalho, com a MARCA_DO_ATALHO),
                           path_no_unix.py (bloco do PATH no arquivo do shell), path_no_windows.py (PATH do usuário
                           no registro e aviso ao sistema), sobras.py (o que fica depois de desinstalar)
  fluxo_da_analise.py      orquestra as etapas, sem regra própria
  modelos_da_analise.py    a Analise: o resultado completo que o fluxo entrega ao relatório
  versao_semver.py         lê e compara versões e faixas semver (usado por travas/, fontes/ e acao/)
  gravacao_segura.py       grava sem sobrescrever: pasta nova, arquivo novo e nome de pasta seguro no Windows
  listas.py                sem_repeticao: tira os repetidos de uma lista mantendo a ordem
  data_e_hora.py           ler_data_iso: lê data e hora ISO 8601 (usado pelo HAR e pelo pentest)
  andamento.py             interface que o fluxo usa para avisar a etapa e os itens
  terminal/                cores.py (liga as cores do terminal), formatacao.py (tempo, corte e destaque do texto),
                           linha_ao_vivo.py (a linha que se redesenha com o giro), andamento_no_terminal.py (etapas da análise)
  har/                     leitor_do_har.py, modelos.py, site.py, visita.py
  identificacao/           modelos.py, assinaturas.py, trechos_dos_bundles.py, bibliotecas_pela_ia.py
  travas/                  um arquivo por trava: formato_das_bibliotecas.py, formato_da_explicacao.py, ancoragem.py,
                           pacote_existe.py, codigo_publicado.py, faixa_de_versao.py, explicacao_sem_fato_novo.py;
                           conferencia_das_bibliotecas.py (passa cada biblioteca pelas travas do npm);
                           apoios das travas: json_estrito.py (lê o JSON da IA sem aceitar nada fora do formato),
                           strings_de_javascript.py, versao_no_trecho.py, marcacao_a_confirmar.py; modelos.py (TravaAcionada)
  fontes/                  modelos.py (Aviso, FonteSemResposta, AvisosDaBiblioteca, marcar_origem), conector.py (interface e ConsultaNaoRealizada),
                           requisicao_http.py (baixa o JSON e monta os motivos de falha, comum a todas as fontes),
                           filtro_do_pacote_npm.py, github_advisory.py, consulta_dos_avisos.py,
                           registro_npm.py (HTTP do registro) e pacote_npm.py (integridade e leitura do tar em memória);
                           opcionais: osv.py, faixas_do_osv.py, nvd.py (cliente), completar_cvss.py (BuscaDeCvss), juncao_dos_avisos.py
  risco/                   modelos.py, nota.py, prioridade.py, achados.py
  configuracao/            modelos.py; checagens.py (uma função por checagem, a tupla CHECAGENS e checar_configuracao);
                           regras_das_checagens.py (dados de cada regra e os motivos de "não verificada");
                           avaliacao_do_site.py (percorre as páginas e os cookies do site e monta a Checagem);
                           falhas_nos_cabecalhos.py e falhas_nos_cookies.py (dizem se uma resposta ou um cookie falha)
  explicacao/              modelos.py, explicacao_dos_achados.py
  acao/                    modelos.py, plano_de_acao.py (junta e ordena as ações), acoes_das_bibliotecas.py,
                           acoes_das_checagens.py, correcoes_das_checagens.py (o que fazer e o impacto de cada checagem),
                           texto_da_tarefa.py
  ia/
    provedor.py            contrato do provedor (ProvedorDeIA, RespostaDoProvedor, FalhaDoProvedor)
    cliente.py             interface única: pergunta ao provedor e mede tempo, tokens e créditos (ChamadaDaIA)
    escolha_da_ia.py       escolhe e valida a IA (--ia, RASTRO_IA) e localiza a CLI
    montagem_do_prompt.py  lê o prompt de prompts/ e põe a entrada no marcador {{entrada}}
    sanitizacao.py         tira dados sensíveis do que vai para a IA
    barreira_de_segredos.py  última checagem: se sobrou segredo depois da sanitização, o envio é barrado
    provedores/            kiro.py, claude.py, codex.py; execucao_da_cli.py (roda a CLI, comum aos três),
                           contagem_de_tokens.py (soma os tokens informados, comum a claude e codex),
                           linhas_json.py (lê a saída em linhas JSON, comum a kiro e codex)
    prompts/               prompts versionados, com exemplo de entrada e saída
  relatorio/               montagem_do_relatorio.py (esqueleto do JSON), limitacoes_da_analise.py, resumo_do_relatorio.py,
                           painel_da_ia.py, visita_no_relatorio.py, pagina_do_relatorio.py, gravacao_do_relatorio.py,
                           modelo.html (build do frontend, versionado)
  captura/                 sessao.py (interface), navegador_playwright.py (único import do Playwright),
                           espera_da_gravacao.py (pedido de parada e espera pela janela ou pelo Enter),
                           endereco_da_visita.py (host e URL sem usuário e senha), pasta_da_gravacao.py,
                           regras_dos_links.py (quais links o robô segue, regras puras), robo.py
  pentest/                 pentest --autorizo, isolado da análise: modelos.py (com as constantes do formato), erros.py,
                           privacidade.py, sonda.py, alvos_da_sonda.py (quais requisições do HAR são sondadas),
                           regras_dos_cabecalhos.py (leitura pura dos cabeçalhos), validacoes.py (uma função por validação),
                           resumo_do_pentest.py, conferencia_do_resultado.py, leitura_do_resultado.py,
                           gravacao_do_resultado.py, execucao_do_pentest.py
tests/                     mesma estrutura de rastro/
frontend/                  React (ver frontend-react.md)
docs/
  decisoes/                um arquivo por decisão importante
  arquitetura/             diagrama interativo das camadas (arquitetura.html)
  cobertura/               resultado da verificação, um arquivo por sistema (linux.md; windows.md na T42), e html/ (relatório do pytest-cov)
  prints/                  telas do relatório usadas nos READMEs
  historico/               registros de uma etapa, mantidos como foram escritos: spike/, análise inicial do pentest, dependências das tasks, pitch inicial
.kiro/                     specs (com tasks e kanban), steering, skills
```

Nada em `rastro/`, `frontend/`, `.kiro/` ou no README depende de arquivo fora do repositório.

## Onde colocar algo novo

- **Direção das dependências:** uma camada só importa das que vêm antes dela no fluxo (har → identificacao → travas → fontes → risco → explicacao → configuracao → acao → relatorio). A exceção é `travas/`, que usa as interfaces e os modelos de `fontes/` (`Aviso`, `RegistroDePacotes`, `AvisosDaBiblioteca`), porque a trava do npm consulta o registro e a trava da faixa roda depois da consulta. O que várias camadas usam fica num módulo neutro na raiz de `rastro/` (`versao_semver.py`, `gravacao_segura.py`, `listas.py`, `data_e_hora.py`, `modelos_da_analise.py`) ou no modelo de quem vem antes (ex.: `nome_com_versao` em `identificacao/modelos.py`, `agrupar_por_biblioteca` e `achados_da_biblioteca` em `risco/achados.py`, rótulo e ordem da prioridade e `valor_para_ordem_decrescente` em `risco/prioridade.py`).
- **Checagem nova:** a `RegraDeChecagem` em `configuracao/regras_das_checagens.py`; o teste que diz se uma resposta ou um cookie falha em `configuracao/falhas_nos_cabecalhos.py` ou `configuracao/falhas_nos_cookies.py`; uma função `checar_*` em `configuracao/checagens.py` (e na tupla `CHECAGENS`), que usa o mecanismo de `configuracao/avaliacao_do_site.py`; os testes de cada uma; e o que fazer e o impacto dela em `acao/correcoes_das_checagens.py`.
- **Fonte de dados nova:** um arquivo em `fontes/` que implementa `conector.py`.
- **IA nova:** um arquivo em `ia/provedores/` (que roda a CLI com `execucao_da_cli.py`), o nome em `EXECUTAVEIS_DAS_IAS` (`ia/escolha_da_ia.py`) e a classe em `PROVEDORES_DAS_IAS` (`comandos/comando_analisar.py`).
- **Assinatura nova:** em `identificacao/assinaturas.py`.
- **Trava nova:** um arquivo em `travas/`, chamado por `conferencia_das_bibliotecas.py` (trava sobre biblioteca) ou direto pelo fluxo (trava sobre aviso ou explicação), com teste em que a IA (dublê) inventa algo e a trava barra.
- **Regra nova no pentest:** uma função `validar_*` em `pentest/validacoes.py` (chamada por `validar_cabecalhos`), com a leitura do cabeçalho em `pentest/regras_dos_cabecalhos.py`, ou uma regra de escolha de alvo em `pentest/alvos_da_sonda.py`, com teste que prova o limite de segurança. O fluxo da análise não muda.

A skill `rastro-nova-regra` (`.kiro/skills/rastro-nova-regra/SKILL.md`) descreve o passo a passo.
