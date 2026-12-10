# Tasks: Rastro

**Em que passos.** Tasks pequenas e ordenadas, que o agente executa uma a uma. Cada task:

- cabe em até meio dia;
- vira **um commit**: `<tipo>(<escopo>): <o que muda> (Tnn)`, com o código, os testes e o `[x]` desta lista;
- aponta os critérios do `requirements.md` que atende. O teste leva o ID do critério no nome.

As travas que não dependem da IA (formato, ancoragem, explicação) ficam na fase 1: são regras puras e chegam testadas antes da IA entrar.

Ordem: spike → núcleo determinístico → relatório HTML → explicação por IA → identificação por IA (por último e com prazo limite) → entrega.

| Fase | Semana | Tasks |
|---|---|---|
| 0. Preparar | 09–13/11 | T01–T07 |
| 1. Núcleo determinístico | 16–25/11 | T08–T23 |
| 2. Relatório HTML | 23–28/11 | T24–T32, T54–T57 |
| 3. IA | 30/11–04/12 | T33–T41, T52 |
| 4. Entregar | 04–08/12 | T42–T48 |
| Extensão: OSV e NVD (só se houver tempo) | até 02/12 | T49–T51 |
| Extensão: gravar a visita (branch `feat/gravar`, só se houver tempo) | até 08/12 | T58–T65 |

Meta interna: tudo pronto em 08/12. Entrega: 10/12/2026, 23h59.

## Quem revisa

O Paulo escreve todas as tasks com o agente e é o autor dos commits. Os revisores entram como **coautores** (ver abaixo). A revisão é dividida igualmente entre os outros cinco, **por área**: cada um revisa um bloco que conversa entre si e, por isso, é quem melhor defende aquela parte na banca.

| Revisor | Área | Tasks | Total |
|---|---|---|---|
| @ali.santos | Entrada e identificação: HAR, assinaturas, bundles, instalação, NVD | T03, T05, T08–T11, T40–T42, T50 | 10 |
| @cristiano.albino | Fontes e travas: GitHub Advisory, OSV, npm, travas, privacidade, decisões | T01, T12–T16, T34, T43, T45, T49 | 10 |
| @geison.santos | Risco e ação: nota, prioridade, checagens, plano, task, relatório JSON, junção de fontes | T04, T17–T23, T44, T51 | 10 |
| @halan.bacca | Relatório HTML: frontend, origem do dado, glossário, modo foco, tour e guia | T24–T32, T47, T54, T55 | 12 |
| @luiz.pagliari | IA: CLIs, cliente, provedores, explicação, painel, linha de comando, medição, versão final | T02, T06, T07, T33, T35–T39, T46, T48, T52, T56, T57 | 14 |

## Como cada task chega ao `main`

Direto no `main`, sem branch e sem MR, uma task por vez. A exceção é a extensão "Gravar a visita" (T58–T65), na branch `feat/gravar` (ver o fim desta lista):

1. **Antes do commit:** `ruff check`, `mypy rastro` e `pytest` passam na máquina local.
2. **Um commit por task**, autocontido (funciona sozinho), com o código, os testes, o `[x]` nesta lista e o cartão movido para "Em revisão" no kanban. Push logo depois.
3. **O revisor da task é coautor desde o commit:** a mensagem termina com a linha `Co-authored-by:` dele, e o GitLab e o GitHub mostram os dois nomes:

   ```
   feat(risco): calcular nota de risco pela fórmula fixa (T17)

   Co-authored-by: Geison dos Santos <geison.santos@sc.senai.br>
   ```

4. **Revisão depois do commit:** o revisor abre o commit (`git show <hash>`), confere o critério de aceite e roda a verificação. Ajuste pedido vira um commit novo, `fix(<escopo>): <o que corrige> (T17)`, com o mesmo coautor. Commit já enviado nunca é reescrito (sem `amend`, `rebase` ou `push --force`).
5. **Aprovado:** o cartão vai para "Feito" no próximo commit que for feito (de task ou de ajuste). Não precisa de commit só para isso.

   Os e-mails ficam na tabela abaixo. Eles precisam ser os mesmos que cada pessoa usa no Git, senão o commit não é ligado à conta dela. O autor dos commits é o Paulo (`paulo.mafioletti@sc.senai.br`).

| Revisor | Linha de coautoria |
|---|---|
| @ali.santos | `Co-authored-by: Ali Castilho Santos <ali.santos@sc.senai.br>` |
| @cristiano.albino | `Co-authored-by: Cristiano Gomes Albino <cristiano.albino@sc.senai.br>` |
| @geison.santos | `Co-authored-by: Geison dos Santos <geison.santos@sc.senai.br>` |
| @halan.bacca | `Co-authored-by: Halan Germano Bacca <halan.bacca@sc.senai.br>` |
| @luiz.pagliari | `Co-authored-by: Luiz Gabriel Pagliari Moreira <luiz.pagliari@sc.senai.br>` |

O estado de cada task (a fazer, em andamento, em revisão, feito) fica no `kanban.md`, ao lado deste arquivo. O cartão anda no mesmo commit da task.

Assim, o histórico levado para a org SENAI-IA conta a construção task por task, e cada commit diz quem revisou (na linha de coautoria).

---

## Fase 0. Preparar

- [x] **T01 Validar o GitHub Advisory e o EPSS**
  - Entrega: registro do spike com limite sem token, formato de `epss` e `cvss_severities` e taxa de EPSS vazio em 20 pacotes.
  - Aceite: as perguntas da seção 17 do design sobre a fonte estão respondidas; o design e os critérios [spike] de R04 e R05 estão ajustados.
  - Arquivos: `docs/historico/spike/github-advisory.md`, `design.md`, `requirements.md`
  - Teste: não se aplica (exploração).
  - Requisito: R04.1, R04.4, R05.3
  - Revisão: @cristiano.albino

- [x] **T02 Validar as CLIs de IA sem interação**
  - Entrega: comando, formato da resposta e tokens de Kiro, Claude e Codex, com o prompt pela entrada padrão, no Linux. O Windows é conferido na T42, com a lista do spike.
  - Aceite: a tabela de provedores do design está preenchida, com o que funciona e o que não funciona no Linux e o que falta conferir no Windows.
  - Arquivos: `docs/historico/spike/clis-de-ia.md`, `design.md`
  - Teste: não se aplica (exploração).
  - Requisito: R14.4, R18.1
  - Revisão: @luiz.pagliari

- [x] **T03 Validar o HAR real e o bundle do Juice Shop**
  - Entrega: HAR exportado do Chrome (completo e sanitized) e prova de identificação de um bundle pela IA, à mão.
  - Aceite: está registrado se o HAR traz o conteúdo dos scripts, o que o sanitized remove, o tamanho dos bundles, se a IA acerta nome e versão e qual critério da trava 5 (trecho × código publicado no npm) acerta sem deixar passar invenção.
  - Arquivos: `docs/historico/spike/har-e-bundles.md`, `design.md`
  - Teste: não se aplica (exploração).
  - Requisito: R01.1, R03.1, R06.7, R21.5
  - Revisão: @ali.santos

- [x] **T04 Montar a avaliação**
  - Entrega: HARs das aplicações-alvo e o gabarito com as bibliotecas e versões reais de cada uma.
  - Aceite: pelo menos dois alvos com bibliotecas vulneráveis reais, além do Juice Shop (o front-end dele não tem falha conhecida, spike T03); o gabarito diz quais estão em bundle; o HAR sanitized e o completo exportados do Chrome conferidos pela lista "A conferir no Chrome" de `docs/historico/spike/har-e-bundles.md`.
  - Arquivos: `avaliacao/README.md`, `avaliacao/gabarito.json`, `avaliacao/*.har` (só HAR sanitized no repo)
  - Teste: não se aplica.
  - Requisito: métricas do PRD
  - Revisão: @geison.santos

- [x] **T05 Criar o esqueleto Python**
  - Entrega: pacote `rastro` com `python -m rastro --help`, `requirements-dev.txt` e a configuração de `ruff`, `mypy` e `pytest` no `pyproject.toml`.
  - Aceite: `pip install -r requirements-dev.txt`, `ruff check`, `mypy rastro` e `pytest` passam no Linux e no Windows; um `conftest.py` bloqueia qualquer acesso à rede nos testes.
  - Arquivos: `pyproject.toml`, `requirements-dev.txt`, `rastro/__init__.py`, `rastro/__main__.py`, `rastro/cli.py`, `tests/test_cli.py`
  - Teste: `test_cli.py` (ajuda abre e retorna 0)
  - Requisito: R18.1, R19.2, R19.3
  - Revisão: @ali.santos

- [x] **T06 Documentar a verificação local**
  - Entrega: seção "Verificação" no README com `ruff check`, `mypy rastro` e `pytest --cov`, para Windows e Linux.
  - Aceite: os três comandos passam no Linux e no Windows, na máquina local, e o resultado de cada sistema fica em `docs/cobertura/`.
  - Arquivos: `README.md`, `docs/cobertura/`
  - Teste: os próprios comandos.
  - Requisito: R18.2, R19.3
  - Revisão: @luiz.pagliari

- [x] **T07 Escrever a skill `rastro-nova-regra`**
  - Entrega: passo a passo para acrescentar checagem, assinatura, fonte, provedor de IA ou trava, com o teste e a cobertura esperados.
  - Aceite: a skill é usada de verdade em T10 e T19 (conferido nessas tasks).
  - Arquivos: `.kiro/skills/rastro-nova-regra/SKILL.md`
  - Teste: não se aplica.
  - Requisito: entregável do curso
  - Revisão: @luiz.pagliari

## Fase 1. Núcleo determinístico

- [x] **T08 Ler e validar o HAR**
  - Entrega: `ler_har(caminho)` devolve a lista de `Requisicao`.
  - Aceite: lê HAR válido, decodifica base64 e falha com mensagem clara para arquivo ausente ou inválido.
  - Arquivos: `rastro/har/leitor.py`, `rastro/har/modelos.py`, `tests/har/test_leitor.py`, `tests/dados/*.har`
  - Teste: `test_r01_*`
  - Requisito: R01.1–R01.5
  - Revisão: @ali.santos

- [x] **T09 Descobrir o site analisado**
  - Entrega: `descobrir_site_analisado(requisicoes)` devolve o host da primeira resposta HTML.
  - Aceite: funciona com redirecionamento e com HAR sem HTML (devolve `None`).
  - Arquivos: `rastro/har/site.py`, `tests/har/test_site.py`
  - Teste: `test_r01_7_*`
  - Requisito: R01.7
  - Revisão: @ali.santos

- [x] **T10 Identificar bibliotecas pelo nome do arquivo**
  - Entrega: tabela de assinaturas e reconhecimento pela URL.
  - Aceite: reconhece as bibliotecas mínimas de R02.4 por URL de arquivo, de CDN (`@versão`) e com `?v=` (`ckeditor.js?v=4.10.1`).
  - Arquivos: `rastro/identificacao/assinaturas.py`, `rastro/identificacao/modelos.py`, `tests/identificacao/test_assinaturas.py`
  - Teste: `test_r02_1_*`, `test_r02_4_*`
  - Requisito: R02.1, R02.4, R02.5
  - Revisão: @ali.santos

- [x] **T11 Identificar bibliotecas pelo comentário de versão**
  - Entrega: reconhecimento pelo comentário no conteúdo inteiro, a partir do início do comentário, e agrupamento das repetidas.
  - Aceite: a mesma biblioteca em duas requisições aparece uma vez, com duas evidências; um bundle com vários comentários registra cada biblioteca; `Requires jQuery v1.7.2` não vira jQuery; com nome e comentário divergentes, vale o comentário (casos do `avaliacao/gabarito.json`).
  - Arquivos: `rastro/identificacao/assinaturas.py`, `tests/identificacao/test_assinaturas.py`
  - Teste: `test_r02_2_*`, `test_r02_3_*`
  - Requisito: R02.2, R02.3
  - Revisão: @ali.santos

- [x] **T12 Consultar o GitHub Advisory**
  - Entrega: `ConectorDeAvisos` e `GitHubAdvisory.consultar(pacote, versao)`.
  - Aceite: converte uma resposta gravada em `Aviso`; usa o token quando existe; erro de rede vira "não consultada"; descarta aviso retirado; CVSS com `score: 0.0` e vetor nulo conta como ausente; sem a chave `epss`, o percentil fica `None`.
  - Arquivos: `rastro/fontes/conector.py`, `rastro/fontes/github_advisory.py`, `tests/fontes/test_github_advisory.py`, `tests/dados/advisory-*.json`
  - Teste: `test_r04_*` (com `urlopen` trocado por dublê)
  - Requisito: R04.1–R04.6
  - Revisão: @cristiano.albino

- [x] **T13 Conferir a faixa de versão afetada**
  - Entrega: trava `faixa_de_versao.py`, aplicada a cada aviso.
  - Aceite: `>= 1.2.0, < 3.5.0` contém 3.4.1 e não contém 3.5.0; pré-lançamento é menor que a final; aviso fora da faixa é descartado e registrado.
  - Arquivos: `rastro/travas/faixa_de_versao.py`, `rastro/travas/modelos.py`, `tests/travas/test_faixa_de_versao.py`
  - Teste: `test_r21_6_*`
  - Requisito: R21.6
  - Revisão: @cristiano.albino

- [x] **T14 Conferir no npm se o pacote existe**
  - Entrega: `RegistroDePacotes`, `registro_npm.existe(pacote, versao)` e a trava 4 aplicada às bibliotecas por assinatura.
  - Aceite: 200 confirma, 404 manda para "a confirmar", sem rede dá "não conferida no npm"; pacote com escopo usa `%2F`.
  - Arquivos: `rastro/fontes/registro_npm.py`, `rastro/travas/conferencia.py`, `tests/fontes/test_registro_npm.py`, `tests/travas/test_conferencia.py`
  - Teste: `test_r21_4_*`, `test_r21_9_*` (com `urlopen` trocado por dublê)
  - Requisito: R21.4, R21.9, R16.2
  - Revisão: @cristiano.albino

- [x] **T15 Travar a resposta da IA: formato e ancoragem**
  - Entrega: travas `formato.py` e `ancoragem.py`.
  - Aceite: JSON com campo a mais ou texto fora dele é descartado; trecho não enviado ou versão ausente do trecho manda a biblioteca para "a confirmar".
  - Arquivos: `rastro/travas/formato.py`, `rastro/travas/ancoragem.py`, `tests/travas/test_formato.py`, `tests/travas/test_ancoragem.py`
  - Teste: `test_r21_1_*`, `test_r21_2_*`, `test_r21_3_*`
  - Requisito: R21.1–R21.3
  - Revisão: @cristiano.albino

- [x] **T16 Barrar explicação com fato novo**
  - Entrega: trava `travas/explicacao.py`.
  - Aceite: explicação que cita CVE, GHSA, versão ou porcentagem fora da entrada é descartada; a que só repete a entrada passa.
  - Arquivos: `rastro/travas/explicacao.py`, `tests/travas/test_explicacao.py`
  - Teste: `test_r21_7_*`
  - Requisito: R21.7, R21.8
  - Revisão: @cristiano.albino

- [x] **T17 Calcular a nota de risco**
  - Entrega: `calcular_nota_de_risco` e os casos sem EPSS e sem CVSS, com a conta escrita.
  - Aceite: CVSS 6,1 e percentil 0,97 dão 7,9; sem EPSS usa o CVSS; sem CVSS dá "sem nota".
  - Arquivos: `rastro/risco/nota.py`, `tests/risco/test_nota.py`
  - Teste: `test_r05_1_*`, `test_r05_3_*`, `test_r05_4_*`
  - Requisito: R05.1, R05.3, R05.4, R10.1
  - Revisão: @geison.santos

- [x] **T18 Classificar a prioridade e ordenar**
  - Entrega: faixas, nota da biblioteca e ordem dos achados.
  - Aceite: 7,5 é alta, 7,4 é média, 6,5 é média, 6,4 é baixa; empate desfeito pelo CVSS.
  - Arquivos: `rastro/risco/prioridade.py`, `tests/risco/test_prioridade.py`
  - Teste: `test_r05_2_*`, `test_r05_5_*`, `test_r05_6_*`
  - Requisito: R05.2, R05.5, R05.6, R05.7
  - Revisão: @geison.santos

- [x] **T19 Checar os cabeçalhos de segurança**
  - Entrega: checagens C01 a C05, uma função cada.
  - Aceite: cada checagem tem um caso que falha e um que passa; só olha respostas do site analisado.
  - Arquivos: `rastro/configuracao/checagens.py`, `rastro/configuracao/modelos.py`, `tests/configuracao/test_checagens.py`
  - Teste: `test_r06_1_*` a `test_r06_5_*`, `test_r06_8_*`
  - Requisito: R06.1–R06.5, R06.8
  - Revisão: @geison.santos

- [x] **T20 Checar os cookies**
  - Entrega: checagens C06 a C08 e o estado "não verificada".
  - Aceite: HAR sanitized dá "não verificada"; o valor do cookie nunca aparece no resultado.
  - Arquivos: `rastro/configuracao/checagens.py`, `tests/configuracao/test_checagens.py`
  - Teste: `test_r06_6_*`, `test_r06_7_*`
  - Requisito: R06.6, R06.7, R16.4, R16.5
  - Revisão: @geison.santos

- [x] **T21 Montar o plano de ação**
  - Entrega: `montar_plano_de_acao(achados, explicacoes, checagens)`.
  - Aceite: uma ação por biblioteca vulnerável e por checagem com falha, com a versão-alvo certa e o caso "sem correção publicada".
  - Arquivos: `rastro/acao/plano.py`, `rastro/acao/modelos.py`, `tests/acao/test_plano.py`
  - Teste: `test_r08_*`
  - Requisito: R08.1–R08.5
  - Revisão: @geison.santos

- [x] **T22 Gerar o texto da task**
  - Entrega: `gerar_texto_da_task(acao)` em Markdown, pelo modelo do design.
  - Aceite: o texto tem título, por quê, impacto, o que fazer, critério de aceite e checklist; funciona sem explicação da IA.
  - Arquivos: `rastro/acao/task.py`, `tests/acao/test_task.py`
  - Teste: `test_r09_1_*`
  - Requisito: R09.1
  - Revisão: @geison.santos

- [x] **T23 Gravar o relatório JSON e ligar o fluxo sem IA**
  - Entrega: `fluxo.analisar`, `relatorio/json.py`, `relatorio/gravacao.py` e o comando `analisar --sem-ia` de ponta a ponta.
  - Aceite: `python -m rastro analisar tests/dados/loja.har --sem-ia` grava `relatorio.json` em `~/Rastro/relatorios/<site>/<AAAA-MM-DD_HH-MM-SS>/` (ou em `--saida`), com `resumo` e `limitacoes` preenchidos, e avisa no terminal que a análise está incompleta; com a pasta da análise já existente, para sem gravar; nomes de pasta válidos no Windows.
  - Arquivos: `rastro/fluxo.py`, `rastro/cli.py`, `rastro/relatorio/json.py`, `rastro/relatorio/gravacao.py`, `tests/test_fluxo.py`, `tests/relatorio/*`
  - Teste: `test_r13_1_*` a `test_r13_4_*`, `test_r13_7_*`, `test_r13_8_*`, `test_r14_5_*`, `test_r14_7_*`, `test_r16_1_*`, `test_r16_4_*`, `test_r17_1_*`
  - Requisito: R01.6, R13.1–R13.4, R13.7, R13.8, R14.5, R14.7, R16.1, R16.4, R17.1
  - Revisão: @geison.santos

## Fase 2. Relatório HTML

- [x] **T24 Criar o projeto do frontend**
  - Entrega: React + TypeScript (template do Vite) com `vite-plugin-singlefile`, `tokens.css` claro e escuro e `tipos.ts`.
  - Aceite: `npm run build` gera um único `index.html` que lê o JSON da tag `dados`.
  - Arquivos: `frontend/*`
  - Teste: o build roda sem erro.
  - Requisito: R13.5, R13.6
  - Revisão: @halan.bacca

- [x] **T25 Embutir o JSON no HTML**
  - Entrega: `relatorio/html.py` gera o `relatorio.html` a partir do modelo do build.
  - Aceite: o relatório abre com duplo clique e sem rede; `</script>` dentro dos dados não quebra a página.
  - Arquivos: `rastro/relatorio/html.py`, `rastro/relatorio/modelo.html`, `tests/relatorio/test_html.py`
  - Teste: `test_r13_5_*`
  - Requisito: R13.1, R13.5
  - Revisão: @halan.bacca

- [x] **T26 Mostrar os indicadores e o plano de ação**
  - Entrega: `BarraSuperior`, `CabecalhoAnalise`, `Indicador`, `PlanoDeAcao`, `Acao`, `Selo`, `Icone`.
  - Aceite: a tela mostra os quatro indicadores e as ações na ordem do JSON, em claro, escuro e 400px. *(verificação manual)*
  - Arquivos: `frontend/src/App.tsx`, `frontend/src/componentes/*`
  - Teste: verificação manual.
  - Requisito: R08.3, R13.6
  - Revisão: @halan.bacca

- [x] **T27 Mostrar o aviso de análise sem IA**
  - Entrega: componente `AvisoSemIA` e o indicador "encontradas só pela IA" como "não procurado".
  - Aceite: com `limitacoes` preenchido, a faixa aparece no topo e continua visível ao rolar; sem limitações, não aparece. *(verificação manual)*
  - Arquivos: `frontend/src/componentes/AvisoSemIA.*`, `frontend/src/App.tsx`
  - Teste: verificação manual.
  - Requisito: R14.6
  - Revisão: @halan.bacca

- [x] **T28 Mostrar bibliotecas, falhas e checagens**
  - Entrega: `ListaBibliotecas`, `LinhaBiblioteca`, `ListaFalhas`, `ItemFalha`, `ListaChecagens`, `ItemChecagem`, com detalhes recolhidos.
  - Aceite: selos "sem EPSS", "não consultada", "não conferida no npm" e "não verificada" aparecem quando o JSON traz o estado; a lista "a confirmar" fica separada, com a trava que falhou e como confirmar à mão. *(verificação manual)*
  - Arquivos: `frontend/src/componentes/*`
  - Teste: verificação manual.
  - Requisito: R03.4, R04.3, R05.3, R06.7, R21.9
  - Revisão: @halan.bacca

- [x] **T29 Mostrar a origem de cada dado**
  - Entrega: `PainelOrigemDoDado` com HAR → identificação → aviso → cálculo.
  - Aceite: clique em biblioteca, falha ou nota abre o painel com a conta escrita. *(verificação manual)*
  - Arquivos: `frontend/src/componentes/PainelOrigemDoDado.*`
  - Teste: verificação manual.
  - Requisito: R10.2
  - Revisão: @halan.bacca

- [x] **T30 Mostrar o glossário**
  - Entrega: `Termo`, `Dica` e `dados/glossario.ts`.
  - Aceite: definição aparece com mouse, teclado e toque. *(verificação manual)*
  - Arquivos: `frontend/src/componentes/Termo.*`, `Dica.*`, `frontend/src/dados/glossario.ts`
  - Teste: verificação manual.
  - Requisito: R12.1, R12.2
  - Revisão: @halan.bacca

- [x] **T31 Abrir e copiar a task**
  - Entrega: `ModalTask` com o texto da task e botão de copiar.
  - Aceite: o texto copiado é igual ao do JSON. *(verificação manual)*
  - Arquivos: `frontend/src/componentes/ModalTask.*`
  - Teste: verificação manual.
  - Requisito: R09.2
  - Revisão: @halan.bacca

- [x] **T32 Ler uma zona por vez (modo foco)**
  - Entrega: estado `zonaEmFoco` no `App`, botão "Focar" em cada zona e `BarraDeFoco`.
  - Aceite: o relatório abre como hoje; cada zona entra em foco e sai com Esc ou botão; painel de origem, glossário e task funcionam em foco; teclado e 400px conferidos. *(verificação manual)*
  - Arquivos: `frontend/src/App.tsx`, `frontend/src/componentes/BarraDeFoco.*`
  - Teste: verificação manual.
  - Requisito: R15.1–R15.7
  - Revisão: @halan.bacca

- [x] **T54 Rever a visita num radar**
  - Entrega: `har/visita.py` e a `visita` no JSON; no relatório, `ReplayDaVisita` e `RadarDaVisita` na zona Rastreado, a partir da POC aprovada pelo time (branch `poc/replay-do-rastro`, que não vai para o `main`).
  - Aceite: o JSON do WebGoat traz a visita em ordem, com camada, bibliotecas e prioridade; o radar toca, pausa, recomeça e abre a biblioteca nos Detalhes; cabe na primeira dobra em 1366×768 e 1280×720, também em foco; claro, escuro e 400px conferidos; sem animação com `prefers-reduced-motion`. *(verificação manual na tela)*
  - Arquivos: `rastro/har/modelos.py`, `rastro/har/leitor.py`, `rastro/har/visita.py`, `rastro/fluxo.py`, `rastro/relatorio/json.py`, `rastro/relatorio/modelo.html`, `tests/har/test_leitor.py`, `tests/har/test_visita.py`, `tests/relatorio/test_json.py`, `frontend/src/App.tsx`, `frontend/src/tipos.ts`, `frontend/src/componentes/ReplayDaVisita.*`, `frontend/src/componentes/RadarDaVisita.*`, `frontend/src/componentes/{usarRelogioDoReplay,usarAlturaAteADobra,chegadasDaVisita,geometriaDoRadar}.ts`, `frontend/src/componentes/Icone.tsx`, `frontend/src/componentes/LinhaBiblioteca.tsx`, `.kiro/steering/structure.md`, `.kiro/steering/frontend-react.md`
  - Teste: `test_r22_1_*` a `test_r22_3_*`; o radar, verificação manual.
  - Requisito: R22.1–R22.8
  - Revisão: @halan.bacca

- [x] **T55 Ensinar a usar o relatório: tour guiado e Como usar**
  - Entrega: `TourGuiado`, `posicaoDoTour.ts` e `dados/tour.ts`; `GuiaComoUsar`, `PassoDoGuia`, `IlustracaoDoGuia` e `dados/guia.ts`; botões "Tour guiado" e "Painel" / "Como usar" na `BarraSuperior`, a partir do esboço visual do planejamento, refeito para a tela de hoje.
  - Aceite: o relatório abre no painel; o tour passa só pelas partes que existem (conferido com o WebGoat, com o Juice Shop e com uma análise sem IA), anda por teclado e devolve o foco ao fechar; o guia mostra os sete passos com ilustração, "Marcar como feito" e progresso; claro, escuro, 400px e `prefers-reduced-motion` conferidos. *(verificação manual na tela)*
  - Arquivos: `frontend/src/App.tsx`, `frontend/src/componentes/BarraSuperior.*`, `frontend/src/componentes/TourGuiado.*`, `frontend/src/componentes/posicaoDoTour.ts`, `frontend/src/componentes/GuiaComoUsar.*`, `frontend/src/componentes/PassoDoGuia.*`, `frontend/src/componentes/IlustracaoDoGuia.*`, `frontend/src/componentes/TextoComMarcas.tsx`, `frontend/src/componentes/Icone.tsx`, `frontend/src/dados/tour.ts`, `frontend/src/dados/guia.ts`, `rastro/relatorio/modelo.html`, `.kiro/steering/frontend-react.md`, `.kiro/steering/product.md`, `README.md`, `docs/prints/11-tour-guiado.png`, `docs/prints/12-como-usar.png`
  - Teste: verificação manual.
  - Requisito: R23.1–R23.7
  - Revisão: @halan.bacca

- [x] **T56 Abrir o Como usar pela linha de comando**
  - Entrega: o comando `python -m rastro como-usar` abre no navegador o relatório sem dados, que passa a começar na tela "Como usar".
  - Aceite: `como-usar` abre o `modelo.html` do pacote e mostra o caminho, sem ler HAR, sem rede e sem gravar; sem navegador, avisa e mostra o caminho com código 0; o `--help` lista o comando; o relatório com análise continua abrindo no painel. Teste com o navegador trocado por dublê.
  - Arquivos: `rastro/cli.py`, `rastro/relatorio/html.py`, `tests/test_cli.py`, `frontend/src/App.tsx`, `rastro/relatorio/modelo.html`, `README.md`
  - Teste: `test_r23_8_*`; o resto, verificação manual.
  - Requisito: R23.1, R23.8
  - Revisão: @luiz.pagliari

- [x] **T57 Rodar o Rastro de qualquer pasta**
  - Entrega: a pessoa cria o comando `rastro` com `python -m rastro instalar`, uma vez, na raiz do projeto, e remove com `rastro desinstalar`; o comando roda `analisar` e `como-usar` de qualquer pasta. O `pyproject.toml` também permite `pipx install .`.
  - Aceite: `instalar` grava o atalho marcado na pasta do usuário, com o Python do sistema mesmo com o `.venv` ativo, e põe a pasta no PATH só se faltar, sem repetir o bloco; num terminal novo, `rastro --help` funciona fora da pasta do projeto; `desinstalar` remove só o atalho e o bloco marcados; um `rastro` sem a marca não é tocado e o comando sai com 1; o pacote montado do projeto cria o comando `rastro` e leva o `modelo.html` e os prompts; `python -m rastro` na raiz continua igual; README e guia de desenvolvimento com o passo a passo no Linux e no Windows (Windows a conferir na T42).
  - Arquivos: `pyproject.toml`, `requirements-dev.txt`, `rastro/atalho.py`, `rastro/cli.py`, `rastro/__main__.py`, `tests/test_atalho.py`, `tests/test_cli.py`, `tests/test_instalacao.py`, `README.md`, `docs/guia-de-desenvolvimento.md`, `.kiro/steering/tech.md`, `.kiro/steering/structure.md`
  - Teste: `test_r17_3_*` e `test_r18_1_*`: instala e desinstala numa pasta de usuário falsa (`tmp_path`) e roda o atalho de outra pasta; monta o pacote sem rede (`pip wheel --no-build-isolation --no-index`) e confere o comando e os arquivos de dados; `principal()` sai com o código da execução. O PATH do Windows (registro), verificação manual na T42.
  - Requisito: R17.3, R18.1, R20.1
  - Revisão: @luiz.pagliari

## Fase 3. IA

- [x] **T33 Criar o cliente de IA e a escolha do provedor**
  - Entrega: `ProvedorDeIA`, `ClienteDeIA` e a escolha por `--ia`, `RASTRO_IA` ou padrão.
  - Aceite: com `ProvedorFalso`, cada chamada fica registrada com tempo e tokens; IA inválida ou CLI ausente encerram com código 1.
  - Arquivos: `rastro/ia/cliente.py`, `rastro/cli.py`, `tests/ia/test_cliente.py`
  - Teste: `test_r11_1_*`, `test_r11_2_*`, `test_r14_1_*` a `test_r14_3_*`, `test_r14_8_*`
  - Requisito: R11.1, R11.2, R14.1–R14.3, R14.8
  - Revisão: @luiz.pagliari

- [x] **T34 Tirar dados sensíveis do que vai para a IA**
  - Entrega: `ia/sanitizacao.py`.
  - Aceite: JWT, `Bearer`, chaves longas e query strings viram `[removido]`.
  - Arquivos: `rastro/ia/sanitizacao.py`, `tests/ia/test_sanitizacao.py`
  - Teste: `test_r16_3_*`
  - Requisito: R16.3
  - Revisão: @cristiano.albino

- [x] **T35 Chamar o Claude pela CLI**
  - Entrega: `provedores/claude.py`.
  - Aceite: prompt pela entrada padrão, tokens lidos da resposta; teste com `subprocess.run` trocado por dublê.
  - Arquivos: `rastro/ia/provedores/claude.py`, `tests/ia/provedores/test_claude.py`
  - Teste: `test_r14_4_*`
  - Requisito: R14.4
  - Revisão: @luiz.pagliari

- [x] **T36 Chamar o Codex pela CLI**
  - Entrega: `provedores/codex.py`.
  - Aceite: igual à T35, com o formato do Codex.
  - Arquivos: `rastro/ia/provedores/codex.py`, `tests/ia/provedores/test_codex.py`
  - Teste: `test_r14_4_*`
  - Requisito: R14.4
  - Revisão: @luiz.pagliari

- [x] **T37 Chamar o Kiro pela CLI**
  - Entrega: `provedores/kiro.py`.
  - Aceite: igual à T35, com o formato do Kiro.
  - Arquivos: `rastro/ia/provedores/kiro.py`, `tests/ia/provedores/test_kiro.py`
  - Teste: `test_r14_4_*`
  - Requisito: R14.4
  - Revisão: @luiz.pagliari

- [x] **T38 Explicar cada achado com IA**
  - Entrega: prompt `explicar_achado.md` e `explicacao/ia.py`, ligados ao fluxo e à task.
  - Aceite: resposta válida vira `Explicacao` marcada como IA; resposta inválida usa o resumo do aviso e o selo "sem explicação da IA".
  - Arquivos: `rastro/ia/prompts/explicar_achado.md`, `rastro/explicacao/ia.py`, `rastro/fluxo.py`, `tests/explicacao/test_ia.py`
  - Teste: `test_r07_*`
  - Requisito: R07.1–R07.4
  - Revisão: @luiz.pagliari

- [x] **T39 Mostrar onde a IA entrou**
  - Entrega: contagem com IA × sem IA no JSON e os componentes `PainelIA` e `ExplicacaoIA`.
  - Aceite: o painel mostra chamadas, entrada, resposta, tempo e tokens, ou "não informado" quando faltar; numa análise sem IA, mostra "IA desligada nesta análise"; lista as travas acionadas, com o que barraram e por quê.
  - Arquivos: `rastro/relatorio/json.py`, `frontend/src/componentes/PainelIA.*`, `ExplicacaoIA.*`, `tests/relatorio/test_json.py`
  - Teste: `test_r11_3_*`, `test_r21_10_*`
  - Requisito: R11.3, R21.10
  - Revisão: @luiz.pagliari

- [x] **T40 Conferir o trecho no código publicado**
  - Entrega: leitura do `.tgz` do npm em memória (com conferência de integridade) e trava `codigo_publicado.py`.
  - Aceite: trecho real do pacote passa; trecho inventado não passa; nada é extraído em disco nem executado; pacote acima de 10 MB fica "a confirmar".
  - Arquivos: `rastro/fontes/registro_npm.py`, `rastro/travas/codigo_publicado.py`, `tests/fontes/test_registro_npm.py`, `tests/travas/test_codigo_publicado.py`
  - Teste: `test_r21_5_*` (`.tgz` montado no teste, sem rede)
  - Requisito: R21.5
  - Revisão: @ali.santos

- [x] **T41 Identificar bibliotecas em bundles com IA** · prazo limite 04/12
  - Entrega: `bundles.py`, prompt `identificar_bibliotecas.md` e `identificacao/ia.py`.
  - Aceite: no HAR do Juice Shop, confirma ao menos uma biblioteca do gabarito que a assinatura não vê; toda biblioteca da IA passa pelas travas 1 a 6 antes de entrar no relatório.
  - Arquivos: `rastro/identificacao/bundles.py`, `rastro/identificacao/ia.py`, `rastro/ia/prompts/identificar_bibliotecas.md`, `tests/identificacao/test_bundles.py`, `tests/identificacao/test_ia.py`
  - Teste: `test_r03_*`
  - Requisito: R03.1–R03.5, R21.8
  - Revisão: @ali.santos

- [x] **T52 Ligar a IA na linha de comando**
  - Entrega: o `cli.py` monta o `ClienteDeIA` com o provedor escolhido (`--ia`, `RASTRO_IA` ou Kiro) e passa ao `fluxo.analisar`; sai a mensagem "ainda não está disponível".
  - Aceite: `analisar` sem `--sem-ia`, com a CLI instalada, gera o relatório com a IA (identificação em bundles, explicações e chamadas no JSON); IA inválida ou CLI ausente seguem em código 1; teste com o provedor trocado por dublê.
  - Arquivos: `rastro/cli.py`, `tests/test_cli.py`, `design.md`
  - Teste: `test_r14_*`
  - Requisito: R14.1–R14.4, R14.8
  - Revisão: @luiz.pagliari

## Fase 4. Entregar

- [x] **T42 Instalar do zero no Windows e no Linux**
  - Entrega: instalação conferida numa máquina limpa de cada sistema, só com Python e a CLI de IA já instalada.
  - Aceite: seguindo só o README, gera o relatório com IA e com `--sem-ia`, sem Node e sem instalar nada global; o comando `rastro` criado com `py -m rastro instalar` (T57) roda de outra pasta e o `rastro desinstalar` o remove; no Windows, a lista "A conferir no Windows" de `docs/historico/spike/clis-de-ia.md` está conferida e a coluna Windows da tabela de provedores do design, preenchida.
  - Arquivos: `README.md` (ajustes que aparecerem), `docs/historico/spike/clis-de-ia.md`, `design.md`
  - Teste: verificação manual.
  - Requisito: R14.4, R17.2, R18.1, R20.1–R20.3
  - Revisão: @ali.santos
  - Conclusão: instalação, `rastro --help`, `rastro como-usar`, análises com e sem IA, desinstalação e CLIs foram conferidos no Windows pelo grupo; evidências visuais foram enviadas na conversa.

- [x] **T43 Escrever o README de uso**
  - Entrega: instalação, uso e roteiro de verificação manual, com comandos Windows e Linux lado a lado e prints; seção "Desenvolvido com IA".
  - Aceite: outra pessoa do grupo segue o README do zero e gera o relatório.
  - Arquivos: `README.md`, `docs/prints/*`
  - Teste: verificação manual.
  - Requisito: R20.1–R20.4
  - Revisão: @cristiano.albino

- [x] **T44 Publicar o relatório de cobertura**
  - Entrega: relatório HTML do `pytest-cov` em `docs/cobertura/`.
  - Aceite: regras de negócio ≥ 60% (meta 80%); o número está no README.
  - Arquivos: `docs/cobertura/*`, `README.md`
  - Teste: `pytest --cov`
  - Requisito: R19.1
  - Revisão: @geison.santos

- [x] **T45 Registrar as decisões**
  - Entrega: um arquivo por decisão da seção 16 do design.
  - Aceite: cada arquivo tem contexto, decisão e alternativas.
  - Arquivos: `docs/decisoes/*.md`
  - Teste: não se aplica.
  - Requisito: entregável do curso
  - Revisão: @cristiano.albino

- [ ] **T46 Medir com e sem IA**
  - Entrega: tempo de triagem manual × Rastro, bibliotecas e falhas com e sem IA, tokens e tempo por provedor.
  - Aceite: números reais no README e no pitch, no lugar dos ilustrativos; **nenhuma biblioteca confirmada fora do gabarito** (falso positivo confirmado = 0) e quantas sugestões da IA cada trava barrou.
  - Arquivos: `avaliacao/resultados.md`, `README.md`, `docs/historico/pitch-inicial.pdf`
  - Teste: não se aplica.
  - Requisito: métricas do PRD
  - Revisão: @luiz.pagliari
  - Pendente: a medição dos três HARs está publicada, mas falta o tempo de triagem manual; o Codex também ficou fora da medição por falta de credencial válida.

- [x] **T47 Gravar a apresentação e o demo**
  - Entrega: apresentação de slides narrada e demo do HAR exportado ao relatório e à task aberta.
  - Aceite: links das gravações no README.
  - Arquivos: `README.md`
  - Teste: não se aplica.
  - Requisito: entregável do curso
  - Revisão: @halan.bacca
  - Conclusão: o vídeo "Do primeiro passo à entrega" (https://www.youtube.com/watch?v=VC6OCWtWOAk) cobre a apresentação e o demo e está no README e no Pages (T113). Em 07/12 o endpoint oEmbed do YouTube o devolveu sem login, o que comprova o acesso anônimo.

- [x] **T48 Preparar a versão final**
  - Entrega: PRD final em `docs/prd.pdf`, com o pitch já em `docs/` e o logo em `frontend/src/assets/`; a spec, o steering e o README citam só esses arquivos.
  - Aceite: código, spec, steering e README só citam arquivos que estão no repositório; build, `ruff`, `mypy` e `pytest` passam.
  - Arquivos: `docs/prd.pdf`, `frontend/src/assets/*`, `.kiro/steering/*`, `.kiro/specs/rastro/*`, `README.md`
  - Teste: `npm run build`, `ruff check`, `mypy rastro` e `pytest --cov=rastro --cov-report=term`.
  - Requisito: R20.5
  - Revisão: @luiz.pagliari
  - Conclusão: `docs/prd.pdf` foi gerado; os caminhos históricos da spec foram corrigidos; a verificação local passa.

## Extensão: OSV e NVD (só se houver tempo)

Começa só se as fases 1 e 2 estiverem fechadas. Prazo limite: 02/12. O que não fechar vai para os planos futuros, e a análise segue só com o GitHub Advisory.

- [x] **T49 Consultar o OSV**
  - Entrega: `fontes/osv.py` implementando `ConectorDeAvisos` e a leitura da faixa `SEMVER` do OSV.
  - Aceite: converte uma resposta gravada do OSV em `Aviso` com apelidos; falha do OSV não para a análise.
  - Arquivos: `rastro/fontes/osv.py`, `rastro/travas/faixa_de_versao.py`, `tests/fontes/test_osv.py`, `tests/dados/osv-*.json`
  - Teste: `test_r04a_1_*`, `test_r04a_6_*`
  - Requisito: R04A.1, R04A.6
  - Revisão: @cristiano.albino

- [x] **T50 Completar o CVSS pelo NVD**
  - Entrega: `fontes/nvd.py`, chamado só para aviso com CVE e sem CVSS.
  - Aceite: aviso sem CVSS ganha o do NVD, com a fonte registrada; usa `NVD_API_KEY` quando existe; uma consulta por CVE.
  - Arquivos: `rastro/fontes/nvd.py`, `tests/fontes/test_nvd.py`, `tests/dados/nvd-*.json`
  - Teste: `test_r04a_2_*`, `test_r04a_7_*`
  - Requisito: R04A.2, R04A.6, R04A.7
  - Revisão: @ali.santos

- [x] **T51 Juntar avisos de fontes diferentes**
  - Entrega: `fontes/juncao.py` (puro) ligado ao fluxo.
  - Aceite: o mesmo aviso no GitHub e no OSV aparece uma vez, com as duas fontes; discordância segue a ordem fixa; a origem mostra a fonte de cada campo.
  - Arquivos: `rastro/fontes/juncao.py`, `rastro/fluxo.py`, `tests/fontes/test_juncao.py`
  - Teste: `test_r04a_3_*` a `test_r04a_5_*`
  - Requisito: R04A.3–R04A.5
  - Revisão: @geison.santos

## Extensão: gravar a visita (branch `feat/gravar`, só se houver tempo)

O auditor grava o HAR pelo próprio Rastro, sem DevTools: abre um navegador, navega (à mão ou com um robô com travas) e a análise roda ao fechar. Base: os spikes de 13/11 (T58). Corre na branch `feat/gravar` e volta ao `main` por merge, sem rebase. Prazo limite: 08/12. O que não fechar fica nos planos futuros. T58 a T61 já entregam a gravação manual; T62 e T63 são o robô.

Sem revisor definido: os commits saem sem `Co-authored-by` até o grupo escolher quem revisa.

- [x] **T58 Registrar os spikes da gravação com Playwright**
  - Entrega: `docs/historico/spike/gravacao-com-playwright.md` com o que os dois spikes de 13/11 mostraram.
  - Aceite: o documento traz como foi feito, os números contra o gabarito (Juice Shop, WebGoat, Drupal), o formato do HAR do Playwright (`mode: "minimal"`, sem `log.pages`, cookies só nos cabeçalhos), o tamanho do download, o Ctrl+C que perdia o HAR e o que fica para conferir no Windows.
  - Arquivos: `docs/historico/spike/gravacao-com-playwright.md`
  - Teste: não se aplica.
  - Requisito: base para R24
  - Revisão: a definir

- [x] **T59 Especificar a gravação da visita**
  - Entrega: R24 no `requirements.md`, seção nova no `design.md` e a decisão 12 (o Rastro abre um navegador que a pessoa controla, com Playwright opcional).
  - Aceite: R24 cobre o comando, as dependências que faltam, a pasta da gravação, o aviso sobre a sessão no HAR, a análise ao fim, o robô e suas travas; o `product.md` e o `tech.md` deixam de pôr o Playwright como fora do escopo e explicam a exceção à dependência zero e à regra de rede; o PRD e o pitch acompanham.
  - Arquivos: `.kiro/specs/rastro/requirements.md`, `.kiro/specs/rastro/design.md`, `.kiro/specs/rastro/dependencias.md`, `docs/decisoes/12-gravar-com-playwright.md`, `.kiro/steering/product.md`, `.kiro/steering/tech.md`, `.kiro/steering/structure.md`
  - Conclusão: o `docs/prd.pdf` final (T48) já traz o `gravar`, o Playwright opcional e a segurança ativa. Sobra só o pitch, que ficou como registro histórico em `docs/historico/pitch-inicial.pdf` e não cita a extensão.
  - Teste: não se aplica.
  - Requisito: R24
  - Revisão: a definir

- [x] **T60 Gravar a visita à mão com `rastro gravar`**
  - Entrega: o comando `rastro gravar <url>` abre o Chrome (ou o Edge) pelo Playwright, espera a pessoa fechar a janela, grava o HAR numa pasta nova e roda a análise com as mesmas opções do `analisar`.
  - Aceite: sem o Playwright, sai com 1 e diz o comando de instalação; sem Chrome nem Edge, diz o que instalar; nunca instala nada; o HAR vai para `~/Rastro/gravacoes/<site>/<AAAA-MM-DD_HH-MM-SS>/visita.har`, sem sobrescrever; o import do Playwright só acontece nesse comando.
  - Arquivos: `rastro/captura/` (`sessao.py`, `pasta.py`, `playwright.py`), `rastro/cli.py`, `tests/captura/`, `tests/test_cli.py`, `pyproject.toml`, `requirements-dev.txt`, `docs/historico/spike/gravacao-com-playwright.md`
  - Teste: `test_r24_*`, com o Playwright trocado por dublê. A abertura real do navegador e o Ctrl+C foram conferidos à mão no Linux (Juice Shop); fechar a janela e o Windows ficam para a T42.
  - Requisito: R24.1–R24.7, R16.1, R17.1, R20.2
  - Revisão: a definir

- [x] **T61 Avisar sobre a sessão gravada no HAR**
  - Entrega: o terminal avisa que o HAR gravado pelo comando guarda a sessão (cabeçalhos `Cookie` e `Set-Cookie`), e a checagem de cookie sem dado deixa de mandar "exportar o HAR completo" quando o HAR veio do `gravar`.
  - Aceite: o aviso aparece ao fim do `gravar`, logo depois do caminho do arquivo; a mensagem das checagens C06–C08 muda só no HAR do `gravar` (o `analisar` continua igual).
  - Arquivos: `rastro/cli.py`, `rastro/fluxo.py`, `rastro/configuracao/checagens.py`, `tests/test_cli.py`, `tests/configuracao/test_checagens.py`, `.kiro/specs/rastro/requirements.md`, `.kiro/specs/rastro/design.md`
  - Teste: `test_r24_*`, `test_r06_7_*`
  - Requisito: R24.8, R24.9, R06.7
  - Revisão: a definir

- [x] **T62 Navegar sozinho com travas**
  - Entrega: `rastro gravar <url> --robo` navega pelos links do próprio site, com limite de páginas, tempo e profundidade, no máximo 2 páginas por família de URL e sem seguir links de sair, excluir ou com `token=`.
  - Aceite: nunca visita a mesma URL duas vezes; para no primeiro limite atingido e diz qual; o progresso aparece no terminal; Ctrl+C ou fechar a janela param o robô e o HAR é gravado com o que já foi coletado (`handle_sigint=False`).
  - Arquivos: `rastro/captura/robo.py`, `rastro/captura/sessao.py`, `rastro/captura/playwright.py`, `rastro/cli.py`, `tests/captura/test_robo.py`, `tests/test_cli.py`, `.kiro/specs/rastro/requirements.md`, `.kiro/specs/rastro/design.md`
  - Teste: `test_r24_*`, com a navegação trocada por dublê (sem rede).
  - Requisito: R24.10–R24.14
  - Revisão: a definir

- [x] **T63 Combinar o robô com a navegação da pessoa**
  - Entrega: no `--robo`, a pessoa faz login antes e aperta Enter para o robô começar, depois de um aviso sobre usar o robô logado em produção; ao fim, a janela fica aberta para ela visitar mais páginas antes de fechar.
  - Aceite: sem Enter, o robô não começa; Ctrl+C ou janela fechada antes do Enter encerram a gravação sem robô; o aviso recomenda o modo manual para usuário com permissão ou dados sensíveis; depois do robô, a gravação só termina quando a janela é fechada.
  - Arquivos: `rastro/captura/sessao.py`, `rastro/cli.py`, `tests/captura/test_sessao.py`, `tests/test_cli.py`, `.kiro/specs/rastro/requirements.md`, `.kiro/specs/rastro/design.md`
  - Teste: `test_r24_*`
  - Requisito: R24.10, R24.15, R24.16
  - Revisão: a definir

- [x] **T64 Ensinar a gravar a visita**
  - Entrega: README, guia de desenvolvimento e a tela "Como usar" com o `gravar`, nos comandos de Linux e de Windows.
  - Aceite: o passo a passo instala o Playwright e grava uma visita do zero nos dois sistemas; a tela "Como usar" deixa escolher o jeito de gravar (DevTools, o Rastro grava, o robô navega) e mostra só os passos dele (R24.17). Linux conferido; Windows na T42.
  - Arquivos: `README.md`, `docs/guia-de-desenvolvimento.md`, `frontend/src/dados/guia.ts`, `frontend/src/dados/tour.ts`, `frontend/src/componentes/GuiaComoUsar.tsx`, `frontend/src/componentes/AnimacaoDoModo.tsx`, `frontend/src/componentes/IlustracaoDoGuia.tsx`, `rastro/relatorio/modelo.html`, `.kiro/specs/rastro/requirements.md` (painel ao vivo nos planos futuros)
  - Teste: verificação manual.
  - Requisito: R24 (R24.17), R20.1
  - Revisão: a definir

- [x] **T65 Mostrar no terminal que o Rastro está trabalhando**
  - Entrega: a análise mostra a etapa (`[3/7]`), os itens e o tempo; o `gravar` mostra numa linha ao vivo se está abrindo, gravando, com o robô ou salvando, e destaca o que a pessoa precisa fazer.
  - Aceite: num terminal, a linha gira e o tempo corre enquanto a IA ou a rede respondem, e cada etapa fica com `ok`; com a saída num arquivo, só os nomes das etapas, sem códigos de controle; conferido num pseudo-terminal com a análise do `loja.har` e com um `gravar` de verdade (Chrome, site local, Ctrl+C).
  - Arquivos: `rastro/andamento.py`, `rastro/terminal.py`, `rastro/fluxo.py`, `rastro/cli.py`, `rastro/travas/conferencia.py`, `rastro/fontes/consulta.py`, `rastro/identificacao/ia.py`, `rastro/explicacao/ia.py`, `tests/test_terminal.py`, `tests/test_fluxo.py`, `tests/test_cli.py`, `README.md`, `docs/guia-de-desenvolvimento.md`, `frontend/src/dados/guia.ts`, `rastro/relatorio/modelo.html`, `.kiro/steering/structure.md`
  - Teste: `test_r13_10_*`, `test_r24_18_*`, `test_r24_19_*`
  - Requisito: R13.10, R24.18, R24.19
  - Revisão: a definir

## Instalar com um comando

- [x] **T66 Instalar o Rastro com um comando só**
  - Entrega: `install.sh` na raiz, rodado com `curl -fsSL https://raw.githubusercontent.com/SENAI-IA/iapd-26t1-e01-rastro/main/install.sh | bash`; o `desinstalar` mostra como limpar tudo; README e "Como usar" ensinam o comando novo em vez do `git clone`.
  - Aceite: sem Git e sem `sudo`, o instalador baixa a `main` para `~/.local/share/rastro` e cria o comando `rastro`; rodar de novo atualiza sem deixar a versão velha; uma pasta que ele não criou não é tocada; sem Python 3.10+ ou sem download, para com mensagem clara e não deixa nada; o `desinstalar` lista os comandos para apagar a pasta do instalador (só se tiver a marca, nunca a de um clone) e a `~/Rastro`, sem apagar nada; no "Como usar", o comando longo quebra a linha e o "Copiar" continua visível.
  - Arquivos: `install.sh`, `rastro/atalho.py`, `rastro/cli.py`, `tests/test_atalho.py`, `tests/test_install_sh.py`, `README.md`, `docs/guia-de-desenvolvimento.md`, `frontend/src/dados/guia.ts`, `frontend/src/componentes/IlustracaoDoGuia.tsx`, `frontend/src/componentes/PassoDoGuia.css`, `rastro/relatorio/modelo.html`, `.kiro/specs/rastro/requirements.md`, `.kiro/specs/rastro/design.md`
  - Teste: `test_r17_4_*`: roda o `install.sh` com `sh` numa pasta de usuário falsa, baixando um `.tar.gz` montado do projeto por `file://` (sem rede); confere o comando criado, a atualização, a pasta alheia e o download que falha. Manual: `curl ... | bash` com bash e dash, `rastro --help` de outra pasta e `rastro desinstalar`; "Como usar" no Chrome, 1280 px claro e 390 px escuro.
  - Requisito: R17.4, R20.1
  - Revisão: a definir

## Extensão: validações de segurança ativas, num comando separado

O Rastro continua passivo em `analisar`. O comando `pentest --autorizo` faz validações HTTP limitadas num escopo isolado (`rastro/pentest/`) e grava o `pentest.json`; o `analisar --pentest` só leva esse resultado para a aba Segurança ativa (R25, design seção 19, decisão 13). Nada disso entra na nota, nas checagens nem no plano de ação.

- [x] **T66 Criar a sonda HTTP segura das validações ativas**
  - Entrega: modelos, privacidade e sonda HTTP sem corpo, cookies ou autorização.
  - Aceite: a execução usa apenas `GET`, `HEAD` e `OPTIONS`, timeout de 5 segundos, pausa e sem redirecionamentos; sem `--autorizo` não lê o HAR nem acessa a rede.
  - Arquivos: `rastro/pentest/__init__.py`, `rastro/pentest/modelos.py`, `rastro/pentest/erros.py`, `rastro/pentest/privacidade.py`, `rastro/pentest/sonda.py`, `tests/pentest/test_sonda.py`, `tests/pentest/test_privacidade.py`
  - Teste: `test_r16_1_*`, `test_r16_3_*`, `test_r25_1_*`, `test_r25_2_*`
  - Requisito: R16.1–R16.4, R25.1, R25.2
  - Revisão: @ali.santos

- [x] **T67 Selecionar alvos e validar respostas ativas**
  - Entrega: seleção de até 20 URLs do mesmo host e validações de headers, CORS, cookies e disponibilidade.
  - Aceite: outro host, credencial, query, caminho com segredo, método inseguro e URL repetida são ignorados; cada resposta fica `falhou`, `passou` ou `nao_verificada` sem inventar status ou cabeçalho.
  - Arquivos: `rastro/pentest/fluxo.py`, `rastro/pentest/validacoes.py`, `tests/pentest/test_fluxo.py`, `tests/pentest/test_validacoes.py`
  - Teste: `test_r25_3_*` a `test_r25_6_*`, `test_r25_13_*`
  - Requisito: R25.3–R25.6, R25.13
  - Revisão: @cristiano.albino

- [x] **T68 Gravar as validações de segurança ativas**
  - Entrega: comando `python -m rastro pentest <arquivo.har> --autorizo` e `pentest.json` com formato fechado.
  - Aceite: grava em `~/Rastro/pentest/<site>/<AAAA-MM-DD_HH-MM-SS>/pentest.json`, com SHA-256 do HAR; pasta existente, HAR inválido ou sem site saem com código 1 sem gravar; terminal mostra escopo e resumo.
  - Arquivos: `rastro/pentest/formato.py`, `rastro/pentest/leitor.py`, `rastro/pentest/gravacao.py`, `rastro/cli.py`, `tests/pentest/test_formato.py`, `tests/pentest/test_gravacao.py`, `tests/pentest/test_cli_pentest.py`, `README.md`, `docs/guia-de-desenvolvimento.md`
  - Teste: `test_r25_7_*` a `test_r25_9_*`, `test_r25_14_*`
  - Requisito: R25.7–R25.9, R25.14
  - Revisão: @geison.santos

- [x] **T69 Levar as validações ativas ao JSON do relatório**
  - Entrega: `analisar --pentest <pentest.json>` lê resultado do mesmo HAR sem novas requisições.
  - Aceite: resultado inválido ou de outro HAR sai antes de gravar; sem a opção, `pentest: null`; nota, achados, checagens e plano permanecem iguais.
  - Arquivos: `rastro/relatorio/json.py`, `rastro/cli.py`, `tests/relatorio/test_json.py`, `tests/test_cli.py`
  - Teste: `test_r25_10_*` a `test_r25_11_*`
  - Requisito: R25.10, R25.11
  - Revisão: @geison.santos

- [x] **T70 Mostrar a aba Segurança ativa no relatório**
  - Entrega: aba e painel de validações ativas, com guia e tour atualizados.
  - Aceite: a aba só aparece com resultado; mostra host, HAR, data, resumo, três situações e autorização; o Como usar mostra o comando opcional e o Tour mostra a aba quando ela existe; claro, escuro, 400px e teclado conferidos.
  - Arquivos: `frontend/src/tipos.ts`, `frontend/src/App.tsx`, `frontend/src/componentes/BarraSuperior.*`, `frontend/src/componentes/PainelPentest.*`, `frontend/src/componentes/ItemDoPentest.*`, `frontend/src/dados/guia.ts`, `frontend/src/dados/tour.ts`, `frontend/src/dados/glossario.ts`, `frontend/src/componentes/IlustracaoDoGuia.tsx`, `rastro/relatorio/modelo.html`, `README.md`, `docs/guia-de-desenvolvimento.md`
  - Teste: verificação manual.
  - Requisito: R25.12
  - Revisão: @halan.bacca

- [x] **T71 Situar a segurança ativa no guia OWASP WSTG**
  - Entrega: cada validação cita o teste do WSTG que cobre, e a aba agrupa os resultados por proteção, em linguagem simples, com o escopo declarado.
  - Aceite: `pentest.json` na versão 2 com `referencia` por validação; referência errada ou formato 1 são recusados; terminal, aba e Como usar declaram o escopo; aba "Segurança ativa" com "A corrigir", "Em ordem" e "Não conferido"; claro, escuro e 400px conferidos.
  - Arquivos: `rastro/pentest/modelos.py`, `rastro/pentest/validacoes.py`, `rastro/pentest/formato.py`, `rastro/pentest/fluxo.py`, `rastro/cli.py`, `tests/pentest/test_validacoes.py`, `tests/pentest/test_formato.py`, `tests/pentest/test_cli_pentest.py`, `frontend/src/dados/segurancaAtiva.ts`, `frontend/src/componentes/PainelPentest.*`, `frontend/src/componentes/ItemDoPentest.*`, `frontend/src/componentes/BarraSuperior.tsx`, `frontend/src/dados/glossario.ts`, `frontend/src/dados/guia.ts`, `frontend/src/dados/tour.ts`, `frontend/src/tipos.ts`, `rastro/relatorio/modelo.html`
  - Teste: `test_r25_15_*`; aba por verificação manual.
  - Requisito: R25.12, R25.15
  - Revisão: @luiz.pagliari

## Rodada de legibilidade

Polimento sem mudar comportamento, para que quem não domina Python, TypeScript ou React entenda rápido cada camada, arquivo e função (R19.4). A T89 fecha a rodada, depois da T90, da T91 e do polimento da documentação (T92 a T96). Siglas de domínio ficam; abreviação vira nome completo; a responsabilidade se explica pelo nome, sem comentário. As chaves do JSON do relatório e do `pentest.json` não mudam nesta rodada.

- [x] **T72 Registrar a rodada de legibilidade e o diagrama da arquitetura**
  - Entrega: tasks T72–T89, critério R19.4 e diagrama interativo das camadas para o time.
  - Aceite: as tasks estão no `tasks.md` e no kanban; o diagrama mostra cada camada, o que ela faz e a ordem do fluxo da análise e do pentest.
  - Arquivos: `.kiro/specs/rastro/requirements.md`, `.kiro/specs/rastro/tasks.md`, `.kiro/specs/rastro/kanban.md`, `docs/arquitetura/arquitetura.html`
  - Teste: não se aplica (documentação).
  - Requisito: R19.4
  - Revisão: @cristiano.albino

- [x] **T73 Dividir a linha de comando por comando**
  - Entrega: `rastro/comandos/` com um arquivo por comando (analisar, gravar, pentest, instalar), os argumentos e o resumo no terminal; `cli.py` fica só com a entrada.
  - Aceite: nenhum arquivo da linha de comando passa de ~250 linhas; `rastro.cli:principal` continua sendo a entrada; Verificação: `ruff`, `mypy` e `pytest` passam, sem mudar comportamento.
  - Arquivos: `rastro/cli.py`, `rastro/comandos/`, `tests/test_cli.py`, `tests/test_atalho.py`, `tests/dubles.py`, `tests/comandos/`, `.kiro/steering/structure.md`, `.kiro/steering/codigo-python.md`
  - Teste: os testes atuais da CLI, apontando para o módulo novo.
  - Requisito: R19.4
  - Revisão: @luiz.pagliari

- [x] **T74 Corrigir a direção das dependências entre camadas**
  - Entrega: módulos neutros para o que mais de uma camada usa: gravação segura de arquivos, versão semver e nome `pacote@versao`.
  - Aceite: `fontes/`, `explicacao/` e `captura/` deixam de importar de `acao/`, `travas/` e `relatorio/`; Verificação: `ruff`, `mypy` e `pytest` passam, sem mudar comportamento.
  - Arquivos: `rastro/gravacao_segura.py`, `rastro/versao_semver.py`, `rastro/modelos_da_analise.py`, `rastro/fontes/faixas_do_osv.py`, `rastro/identificacao/modelos.py`, `rastro/risco/achados.py`, `rastro/risco/prioridade.py`, `rastro/relatorio/gravacao.py`, `rastro/pentest/gravacao.py`, `rastro/captura/pasta.py`, `rastro/travas/`, `rastro/acao/plano.py`, `rastro/fontes/`, `rastro/explicacao/ia.py`, `rastro/fluxo.py`, testes espelhados, `.kiro/steering/structure.md`, `.kiro/skills/rastro-nova-regra/SKILL.md`
  - Teste: os testes atuais, mais um por módulo novo.
  - Requisito: R19.4
  - Revisão: @geison.santos

- [x] **T75 Dar nome único e claro aos arquivos**
  - Entrega: arquivos de nome repetido ou vago renomeados pelo que fazem (`relatorio/json.py`, `relatorio/html.py`, `pentest/fluxo.py`, `pentest/formato.py`, `pentest/leitor.py`, `identificacao/ia.py`, `explicacao/ia.py`, `travas/explicacao.py`, `fontes/juncao.py`, `acao/task.py`).
  - Aceite: nenhum nome de arquivo se repete entre pastas (fora `modelos.py`) nem sombreia módulo do Python; testes renomeados junto; Verificação: `ruff`, `mypy` e `pytest` passam, sem mudar comportamento.
  - Arquivos: `rastro/`, `tests/`, `.kiro/steering/structure.md`, `.kiro/steering/codigo-python.md`, `.kiro/skills/rastro-nova-regra/SKILL.md`
  - Teste: os testes atuais, nos arquivos renomeados.
  - Requisito: R19.4
  - Revisão: @ali.santos

- [x] **T76 Dividir a montagem do relatório JSON**
  - Entrega: montagem do relatório separada em limitações, resumo, painel da IA e visita.
  - Aceite: o JSON gerado é idêntico ao de antes para o mesmo HAR; Verificação: `ruff`, `mypy` e `pytest` passam, sem mudar comportamento.
  - Arquivos: `rastro/relatorio/`, `rastro/risco/achados.py`, `rastro/comandos/comando_analisar.py`, `tests/relatorio/`, `tests/dubles.py`, `.kiro/steering/structure.md`
  - Teste: os testes atuais do relatório.
  - Requisito: R19.4
  - Revisão: @geison.santos

- [x] **T77 Quebrar as validações ativas em uma função por validação**
  - Entrega: `validar_resposta` vira uma função por proteção; constantes, resumo e `ler_pentest` deixam de existir em dobro.
  - Aceite: nenhuma função do pentest passa de ~25 linhas; o `pentest.json` sai igual; Verificação: `ruff`, `mypy` e `pytest` passam, sem mudar comportamento.
  - Arquivos: `rastro/pentest/`, `rastro/comandos/comando_pentest.py`, `tests/pentest/`, `.kiro/steering/structure.md`
  - Teste: os testes atuais do pentest.
  - Requisito: R19.4
  - Revisão: @ali.santos

- [x] **T78 Juntar o acesso HTTP das fontes**
  - Entrega: um só lugar para baixar JSON e explicar erro HTTP; pacote npm (bytes) separado do registro (rede); CVSS do NVD separado do cliente.
  - Aceite: os quatro conectores usam o mesmo código de HTTP; Verificação: `ruff`, `mypy` e `pytest` passam, sem mudar comportamento.
  - Arquivos: `rastro/fontes/`, `rastro/fluxo_da_analise.py`, `rastro/risco/achados.py`, `rastro/travas/faixa_de_versao.py`, `tests/fontes/`, `tests/dubles.py`, `.kiro/steering/structure.md`, `.kiro/skills/rastro-nova-regra/SKILL.md`
  - Teste: os testes atuais das fontes.
  - Requisito: R19.4
  - Revisão: @cristiano.albino

- [x] **T79 Separar a escolha da IA e o que os provedores repetem**
  - Entrega: escolha da IA, contrato do provedor e execução da CLI em arquivos próprios; prompt montado num só lugar.
  - Aceite: os três provedores usam a mesma execução de CLI; Verificação: `ruff`, `mypy` e `pytest` passam, sem mudar comportamento.
  - Arquivos: `rastro/ia/`, `rastro/identificacao/bibliotecas_pela_ia.py`, `rastro/explicacao/explicacao_dos_achados.py`, `rastro/comandos/`, `rastro/fluxo_da_analise.py`, `rastro/modelos_da_analise.py`, `rastro/relatorio/painel_da_ia.py`, `tests/`, `.kiro/steering/`, `.kiro/skills/rastro-nova-regra/SKILL.md`
  - Teste: os testes atuais da IA.
  - Requisito: R19.4
  - Revisão: @luiz.pagliari

- [x] **T80 Separar as travas por assunto**
  - Entrega: JSON estrito, strings de JavaScript e a trava do pacote existente em arquivos próprios.
  - Aceite: cada arquivo de `travas/` é uma trava ou um apoio de uma trava; Verificação: `ruff`, `mypy` e `pytest` passam, sem mudar comportamento.
  - Arquivos: `rastro/travas/`, `rastro/explicacao/explicacao_dos_achados.py`, `rastro/identificacao/bibliotecas_pela_ia.py`, `tests/travas/`, `.kiro/steering/structure.md`, `.kiro/skills/rastro-nova-regra/SKILL.md`
  - Teste: os testes atuais das travas.
  - Requisito: R19.4
  - Revisão: @cristiano.albino

- [x] **T81 Separar regras, mecanismo e textos das checagens e do plano**
  - Entrega: `configuracao/` com regras, avaliação e testes de cabeçalho em arquivos próprios; `acao/` com os textos das correções fora do plano.
  - Aceite: `checagens.py` fica com as checagens e a tupla `CHECAGENS`; Verificação: `ruff`, `mypy` e `pytest` passam, sem mudar comportamento.
  - Arquivos: `rastro/configuracao/`, `rastro/acao/`, `rastro/risco/prioridade.py`, testes espelhados, `.kiro/steering/structure.md`, `.kiro/skills/rastro-nova-regra/SKILL.md`
  - Teste: os testes atuais.
  - Requisito: R19.4
  - Revisão: @geison.santos

- [x] **T82 Separar instalação, terminal e captura por papel**
  - Entrega: `atalho.py` vira `instalacao/`, `terminal.py` vira `terminal/`, e `captura/` separa regras dos links, endereço e espera.
  - Aceite: cada arquivo novo tem um papel só; Verificação: `ruff`, `mypy` e `pytest` passam, sem mudar comportamento.
  - Arquivos: `rastro/instalacao/` (era `rastro/atalho.py`), `rastro/terminal/` (era `rastro/terminal.py`), `rastro/captura/`, `rastro/comandos/`, testes espelhados, `.kiro/steering/structure.md`, `.kiro/steering/codigo-python.md`
  - Teste: os testes atuais.
  - Requisito: R19.4
  - Revisão: @ali.santos

- [x] **T83 Trocar abreviações por nomes completos no Python**
  - Entrega: sem `e_`/`eh_`, `_s`, `_ms`, `_mb`, `ia` como variável, `b`, `p`, `r`, `i`, `casa`; nomes internos completos.
  - Aceite: as chaves do JSON do relatório e do `pentest.json` não mudam; Verificação: `ruff`, `mypy` e `pytest` passam, sem mudar comportamento.
  - Arquivos: `rastro/`, `tests/`, `.kiro/steering/structure.md`, `.kiro/skills/rastro-nova-regra/SKILL.md`
  - Teste: os testes atuais.
  - Requisito: R19.4
  - Revisão: @luiz.pagliari

- [x] **T84 Trocar código esperto por laço e função com nome**
  - Entrega: walrus, lambdas, compreensões aninhadas, ternários encadeados e regex sem nome viram passos com nome.
  - Aceite: quem não domina Python lê cada função de cima para baixo; Verificação: `ruff`, `mypy` e `pytest` passam, sem mudar comportamento.
  - Arquivos: `rastro/`, `tests/`, `.kiro/steering/structure.md`, `.kiro/steering/codigo-python.md`
  - Teste: os testes atuais.
  - Requisito: R19.4
  - Revisão: @cristiano.albino

- [x] **T85 Organizar as pastas do frontend por responsabilidade**
  - Entrega: `relatorio/`, `conteudo/`, `estilos/`, `moldura/`, `zonas/`, `janelas/`, `guia/`, `segurancaAtiva/`, `basicos/`, `hooks/`, `calculosDeTela/`, `formatacao/`.
  - Aceite: `dados.ts` e `dados/` deixam de conflitar; Verificação: `npm run build` passa e o `modelo.html` gerado de novo abre igual (claro, escuro, 400px).
  - Arquivos: `frontend/src/`, `.kiro/steering/frontend-react.md`, `.kiro/skills/rastro-nova-regra/SKILL.md`
  - Teste: 60 telas (1280 e 400 px, claro e escuro, painel, foco, tarefa, origem do dado, segurança ativa, Como usar, tour) iguais pixel a pixel às de antes; o `modelo.html` gerado sai byte a byte igual.
  - Requisito: R19.4
  - Revisão: @halan.bacca

- [x] **T86 Juntar o comportamento repetido e dividir o App**
  - Entrega: janela modal, rolagem e movimento reduzido num só lugar; tema, foco e painel saem do `App.tsx`.
  - Aceite: `App.tsx` só liga as telas; Verificação: `npm run build` passa e o `modelo.html` gerado de novo abre igual (claro, escuro, 400px).
  - Arquivos: `frontend/src/` (`hooks/`, `calculosDeTela/`, `telas/`, `App.tsx` e os componentes que usavam o comportamento repetido), `rastro/relatorio/modelo.html`, `.kiro/steering/frontend-react.md`
  - Teste: 60 telas iguais pixel a pixel às de antes; sonda de comportamento (rolagem, foco, diálogo aberto e tema depois de 90 ações em 1280 e 400 px, com e sem movimento reduzido) igual entre o build antigo e o novo.
  - Requisito: R19.4
  - Revisão: @halan.bacca

- [x] **T87 Dividir os componentes grandes da tela**
  - Entrega: `IlustracaoDoGuia`, `AnimacaoDoModo`, `PainelOrigemDoDado`, `TourGuiado`, `PainelPentest`, `ReplayDaVisita`, `RadarDaVisita`, `PainelIA` e `GuiaComoUsar` em partes com um papel só.
  - Aceite: nenhum componente passa de ~40 linhas de JSX; Verificação: `npm run build` passa e o `modelo.html` gerado de novo abre igual (claro, escuro, 400px).
  - Arquivos: `frontend/src/` (componentes divididos, `guia/desenhos/`, `conteudo/terminaisDoGuia.ts`, contas novas em `calculosDeTela/`), `rastro/relatorio/modelo.html`, `.kiro/steering/frontend-react.md`, `.kiro/skills/rastro-nova-regra/SKILL.md`
  - Teste: 60 telas iguais pixel a pixel; sonda de comportamento igual; 310 quadros das animações do guia (cinco momentos, claro e escuro) iguais aos de antes.
  - Requisito: R19.4
  - Revisão: @halan.bacca

- [x] **T88 Padronizar os nomes do frontend**
  - Entrega: sem colisão entre tipo e componente, `Da`/`Do` padronizado, Task vira Tarefa no código, sem abreviação e sem ternário encadeado.
  - Aceite: as chaves do JSON não mudam; seletores do tour atualizados junto; Verificação: `npm run build` passa e o `modelo.html` gerado de novo abre igual (claro, escuro, 400px).
  - Arquivos: `frontend/src/` (componentes, tipos, classes CSS e ids renomeados), `rastro/relatorio/modelo.html`, `.kiro/steering/frontend-react.md`
  - Teste: 60 telas e 310 quadros do guia iguais pixel a pixel; o tour mostra os mesmos passos (11 com IA, 10 sem IA, em 1280 e 400 px); a sonda de comportamento só muda no nome das classes.
  - Requisito: R19.4
  - Revisão: @halan.bacca

- [x] **T90 Achatar ifs encadeados e laços no Python**
  - Entrega: funções de `rastro/` sem `if` dentro de `for` dentro de `if`; cadeias de `if`/`elif` que só escolhem um valor viram tabela (dicionário) ou função com nome; casos de saída cedo viram `return` logo no começo (cláusula de guarda); o corpo de laço com mais de uma decisão vira função com nome que diz o que cada volta faz.
  - Aceite: `ruff` com `C901` (complexidade) ligado em `pyproject.toml` e limite registrado em `codigo-python.md`, sem exceção; nenhuma função com mais de dois níveis de bloco aninhado (script de conferência no commit); JSON do relatório e `pentest.json` byte a byte iguais nos cenários de referência; `ruff`, `mypy` e `pytest` passam.
  - Arquivos: `rastro/`, `pyproject.toml`, `tests/test_legibilidade_do_codigo.py`, `.kiro/steering/codigo-python.md`
  - Teste: `test_r19_4_nenhuma_funcao_tem_mais_de_dois_niveis_de_bloco` (mede com `ast` cada função de `rastro/`); JSON do relatório e `pentest.json` de referência iguais antes e depois.
  - Requisito: R19.4
  - Revisão: @ali.santos

- [x] **T91 Achatar ifs encadeados e laços no frontend**
  - Entrega: componentes, hooks e contas de tela sem `if` dentro de laço dentro de `if`; cadeias de `if`/`else if` e `switch` que só escolhem um valor viram tabela (objeto) ou função com nome; saída cedo com `return` no começo; laço com mais de uma decisão vira função com nome por volta.
  - Aceite: nenhuma função com mais de dois níveis de bloco aninhado (script de conferência no commit) e regra registrada em `frontend-react.md`; `npm run build` passa; telas (1280 e 400 px, claro e escuro) e sonda de comportamento iguais às de antes.
  - Arquivos: `frontend/src/`, `frontend/conferirAninhamento.mjs`, `frontend/package.json`, `rastro/relatorio/modelo.html`, `.kiro/steering/frontend-react.md`
  - Teste: `npm run build` roda `conferirAninhamento.mjs`, que falha se alguma função tiver mais de dois níveis de bloco; 60 telas, 310 quadros do guia, sonda de comportamento e passos do tour iguais aos de antes.
  - Requisito: R19.4
  - Revisão: @halan.bacca

- [x] **T92 Separar o histórico e versionar a decisão 11**
  - Entrega: `docs/historico/` com os registros de uma etapa (spikes, análise inicial do pentest, `dependencias.md`, pitch inicial), cada um com uma linha no topo dizendo a data e que nomes de arquivo podem ter mudado; a decisão 11 entra no repositório.
  - Aceite: nenhum link aponta para o lugar antigo; a decisão 11 deixa de estar no `.git/info/exclude` e cita os caminhos atuais.
  - Arquivos: `docs/historico/`, `docs/decisoes/`, `.kiro/steering/structure.md`, `.kiro/specs/rastro/design.md`, `README.md`, `docs/guia-de-desenvolvimento.md`, `avaliacao/`
  - Teste: não se aplica (documentação); conferência de links quebrados.
  - Requisito: R19.4
  - Revisão: @cristiano.albino

- [x] **T93 Numerar as travas como a decisão 06**
  - Entrega: a faixa de versão é a trava 6 e a explicação sem fato novo é a trava 7 em todo lugar: R21.7 e R21.6 trocam de lugar na spec e os testes `test_r21_7_*`/`test_r21_6_*` são renomeados junto.
  - Aceite: spec, design, decisão 06, skill, avaliação e testes usam a mesma numeração; `ruff`, `mypy` e `pytest` passam com o mesmo número de testes.
  - Arquivos: `.kiro/specs/rastro/requirements.md`, `.kiro/specs/rastro/design.md`, `.kiro/specs/rastro/tasks.md` (citações R21.6 e R21.7), `tests/travas/test_faixa_de_versao.py`, `tests/travas/test_explicacao_sem_fato_novo.py`, `tests/test_versao_semver.py`, `tests/test_fluxo_da_analise.py`
  - Teste: os testes renomeados.
  - Requisito: R19.4
  - Revisão: @cristiano.albino

- [x] **T94 Reescrever o README no ritmo do Como usar**
  - Entrega: `README.md` para ler e sair usando, na ordem do guia "Como usar" (antes de começar, instalar, escolher o modo de gravar e seus passos, abrir o relatório, proteções opcionais, problemas comuns, seus dados), com uma seção curta "Desenvolvido com IA" e links de uma linha para o detalhe técnico.
  - Aceite: os passos e nomes batem com `frontend/src/conteudo/guia.ts`; nenhum link quebrado; nada técnico repetido do `docs/guia-de-desenvolvimento.md`.
  - Arquivos: `README.md`
  - Teste: não se aplica (documentação); comandos conferidos no terminal.
  - Requisito: R19.4
  - Revisão: @halan.bacca

- [x] **T95 Deixar o guia de desenvolvimento só para desenvolvimento**
  - Entrega: `docs/guia-de-desenvolvimento.md` com o que só o time precisa (preparar o ambiente, verificação, build do frontend, mapa da documentação, resultados com link) e o roteiro manual com as pendências do Windows numa lista só em `docs/verificacao-manual.md`.
  - Aceite: nenhum passo de uso repetido do `README.md`; números e nomes atuais.
  - Arquivos: `docs/guia-de-desenvolvimento.md`, `docs/verificacao-manual.md`
  - Teste: não se aplica (documentação).
  - Requisito: R19.4
  - Revisão: @luiz.pagliari

- [x] **T96 Enxugar a spec viva, as decisões e o steering**
  - Entrega: `design.md` sem lista arquivo a arquivo (aponta para `structure.md`), sem histórico de tasks e com nomes atuais; decisões com os caminhos atuais, a 13 absorvendo a análise do pentest; steering e skill sem repetir o que tem fonte única.
  - Aceite: cada assunto tem uma fonte única e os outros apontam para ela; nenhuma menção a arquivo que não existe mais.
  - Arquivos: `.kiro/specs/rastro/design.md`, `.kiro/specs/rastro/requirements.md`, `docs/decisoes/`, `.kiro/steering/`, `.kiro/skills/rastro-nova-regra/SKILL.md`, `avaliacao/`, `docs/guia-de-desenvolvimento.md` (aviso do tour aponta para o steering)
  - Teste: não se aplica (documentação); busca por nomes antigos.
  - Requisito: R19.4
  - Revisão: @geison.santos

- [x] **T89 Atualizar diagrama, steering e documentação para a estrutura nova**
  - Entrega: diagrama, `structure.md`, `codigo-python.md`, `frontend-react.md`, skill `rastro-nova-regra` e guia de desenvolvimento com os nomes novos.
  - Aceite: nenhum documento cita arquivo que não existe mais.
  - Arquivos: `docs/arquitetura/arquitetura.html`, `docs/cobertura/linux.md`, `docs/cobertura/html/` (steering, skill e READMEs foram atualizados nas T94 a T96)
  - Teste: não se aplica (documentação).
  - Requisito: R19.4
  - Revisão: @geison.santos

## Ajustes do relatório

- [x] **T97 Deixar o replay da visita mais discreto**
  - Entrega: o replay toca sozinho só na primeira vez que o relatório abre e, ao voltar de outra aba, abre no fim; depois do fim, o ponteiro do radar gira devagar sobre os pontos; botão e linha do tempo do replay mais discretos.
  - Aceite: trocar de aba e voltar não recomeça o replay; o ponteiro gira depois do fim e não gira com `prefers-reduced-motion`; controles legíveis no tema claro e no escuro. *(verificação manual na tela)*
  - Arquivos: `frontend/src/hooks/usarRelogioDoReplay.ts`, `frontend/src/zonas/rastreado/RadarDaVisita.tsx`, `frontend/src/zonas/rastreado/RadarDaVisita.css`, `frontend/src/zonas/rastreado/ReplayDaVisita.css`, `frontend/src/zonas/rastreado/ControlesDoReplay.tsx`, `rastro/relatorio/modelo.html`, `.kiro/specs/rastro/requirements.md`
  - Teste: o radar, verificação manual.
  - Requisito: R22.9
  - Revisão: sem revisor

- [x] **T98 Baixar as falhas em CSV e o relatório completo**
  - Entrega: botão "Baixar" na barra superior, no modelo do painel do riskmap, com as falhas das bibliotecas em CSV e o relatório completo num HTML só, para mandar a outra pessoa.
  - Aceite: o CSV abre no Excel em pt-BR com acentos, vírgula decimal e uma linha por falha; texto com cara de fórmula sai protegido; o HTML baixado abre sozinho, com todas as abas, sem erro e sem requisição externa; o menu fecha no Esc e no clique fora; funciona em 400px e nos dois temas. *(verificação manual na tela)*
  - Arquivos: `frontend/src/exportacao/`, `frontend/src/hooks/usarMenuAberto.ts`, `frontend/src/moldura/MenuDeBaixar.*`, `frontend/src/moldura/OpcaoDeBaixar.tsx`, `frontend/src/moldura/AcoesDaBarra.tsx`, `frontend/src/moldura/BarraSuperior.tsx`, `frontend/src/basicos/Icone.tsx`, `frontend/src/App.tsx`, `frontend/src/main.tsx`, `rastro/relatorio/modelo.html`, `.kiro/specs/rastro/requirements.md`, `.kiro/steering/frontend-react.md`, `README.md`
  - Teste: o botão, verificação manual.
  - Requisito: R13.11
  - Revisão: sem revisor

- [x] **T99 Mostrar os créditos do Kiro ou os tokens do Claude e do Codex**
  - Entrega: o provedor do Kiro roda com `--output-format stream-json`, lê o texto do `runFinished` (ou dos pedaços, se vier cortado) e soma os créditos do `meteringUsage`; o JSON ganha `creditos` por chamada e `ia.creditos_total`; o painel da IA mostra tokens ou créditos, o que o provedor informou, e "Consumo: não informado" só quando ele não informou nenhum dos dois (chamada que falhou ou formato da CLI que mudou), para a falha de coleta continuar visível.
  - Aceite: análise com o Kiro mostra os créditos por chamada e o total; com o Claude ou o Codex, os tokens; relatório antigo, sem créditos, mostra "não informado"; nenhum valor estimado. Uma chamada real ao Kiro 2.31.1 conferida.
  - Arquivos: `rastro/ia/provedor.py`, `rastro/ia/cliente.py`, `rastro/ia/provedores/kiro.py`, `rastro/ia/provedores/codex.py`, `rastro/ia/provedores/linhas_json.py`, `rastro/relatorio/painel_da_ia.py`, `rastro/relatorio/modelo.html`, `tests/ia/provedores/test_kiro.py`, `tests/relatorio/test_painel_da_ia.py`, `tests/dados/kiro-resposta.jsonl`, `frontend/src/relatorio/tiposDoRelatorio.ts`, `frontend/src/formatacao/formato.ts`, `frontend/src/conteudo/glossario.ts`, `frontend/src/conteudo/tour.ts`, `frontend/src/zonas/rastreado/UsoDaIA.tsx`, `frontend/src/zonas/rastreado/TotalDoConsumo.tsx`, `frontend/src/zonas/rastreado/ItemDaChamadaDaIA.tsx`, `.kiro/specs/rastro/requirements.md`, `.kiro/specs/rastro/design.md`, `.kiro/steering/structure.md`, `docs/decisoes/04-ia-por-cli.md`, `avaliacao/resultados.md`
  - Teste: `test_r11_4_*` e os `test_r14_4_*` do Kiro; o painel, verificação manual.
  - Requisito: R11.4
  - Revisão: sem revisor

- [x] **T100 Girar a cobrinha no começo da linha do terminal, como no riskmap**
  - Entrega: a linha ao vivo começa com a cobrinha em braille (`⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏`), redesenhada a cada 0,1 s, com o tempo da etapa contando no fim; a etapa concluída fica com `✓` no começo, no lugar do `· ok` no fim.
  - Aceite: `analisar` e `gravar` mostram a cobrinha num terminal interativo; fora do terminal nada muda; no console antigo do Windows (sem `WT_SESSION`) e em saída que não codifica os símbolos, o giro volta para `| / - \` e o `✓` para `ok`.
  - Arquivos: `rastro/terminal/linha_ao_vivo.py`, `rastro/terminal/andamento_no_terminal.py`, `tests/terminal/test_linha_ao_vivo.py`, `tests/terminal/test_andamento_no_terminal.py`, `.kiro/specs/rastro/requirements.md`, `.kiro/specs/rastro/design.md`
  - Teste: `test_r13_10_*`; a cobrinha no terminal, verificação manual.
  - Requisito: R13.10
  - Revisão: sem revisor

- [x] **T101 Simular o terminal nos passos do Como usar e baixar o guia**
  - Entrega: nos passos com comando, a ilustração dá lugar à prévia do terminal com "Simular", como no guia do riskmap; um terminal único toca a saída simulada daquele passo (comando digitado, etapas com a cobrinha e o tempo contando, perguntas e respostas), com "Simular de novo" e "Fechar"; o "Baixar" ganha o guia "Como usar" num HTML sem os dados da análise e aparece também quando a página abre só o guia. O texto do guia e do README passa a dizer "sinal no começo da linha" (T100).
  - Aceite: um terminal ao vivo por vez; abrir outro passo devolve a prévia ao anterior; fechar devolve o foco ao "Simular"; com `prefers-reduced-motion` a simulação abre no fim; o guia baixado abre sozinho e não traz nada da análise; sem rolagem lateral em 400px. *(verificação manual na tela)*
  - Arquivos: `frontend/src/conteudo/simulacoesDoGuia.ts`, `frontend/src/calculosDeTela/quadrosDoTerminal.ts`, `frontend/src/hooks/usarSimulacaoDoTerminal.ts`, `frontend/src/guia/TerminalDoPasso.*`, `frontend/src/guia/PreviaDoTerminal.tsx`, `frontend/src/guia/SimulacaoNoTerminal.tsx`, `frontend/src/guia/BarraDoTerminal.tsx`, `frontend/src/guia/TelaDoTerminal.tsx`, `frontend/src/guia/PassoDoGuia.tsx`, `frontend/src/guia/GuiaComoUsar.tsx`, `frontend/src/guia/IlustracaoDoGuia.*`, `frontend/src/conteudo/guia.ts`, `frontend/src/exportacao/`, `frontend/src/moldura/MenuDeBaixar.tsx`, `frontend/src/moldura/AcoesDaBarra.tsx`, `rastro/relatorio/modelo.html`, `.kiro/specs/rastro/requirements.md`, `.kiro/specs/rastro/design.md`, `.kiro/steering/frontend-react.md`, `README.md`; saem `TerminalQueDigita.tsx`, `terminaisDoGuia.ts` e `linhasDoTerminal.ts`
  - Teste: o guia, verificação manual.
  - Requisito: R23.9, R13.11
  - Revisão: sem revisor

- [x] **T102 Mostrar o andamento do pentest no terminal, como na análise**
  - Entrega: o `pentest` mostra a linha ao vivo do `analisar`, com a cobrinha, `[1/2]` lendo o HAR e escolhendo os endereços e `[2/2]` conferindo as proteções, com quantos endereços de quantos e o tempo; o comando sugerido no fim passa a ser `rastro analisar` com o caminho completo do HAR, no lugar de `python -m rastro` com só o nome do arquivo, que não funcionava fora da pasta do HAR.
  - Aceite: num terminal interativo, as duas etapas aparecem com a cobrinha e terminam com `✓`; fora do terminal, uma linha por etapa; o comando sugerido roda de qualquer pasta.
  - Arquivos: `rastro/pentest/execucao_do_pentest.py`, `rastro/comandos/comando_pentest.py`, `tests/pentest/test_execucao_do_pentest.py`, `tests/comandos/test_comando_pentest.py`, `tests/dubles.py`, `tests/test_fluxo_da_analise.py`, `.kiro/specs/rastro/requirements.md`
  - Teste: `test_r25_9_*`; a cobrinha no terminal, verificação manual.
  - Requisito: R25.9, R13.10
  - Revisão: sem revisor

- [x] **T103 Abrir o resultado do pentest numa página própria**
  - Entrega: o `pentest` grava o `pentest.html` ao lado do `pentest.json` e o abre no navegador, como o `analisar`; a página é o `modelo.html` do relatório com só o pentest nos dados, aberta direto na aba "Segurança ativa", sem a aba Painel, e com "Segurança ativa (HTML)" no "Baixar"; `--nao-abrir` grava sem abrir.
  - Aceite: o `pentest --autorizo` abre a página sozinho; o relatório com `analisar --pentest` continua igual; a página funciona sem internet, nos dois temas e em 400px sem rolagem lateral. *(verificação manual na tela)*
  - Arquivos: `rastro/comandos/comando_pentest.py`, `rastro/comandos/argumentos.py`, `rastro/cli.py`, `rastro/relatorio/pagina_do_relatorio.py`, `rastro/relatorio/modelo.html`, `frontend/src/relatorio/lerDadosDaPagina.ts` (era `lerRelatorioSemValidar.ts`), `frontend/src/main.tsx`, `frontend/src/App.tsx`, `frontend/src/moldura/BarraSuperior.tsx`, `frontend/src/moldura/AcoesDaBarra.tsx`, `frontend/src/moldura/MenuDeBaixar.tsx`, `frontend/src/exportacao/arquivosParaBaixar.ts`, `tests/comandos/test_comando_pentest.py`, `.kiro/specs/rastro/requirements.md`, `.kiro/specs/rastro/design.md`, `.kiro/steering/tech.md`, `.kiro/steering/frontend-react.md`, `docs/decisoes/13-pentest-por-comando-separado.md`, `README.md`
  - Teste: `test_r25_16_*`; a página, verificação manual.
  - Requisito: R25.16
  - Revisão: sem revisor

- [x] **T104 Mostrar o pentest nas zonas do painel, com o mapa e o que fazer**
  - Entrega: a aba "Segurança ativa" ganha o cabeçalho "Site testado" e as zonas do painel: "Conferido", com o mapa proteção × endereço e a manchete; "Agir", com "O que fazer agora" no formato do plano de ação (o que fazer em linguagem simples, exemplo, o que o Rastro viu, quem resolve e a task para copiar); e "Detalhes", com o escopo e as listas de antes.
  - Aceite: quem não é da área lê na zona "Agir" o que corrigir e a quem pedir; clicar numa proteção do mapa abre o item dela nos detalhes; o mapa mostra o endereço sob o mouse; funciona nos dois temas e em 400px sem rolagem lateral. *(verificação manual na tela)*
  - Arquivos: `frontend/src/segurancaAtiva/MapaDasProtecoes.*`, `frontend/src/segurancaAtiva/MancheteDoMapa.tsx`, `frontend/src/segurancaAtiva/mapaDasProtecoes.ts`, `frontend/src/segurancaAtiva/acoesDoPentest.ts`, `frontend/src/segurancaAtiva/CabecalhoDoPentest.tsx`, `frontend/src/segurancaAtiva/ZonaDoPentest.tsx`, `frontend/src/segurancaAtiva/PainelDaSegurancaAtiva.*`, `frontend/src/segurancaAtiva/ItemDaSegurancaAtiva.tsx`, `frontend/src/conteudo/segurancaAtiva.ts`, `frontend/src/zonas/agir/PlanoDeAcao.tsx`, `rastro/relatorio/modelo.html`, `.kiro/specs/rastro/requirements.md`, `.kiro/specs/rastro/design.md`, `.kiro/steering/frontend-react.md`, `docs/decisoes/13-pentest-por-comando-separado.md`; saem `DadosDaExecucao.tsx` e `ResumoDoPentest.tsx`
  - Teste: a aba, verificação manual.
  - Requisito: R25.12
  - Revisão: sem revisor

- [x] **T105 Tocar a conferência no mapa do pentest, como o replay da visita**
  - Entrega: o mapa proteção × endereço toca como "A visita, de novo": os endereços se preenchem um a um, com a coluna da vez em destaque, o quadrado que faltou saltando, a manchete "Conferindo o endereço N de M…", o endereço da vez embaixo e as contagens "Endereços" e "A corrigir" subindo; botão de tocar, pausar e reiniciar e a linha do tempo do replay. O relógio do replay passa a lembrar cada replay pelo nome, e os controles recebem o texto de fora.
  - Aceite: toca sozinho só na primeira vez que a aba abre; ao voltar, abre no fim; com `prefers-reduced-motion`, abre no fim e sem salto; o replay da visita continua igual. *(verificação manual na tela)*
  - Arquivos: `frontend/src/segurancaAtiva/MapaDasProtecoes.*`, `frontend/src/segurancaAtiva/mapaDasProtecoes.ts`, `frontend/src/hooks/usarRelogioDoReplay.ts`, `frontend/src/zonas/rastreado/ControlesDoReplay.tsx`, `frontend/src/zonas/rastreado/ReplayDaVisita.tsx`, `rastro/relatorio/modelo.html`, `.kiro/specs/rastro/requirements.md`, `.kiro/specs/rastro/design.md`
  - Teste: a animação, verificação manual.
  - Requisito: R25.12, R22.9
  - Revisão: sem revisor

- [x] **T106 Oferecer o pentest no gravar e no analisar, com pergunta ou opção**
  - Entrega: num terminal interativo, o `gravar` (depois da gravação) e o `analisar` (antes de começar) perguntam se a pessoa quer conferir também as proteções do site; `s` autoriza, roda o pentest e leva o resultado ao mesmo relatório, sem refazer a análise; qualquer outra resposta segue só com a análise e mostra o comando para depois. `--pentest-ativo --autorizo` faz o mesmo sem pergunta. O guia "Como usar", a simulação do terminal e o README mostram o fluxo novo. Decisão 14.
  - Aceite: `rastro gravar <url>` num terminal pergunta antes da análise e, com `s`, o relatório abre com a aba Segurança ativa; Enter segue sem acessar o site; fora do terminal nada é perguntado; `--pentest-ativo` sem `--autorizo` encerra antes de abrir o navegador.
  - Arquivos: `rastro/comandos/pentest_junto.py`, `rastro/comandos/comando_pentest.py`, `rastro/comandos/comando_analisar.py`, `rastro/comandos/comando_gravar.py`, `rastro/comandos/argumentos.py`, `rastro/cli.py`, `tests/comandos/test_pentest_junto.py`, `frontend/src/conteudo/guia.ts`, `frontend/src/conteudo/simulacoesDoGuia.ts`, `rastro/relatorio/modelo.html`, `.kiro/specs/rastro/requirements.md`, `.kiro/specs/rastro/design.md`, `.kiro/steering/structure.md`, `.kiro/steering/tech.md`, `docs/decisoes/13-pentest-por-comando-separado.md`, `docs/decisoes/14-pentest-junto-da-analise.md`, `README.md`
  - Teste: `test_r25_17_*`, `test_r25_18_*`; a pergunta no terminal, verificação manual.
  - Requisito: R25.17, R25.18
  - Revisão: sem revisor

- [x] **T107 Distinguir a Segurança ativa do Painel pela cor**
  - Entrega: o token `--cor-ativa` (grafite, com a versão suave e a de contraste, nos dois temas) vira o destaque dentro da aba "Segurança ativa": rótulos das zonas, cabeçalho, controles e focos; a aba na barra e o ícone do cabeçalho ficam cheios de grafite.
  - Aceite: trocar entre Painel e Segurança ativa mostra a mudança de cor de destaque nos dois temas; vermelho e verde do mapa e das prioridades não mudam; nenhuma cor literal em componente. *(verificação manual na tela)*
  - Arquivos: `frontend/src/estilos/tokens.css`, `frontend/src/moldura/BarraSuperior.css`, `frontend/src/segurancaAtiva/PainelDaSegurancaAtiva.css`, `rastro/relatorio/modelo.html`, `.kiro/specs/rastro/requirements.md`, `.kiro/steering/frontend-react.md`
  - Teste: a aba, verificação manual.
  - Requisito: R25.12
  - Revisão: sem revisor

- [x] **T108 Dar a cada aba a sua cor, como as seções do riskmap**
  - Entrega: o grafite da T107 mudou pouco; a Segurança ativa passa ao anil do riskmap (`--cor-ativa`, nos dois temas) e a barra ganha o modelo do riskmap: cada aba com a sua cor num quadradinho atrás do ícone, cheio na aba aberta, e uma linha de 2px na cor da aba aberta sob a barra, que cresce ao trocar de aba; o conteúdo entra deslizando 8px.
  - Aceite: trocar entre Painel, Segurança ativa e Como usar muda a cor do quadradinho, da linha e, na Segurança ativa, do cabeçalho e das zonas, nos dois temas; com `prefers-reduced-motion`, nada se move; em 420px os quadradinhos somem e a linha fica. *(verificação manual na tela)*
  - Arquivos: `frontend/src/estilos/tokens.css`, `frontend/src/moldura/BarraSuperior.tsx`, `frontend/src/moldura/BarraSuperior.css`, `frontend/src/moldura/BotaoDaAba.tsx`, `frontend/src/App.tsx`, `frontend/src/App.css`, `rastro/relatorio/modelo.html`, `.kiro/specs/rastro/requirements.md`, `.kiro/steering/frontend-react.md`
  - Teste: as abas, verificação manual.
  - Requisito: R25.12
  - Revisão: sem revisor

- [x] **T109 Mostrar no Como usar o comando que já confere a segurança ativa**
  - Entrega: nos passos que rodam o Rastro (DevTools, o Rastro grava, o robô), o "Como usar" troca as duas linhas iguais de Linux e Windows por "Análise" e "Análise + segurança ativa" (`--pentest-ativo --autorizo`), com o aviso de usar só com autorização; o passo da segurança ativa explica a pergunta e deixa o `rastro pentest` para conferir depois; o README ganha o mesmo comando em cada modo. O rótulo passa para cima do comando, e cada palavra do comando fica inteira, para a linha só quebrar nos espaços.
  - Aceite: os três modos mostram o comando com a segurança ativa, e "Copiar" copia o comando inteiro; em 400px e no desktop nenhuma opção é partida e não há rolagem lateral. *(verificação manual na tela)*
  - Arquivos: `frontend/src/conteudo/guia.ts`, `frontend/src/guia/ComandosDoPasso.tsx`, `frontend/src/guia/PassoDoGuia.css`, `rastro/relatorio/modelo.html`, `README.md`, `.kiro/specs/rastro/requirements.md`
  - Teste: o guia, verificação manual.
  - Requisito: R23.5, R25.18
  - Revisão: sem revisor

- [x] **T110 Publicar no GitHub Pages a página inicial, a apresentação, a arquitetura, a cobertura e relatórios de exemplo**
  - Entrega: a raiz do Pages (`main` → `/docs`) dava 404 por não ter `index.html`. `docs/index.html` passa a ser a página inicial, nas cores da arquitetura e nos dois temas, com links para a apresentação do projeto, a arquitetura, a cobertura dos testes e três relatórios de exemplo em `docs/exemplos/`, gerados com `--sem-ia` a partir dos HARs de `avaliacao/` (WebGoat, Drupal e Juice Shop).
  - Aceite: https://senai-ia.github.io/iapd-26t1-e01-rastro/ abre a página inicial, e cada cartão abre a sua página; em 390px não há rolagem lateral. *(verificação manual no navegador)*
  - Arquivos: `docs/index.html`, `docs/exemplos/webgoat.html`, `docs/exemplos/drupal.html`, `docs/exemplos/juiceshop.html`
  - Teste: a página, verificação manual.
  - Requisito: entregável do curso
  - Revisão: sem revisor

- [x] **T111 Publicar no GitHub Pages os slides da apresentação final**
  - Entrega: o deck da apresentação final (HTML único, sem nada carregado de fora) entra em `docs/apresentacao/deck.html`; na página inicial, o cartão "Apresentação" passa a abrir o deck, e o acompanhamento do projeto ganha o cartão "Acompanhamento".
  - Aceite: o cartão "Apresentação" abre o deck no Pages, e as setas do teclado avançam os slides. *(verificação manual no navegador)*
  - Arquivos: `docs/apresentacao/deck.html`, `docs/index.html`
  - Teste: a página, verificação manual.
  - Requisito: entregável do curso
  - Revisão: sem revisor

- [x] **T112 Trocar os slides pela versão final da apresentação**
  - Entrega: a versão final dos slides (HTML único, sem nada carregado de fora) substitui o conteúdo de `docs/apresentacao/status-rastro.html`, e `docs/apresentacao/deck.html` sai; na página inicial fica um só cartão, "Apresentação", que abre `status-rastro.html`.
  - Aceite: o cartão "Apresentação" abre os slides novos no Pages, e as setas do teclado avançam os slides. *(verificação manual no navegador)*
  - Arquivos: `docs/apresentacao/status-rastro.html`, `docs/index.html`
  - Teste: a página, verificação manual.
  - Requisito: entregável do curso
  - Revisão: sem revisor

- [x] **T113 Publicar o link do vídeo da apresentação no README e no Pages**
  - Entrega: o vídeo da apresentação no YouTube (https://www.youtube.com/watch?v=VC6OCWtWOAk) aparece no README, logo abaixo da imagem do relatório, e no topo da página inicial do Pages, nos dois casos pela miniatura (a capa do deck), que abre o vídeo.
  - Aceite: a miniatura no README e no Pages abre o vídeo no YouTube; em 390px não há rolagem lateral. *(verificação manual no navegador)*
  - Arquivos: `README.md`, `docs/index.html`, `docs/prints/video-miniatura.png`
  - Teste: a página, verificação manual.
  - Requisito: entregável do curso
  - Revisão: sem revisor

- [x] **T114 Publicar no Pages o jogo Siga o Rastro, um quiz para aprender o projeto**
  - Entrega: `docs/jogo/siga-o-rastro.html`, um HTML único sem nada carregado de fora (fontes IBM Plex embutidas), com 60 perguntas de quatro alternativas sobre o produto, a arquitetura, a nota de risco, a IA e as travas, o código, a segurança e os resultados. Cada resposta traz a explicação, a resposta em uma frase e o arquivo do repositório onde ler mais. Cada rodada abre numa tela de início com as regras, e o tempo só corre depois do botão Começar. Cada pergunta tem 60 segundos no cronômetro, e o tempo esgotado conta como erro. Acerto vale 100 pontos mais 2 por segundo que sobrou (até 220 por pergunta), e o recorde do Desafio fica salvo. Dois modos: Desafio (15 perguntas sorteadas entre as 60, sem voltar; é o que abre) e Revisar erradas; o progresso fica no navegador de quem joga. Na página inicial do Pages, o jogo abre por um ícone discreto de controle de videogame, em contorno, à direita do título.
  - Aceite: o ícone de controle ao lado do título da página inicial abre o jogo no Pages; o jogo abre parado na tela de início e só depois de Começar o cronômetro corre de 60 a 0 em cada pergunta e, ao zerar, marca a pergunta como errada; o placar soma os pontos de cada acerto; em 390px não há rolagem lateral. *(verificação manual no navegador)*
  - Arquivos: `docs/jogo/siga-o-rastro.html`, `docs/index.html`
  - Teste: a página, verificação manual.
  - Requisito: entregável do curso
  - Revisão: sem revisor

## Extensão: guardrails fora do modelo (aula 23, até 10/12)

- [x] **T115 Mapear o risco dos agentes e registrar a decisão das cercas**
  - Entrega: `docs/decisoes/15-guardrails-fora-do-modelo.md` (contexto, decisão em três cercas, limites e alternativas) e o início de `docs/ficha-de-cercas.md`, que resume o enquadramento na Regra de Dois já feito em `docs/mapa-de-riscos.md` e deixa as seções de cada cerca para as T120 a T122.
  - Aceite: cada agente (IA do `analisar`, `pentest`, agente de desenvolvimento) tem A, B e C marcados e a decisão diz o que foi cortado; o texto afirma só o que o código faz (conferido em `ia/sanitizacao.py`, `ia/provedores/` e `pentest/privacidade.py`) e registra que regex se contorna e que rede fechada e container ficam fora do escopo.
  - Arquivos: `docs/decisoes/15-guardrails-fora-do-modelo.md`, `docs/ficha-de-cercas.md`
  - Teste: nenhum (documentação).
  - Requisito: entregável do curso; apoia R21 e R25
  - Revisão: a definir
- [x] **T116 Confirmar o protocolo do gancho de pré-ferramenta no Kiro**
  - Entrega: dois hooks `PreToolUse` temporários (um grava o JSON recebido no stdin, outro sai com código 2 quando o comando traz um marcador) e o formato real registrado na seção "Formato do gancho no Kiro" da decisão 15: campos do JSON, nome da ferramenta, e o que o Kiro faz com saída 2 e com outras saídas. Os hooks temporários são removidos ao fim.
  - Aceite: foram observados, numa sessão nova, o JSON de um `execute_bash` e de um `fs_write`; um comando com o marcador foi barrado e o motivo escrito no stderr chegou ao agente; um comando sem o marcador rodou normalmente. A decisão lista os campos observados e nenhum hook temporário fica em `.kiro/hooks/`.
  - Arquivos: `.kiro/hooks/` (temporários, removidos), `docs/decisoes/15-guardrails-fora-do-modelo.md`
  - Teste: verificação manual, com as saídas anotadas na decisão.
  - Requisito: entregável do curso
  - Revisão: a definir
- [x] **T117 Criar o núcleo da cerca com as regras de segredo, comando destrutivo e saída de rede**
  - Entrega: `guardas/cerca.py`, o gancho de pré-ferramenta. A decisão (`decidir(evento)`, que devolve passar ou barrar com o motivo) é função pura; ler a entrada padrão, escrever o motivo no stderr e escolher o código de saída ficam na borda (`principal`). Regras: `.env` e `.env.*` barram, e `.env.example`, `.env.sample` e `.env.template` passam; `rm` com recursão e força, `git push --force` (também `-f` e `--force-with-lease`) e `git reset --hard` barram; `curl` e `wget` no início de uma chamada barram. O comando é lido de `tool_input.command` (`execute_bash`) e o caminho de `tool_input.path` ou `tool_input.targetFile` (ferramentas de arquivo); o conteúdo escrito num arquivo não é conferido. Evento que não é JSON de objeto é barrado. Só biblioteca padrão.
  - Aceite: `python -m pytest tests/guardas -q` passa, cada regra tem casos que barram e casos que passam (`cat .env.example`, `source .venv/bin/activate`, `rm -r pasta`, `git push`, `grep curl README.md`, `pip install -r requirements-dev.txt`, `npm install`), e a cerca rodada como programa sai com código 2 e o motivo no stderr, ou com código 0 sem mensagem. `ruff` e `mypy` sem erros.
  - Arquivos: `guardas/__init__.py`, `guardas/cerca.py`, `tests/guardas/__init__.py`, `tests/guardas/test_cerca.py`
  - Teste: `tests/guardas/test_cerca.py`
  - Requisito: entregável do curso
  - Revisão: a definir
