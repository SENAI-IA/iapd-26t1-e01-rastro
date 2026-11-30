# Requisitos: Rastro

**O quê e por quê.** Este arquivo diz o que o Rastro faz, sem dizer como. Ele parte do PRD (`docs/prd.pdf`, RF01 a RF18).

## Como ler

Cada requisito tem uma história e critérios de aceite em **EARS** (Easy Approach to Requirements Syntax), escritos em português:

| Padrão | Quando usar | Forma |
|---|---|---|
| Sempre | regra que vale o tempo todo | O Rastro DEVE … |
| Evento | resposta a uma ação ou entrada | QUANDO <gatilho>, o Rastro DEVE … |
| Indesejado | erro ou caso ruim | SE <condição>, ENTÃO o Rastro DEVE … |
| Estado | enquanto algo vale | ENQUANTO <estado>, o Rastro DEVE … |
| Opcional | só quando uma opção é usada | ONDE <opção>, o Rastro DEVE … |

**Cada critério tem um ID (`R05.2`) e vira um teste.** O teste leva o ID no nome, por exemplo `test_r05_2_prioridade_alta_a_partir_de_7_5`. Os critérios que só dá para conferir olhando a tela estão marcados como *(verificação manual)*.

## Termos

| Termo | Significado aqui |
|---|---|
| HAR | Arquivo JSON com a navegação gravada no DevTools do navegador. |
| Requisição | Uma entrada do HAR: pedido e resposta. |
| Biblioteca | Pacote front-end identificado, com nome npm e versão. |
| Bundle | Arquivo JavaScript que junta várias bibliotecas e esconde nome e versão. |
| Aviso | Falha publicada numa fonte de vulnerabilidades (GitHub Advisory ou OSV), identificada pelo GHSA ou, sem ele, pelo ID do OSV, com CVE quando houver. |
| Achado | Um aviso que atinge uma biblioteca encontrada no HAR. |
| Checagem | Regra sobre cabeçalhos ou cookies do site. |
| Nota de risco | Número de 0 a 10 calculado pela fórmula fixa. |
| Provedor de IA | A CLI usada para falar com a IA: Kiro, Claude ou Codex. |

---

## R01 Ler o HAR (RF01)

**Como** auditor, **quero** passar o HAR exportado do navegador **para** analisar o site sem mexer nele.

1. QUANDO o auditor executar `python -m rastro analisar <arquivo.har>`, o Rastro DEVE ler o arquivo em UTF-8 e extrair as requisições, com URL, método, status, cabeçalhos, cookies e conteúdo da resposta.
2. SE o arquivo não existir, ENTÃO o Rastro DEVE encerrar com código 1 e uma mensagem com o caminho informado.
3. SE o conteúdo não for JSON ou não tiver `log.entries`, ENTÃO o Rastro DEVE encerrar com código 1, a mensagem "o arquivo não é um HAR válido" e nenhum relatório.
4. QUANDO o conteúdo de uma resposta vier em base64, o Rastro DEVE decodificá-lo antes de analisar.
5. O Rastro DEVE abrir o HAR só para leitura e nunca alterá-lo.
6. SE nenhuma resposta do HAR trouxer conteúdo JavaScript, ENTÃO o Rastro DEVE seguir com as checagens e avisar no relatório que nenhuma biblioteca pôde ser analisada e por quê.
7. O Rastro DEVE considerar como **site analisado** o host da página da primeira requisição, quando o HAR traz a URL dela em `log.pages` (título com URL, como o Chrome grava). Sem essa URL, vale o host da primeira resposta HTML que não seja redirecionamento. A página vem antes porque o HAR gravado depois do carregamento não tem o documento principal, e a primeira resposta HTML pode ser um pixel de terceiro.

## R02 Identificar bibliotecas por assinatura (RF02)

**Como** auditor, **quero** que o Rastro reconheça as bibliotecas pelo nome do arquivo ou pelo comentário de versão **para** não depender de IA no caso simples.

1. QUANDO a URL de um script trouxer nome e versão de uma biblioteca conhecida (ex.: `jquery-3.4.1.min.js`, `/lodash@4.17.15/`), o Rastro DEVE registrar a biblioteca com método "assinatura" e a URL como evidência.
2. QUANDO o conteúdo de um script trouxer um comentário de versão conhecido (ex.: `/*! jQuery v3.4.1`), o Rastro DEVE registrar a biblioteca com método "assinatura" e o trecho do comentário como evidência.
3. QUANDO a mesma biblioteca e versão aparecerem em mais de uma requisição, o Rastro DEVE registrá-la uma vez só, guardando todas as requisições como evidência.
4. O Rastro DEVE reconhecer por assinatura, no mínimo, jQuery, jQuery UI, Bootstrap, Lodash, Moment.js, AngularJS, Underscore, RequireJS e CKEditor 4. Underscore, RequireJS e CKEditor vieram dos alvos da avaliação (T04).
5. O Rastro DEVE registrar cada biblioteca com nome do pacote npm, versão, método de identificação e evidência.

## R03 Identificar bibliotecas em bundles com IA (RF03)

**Como** auditor, **quero** que a IA reconheça bibliotecas escondidas em bundles **para** não perder falhas que a assinatura não vê.

1. QUANDO um script não for reconhecido por assinatura e tiver tamanho de bundle, o Rastro DEVE enviar à IA trechos selecionados do código e pedir nome, versão e o trecho que prova a resposta. Tamanho de bundle é acima de 30 KB; os trechos são os comentários de licença e as janelas em volta de versões entre aspas (spike T03).
2. O Rastro DEVE registrar cada biblioteca reconhecida pela IA com método "ia" e o trecho usado como evidência.
3. O Rastro DEVE passar cada biblioteca devolvida pela IA pelas travas de R21 antes de usá-la. Quem confirma é a trava, nunca a IA.
4. SE a biblioteca não passar em todas as travas, ENTÃO o Rastro DEVE mostrá-la na lista "a confirmar", com a trava que falhou e como confirmar à mão, fora da nota, do resumo e do plano de ação.
5. SE a resposta da IA vier fora do formato esperado ou a chamada falhar, ENTÃO o Rastro DEVE seguir a análise sem essas bibliotecas e registrar a falha no painel da IA.

## R04 Consultar o GitHub Advisory (RF04)

**Como** auditor, **quero** saber quais falhas conhecidas atingem cada biblioteca **para** não pesquisar uma por uma.

1. QUANDO houver biblioteca identificada, o Rastro DEVE consultar o GitHub Advisory pelo ecossistema npm e por `pacote@versão`.
2. O Rastro DEVE registrar, para cada aviso: ID GHSA, CVE (quando houver), resumo, CVSS, percentil EPSS, faixa de versões afetadas, primeira versão corrigida e link do aviso.
3. SE a consulta de uma biblioteca falhar (sem rede, limite de requisições, erro do servidor), ENTÃO o Rastro DEVE seguir com as demais e marcar essa biblioteca como "não consultada", com o motivo.
4. ONDE a variável `GITHUB_TOKEN` estiver definida, o Rastro DEVE usá-la na consulta. Sem token, o limite de 60 consultas por hora basta para uma análise (spike T01).
5. O Rastro DEVE consultar só fontes oficiais de vulnerabilidades: o GitHub Advisory, o OSV e o NVD (R04A). O registro do npm (R21) serve só para conferir pacotes, não para buscar falhas.
6. SE o aviso estiver retirado pela fonte (`withdrawn_at` preenchido), ENTÃO o Rastro DEVE descartá-lo.

### R04A Consultar também o OSV e o NVD

O GitHub Advisory é a fonte principal. OSV e NVD foram planejados como extensão, só se as fases 1 e 2 fechassem no prazo, e entraram no Rastro (T49 a T51). Cada fonte é um conector a mais, atrás da mesma interface.

1. QUANDO houver biblioteca identificada, o Rastro DEVE consultar também o OSV por pacote npm e versão.
2. QUANDO um aviso tiver CVE e vier sem CVSS, o Rastro DEVE buscar o CVSS desse CVE no NVD.
3. O Rastro DEVE juntar avisos iguais de fontes diferentes pelo ID e pelos apelidos (GHSA, CVE, ID do OSV) e mostrar um aviso só, com todas as fontes que o citam.
4. QUANDO as fontes discordarem, o Rastro DEVE seguir uma ordem fixa: GitHub Advisory, depois OSV, depois NVD, para resumo, faixa e versão corrigida; para o CVSS, GitHub e depois NVD. O EPSS vem só do GitHub.
5. O Rastro DEVE mostrar, na origem de cada aviso, de qual fonte veio cada campo.
6. SE o OSV ou o NVD falharem, ENTÃO o Rastro DEVE seguir só com o GitHub e registrar no relatório qual fonte não respondeu.
7. ONDE a variável `NVD_API_KEY` estiver definida, o Rastro DEVE usá-la na consulta ao NVD.

## R05 Calcular a nota de risco e a prioridade (RF05)

**Como** auditor, **quero** uma nota única e explicável por achado **para** saber o que corrigir primeiro.

1. O Rastro DEVE calcular a nota como `10 × (0,5 × CVSS/10 + 0,5 × percentil EPSS)`, arredondada a uma casa decimal.
2. O Rastro DEVE classificar a prioridade como alta (nota ≥ 7,5), média (nota ≥ 6,5) ou baixa (abaixo de 6,5).
3. SE o aviso não tiver EPSS, ENTÃO o Rastro DEVE usar a nota igual ao CVSS e mostrar o selo "sem EPSS". No spike T01, 8,8% dos avisos vieram sem EPSS, todos sem CVE.
4. SE o aviso não tiver CVSS, ENTÃO o Rastro DEVE mostrá-lo com "sem nota" e prioridade "a avaliar", sem escondê-lo.
5. O Rastro DEVE usar como nota da biblioteca a maior nota entre os seus achados.
6. O Rastro DEVE ordenar os achados por nota decrescente e, no empate, por CVSS decrescente.
7. A nota e a prioridade DEVEM vir só da fórmula. A IA não altera nota, prioridade nem ordem.

## R06 Checar cabeçalhos e cookies (RF06)

**Como** auditor, **quero** saber se o site deixa de usar proteções básicas do navegador **para** corrigir o que é barato de corrigir.

1. QUANDO uma resposta HTML do site analisado não tiver `Content-Security-Policy`, o Rastro DEVE registrar a checagem "CSP ausente".
2. QUANDO o site analisado usar HTTPS e não enviar `Strict-Transport-Security`, o Rastro DEVE registrar "HSTS ausente".
3. QUANDO uma resposta HTML do site analisado não tiver `X-Content-Type-Options: nosniff`, o Rastro DEVE registrar "nosniff ausente".
4. QUANDO uma resposta HTML do site analisado não tiver `X-Frame-Options` nem `frame-ancestors` na CSP, o Rastro DEVE registrar "proteção contra frame ausente".
5. QUANDO os cabeçalhos `Server` ou `X-Powered-By` trouxerem número de versão, o Rastro DEVE registrar "servidor expõe versão".
6. QUANDO um cookie do site analisado não tiver `HttpOnly`, `Secure` (em HTTPS) ou `SameSite`, o Rastro DEVE registrar uma checagem para cada atributo ausente, com o nome do cookie e nunca o valor.
7. SE o HAR não trouxer cookies (ex.: exportado no modo sanitized), ENTÃO o Rastro DEVE marcar as checagens de cookie como "não verificadas", e não como aprovadas, e dizer no relatório que exportar o HAR completo inclui essas três checagens.
8. O Rastro DEVE registrar em cada checagem a severidade fixa da regra, quem resolve e a requisição usada como evidência.

## R07 Explicar cada achado com IA (RF07)

**Como** auditor que não é especialista, **quero** entender cada achado em linguagem simples **para** decidir e explicar ao time.

1. QUANDO uma biblioteca tiver achados, o Rastro DEVE pedir à IA uma explicação em linguagem simples (o que é, o impacto descrito no aviso, como corrigir), sem afirmar nada sobre o site que não esteja na entrada e um teste de verificação.
2. O Rastro DEVE enviar à IA só pacote, versão, avisos (ID, resumo, versões afetadas e corrigidas) e a URL do script sem query string.
3. SE a IA falhar, responder fora do formato ou não passar nas travas de R21.7, ENTÃO o Rastro DEVE mostrar o resumo do próprio aviso e o selo "sem explicação da IA".
4. O Rastro DEVE marcar todo texto gerado pela IA como "gerado por IA" no relatório, e o teste de verificação como "sugerido pela IA: confira antes de usar".

## R08 Montar o plano de ação (RF08)

**Como** auditor, **quero** uma lista do que fazer, em ordem **para** agir sem ter que interpretar tabela.

1. O Rastro DEVE criar uma ação por biblioteca com achados: atualizar `<pacote>` da versão atual para a menor versão que corrige todos os avisos dela.
2. O Rastro DEVE criar uma ação por checagem com falha.
3. Cada ação DEVE trazer o que fazer, o porquê (avisos ou regra e nota), o impacto e quem resolve.
4. SE algum aviso da biblioteca não tiver versão corrigida, ENTÃO a ação DEVE dizer "sem correção publicada: avaliar troca ou mitigação".
5. O Rastro DEVE ordenar as ações por prioridade e, dentro dela, por nota decrescente.

## R09 Gerar o texto da task (RF09)

**Como** auditor, **quero** a task pronta para colar no board **para** não reescrever o achado.

1. O Rastro DEVE gerar, para cada ação, um texto em Markdown com título, contexto, o que fazer, critério de aceite e checklist de evidências (versão antes e depois, teste de verificação, novo HAR sem o achado).
2. QUANDO o auditor clicar em "Abrir task" no relatório, o relatório DEVE mostrar o texto com um botão de copiar. *(verificação manual)*

## R10 Mostrar a origem de cada dado (RF10)

**Como** auditor, **quero** ver de onde veio cada número **para** confiar no relatório e defendê-lo.

1. O Rastro DEVE registrar a origem de cada biblioteca (índice e URL da requisição no HAR, método, evidência), de cada aviso (ID e link) e de cada nota (conta com os valores usados).
2. QUANDO o auditor clicar num dado do relatório, o relatório DEVE abrir um painel lateral com a origem: HAR → identificação → aviso → cálculo. *(verificação manual)*

## R11 Mostrar o que a IA fez (RF11)

**Como** auditor, **quero** ver o que a IA recebeu e devolveu **para** saber quanto ela ajudou e quanto custou.

1. O Rastro DEVE registrar cada chamada à IA com etapa, provedor, entrada enviada, resposta, duração e tokens.
2. SE o provedor não informar tokens, ENTÃO o Rastro DEVE registrar "não informado", nunca uma estimativa.
3. O Rastro DEVE calcular, para o painel "Onde a IA entrou", quantas bibliotecas e achados vieram só por assinatura e quantos vieram com a IA.
4. QUANDO o provedor informar créditos em vez de tokens (Kiro), o Rastro DEVE registrar os créditos de cada chamada e o total, também sem estimar. O relatório DEVE mostrar o consumo que o provedor informou (tokens ou créditos), por chamada e no total, e "não informado" quando o provedor não informou nenhum dos dois. *(verificação manual na tela)*

## R12 Explicar termos técnicos (RF12)

**Como** auditor que não é especialista, **quero** ver o significado dos termos técnicos na própria tela **para** não sair do relatório para pesquisar.

1. O relatório DEVE sublinhar os termos do glossário e mostrar a definição ao passar o mouse, focar pelo teclado ou tocar. *(verificação manual)*
2. Os termos e definições DEVEM ficar num único arquivo de dados do frontend.

## R13 Gerar o relatório em JSON e HTML (RF13)

**Como** auditor, **quero** um relatório que abre com duplo clique **para** mostrar ao time sem instalar nada.

1. QUANDO a análise terminar, o Rastro DEVE gravar `relatorio.json` e `relatorio.html` numa pasta nova, organizada por aplicação e por data e hora: `<pasta padrão>/<site analisado>/<AAAA-MM-DD_HH-MM-SS>/`.
2. A pasta padrão DEVE ser `Rastro/relatorios` dentro da pasta do usuário, a mesma regra no Windows (`C:\Users\<nome>\Rastro\relatorios`) e no Linux (`~/Rastro/relatorios`). ONDE a opção `--saida <pasta>` for usada, o Rastro DEVE usar essa pasta no lugar da padrão, com a mesma organização dentro dela.
3. SE o HAR não tiver site analisado (R01.7), ENTÃO o Rastro DEVE usar o nome do arquivo HAR no lugar do site. Caracteres que não valem em nome de pasta no Windows (como `:` da porta) viram `_`.
4. SE a pasta da análise já existir, ENTÃO o Rastro DEVE encerrar com código 1 sem gravar nada e dizer qual pasta já existe. O Rastro nunca sobrescreve um relatório.
5. O relatório HTML DEVE abrir offline, com duplo clique, sem fazer nenhuma requisição externa.
6. O relatório HTML DEVE ter tema claro e escuro e ser legível em tela de 400px. *(verificação manual)*
7. O JSON DEVE trazer o campo `versao_formato`, e o HTML DEVE exibir exatamente os dados do JSON, sem recalcular nada.
8. QUANDO a análise terminar, o Rastro DEVE mostrar no terminal o caminho da pasta e do `relatorio.html` e um resumo de uma linha.
9. QUANDO a análise terminar, o Rastro DEVE abrir o `relatorio.html` no navegador, sem que o navegador escreva no terminal. ONDE a opção `--nao-abrir` for usada, o Rastro NÃO DEVE abrir o navegador. SE não conseguir abrir o navegador, ENTÃO o Rastro DEVE dizer isso, e o caminho do `relatorio.html` continua no terminal, com código 0.
10. ENQUANTO a análise roda, o terminal DEVE mostrar a etapa atual, o número dela e o total (`[3/7]`) e, nas etapas que andam item por item (npm, fontes de falhas, IA), quantos itens de quantos já terminaram. Num terminal interativo, a linha da etapa DEVE começar com um sinal que gira (a "cobrinha" `⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏`) e mostrar o tempo da etapa contando, e cada etapa concluída fica com `✓` no começo. No console antigo do Windows, que não desenha esses símbolos, o sinal DEVE ser `| / - \` e a etapa concluída fica com `ok`. Fora de um terminal interativo (saída redirecionada para arquivo), o Rastro DEVE escrever só o nome de cada etapa, uma por linha, sem códigos de controle.

11. O relatório HTML DEVE ter o botão "Baixar" com as opções: as falhas das bibliotecas em CSV (uma linha por falha, com pacote, versão, GHSA, CVE, resumo, CVSS, EPSS, nota, prioridade, versões afetadas, versão corrigida e link, separado por `;`, com vírgula decimal e UTF-8 com BOM para abrir certo no Excel, e texto que começa com `=`, `+`, `-` ou `@` protegido para não virar fórmula) e o relatório completo num HTML só, com todas as abas, para mandar a outra pessoa. Os dois saem do JSON embutido, sem servidor e sem internet. Na barra, também na tela "Como usar" e quando a página abre só o guia, o "Baixar" DEVE oferecer o guia "Como usar" num HTML só, sem os dados da análise, para mandar a quem vai começar a usar o Rastro. *(verificação manual)*
## R14 Escolher a IA (RF14)

**Como** auditor, **quero** escolher qual IA usar **para** aproveitar a que já tenho instalada.

1. O Rastro DEVE escolher o provedor por `--ia`; sem a opção, por `RASTRO_IA`; sem os dois, usar o Kiro.
2. SE o provedor informado não for `kiro`, `claude` ou `codex`, ENTÃO o Rastro DEVE encerrar com código 1 listando as opções válidas.
3. SE a CLI do provedor não for encontrada no sistema, ENTÃO o Rastro DEVE encerrar com código 1 antes de ler o HAR, dizendo qual CLI faltou, que `--sem-ia` roda a análise sem IA e o que se perde com isso (ver 5).
4. O Rastro DEVE enviar o prompt pela entrada padrão da CLI, nunca como argumento.
5. ONDE a opção `--sem-ia` for usada, o Rastro NÃO DEVE chamar a IA e DEVE deixar claro, no terminal e no relatório, que a análise está incompleta:
   - bibliotecas escondidas em bundles **não foram procuradas** e podem existir falhas que não aparecem;
   - os achados trazem o resumo do próprio aviso, sem explicação em linguagem simples nem teste de verificação;
   - a nota, a prioridade, as checagens e o plano de ação são os mesmos de uma análise com IA.
6. ONDE a opção `--sem-ia` for usada, o relatório DEVE mostrar esse aviso no topo, sempre visível, e o indicador "encontradas só pela IA" DEVE aparecer como "não procurado", e não como zero.
7. O texto de ajuda (`--help`) DEVE descrever `--sem-ia` com o que se perde, na mesma linha da opção.
8. O relatório DEVE informar qual provedor foi usado.

## R15 Ler uma zona por vez (modo foco) (RF15)

**Como** auditor, dev ou PO, **quero** focar numa zona do relatório **para** ler com clareza, usando a tela toda, sem o resto em volta.

1. O relatório DEVE abrir no layout completo. O modo foco é opcional e nunca é o padrão.
2. O relatório DEVE ter um botão "Focar" em cada zona: Rastreado, Agir e Detalhes.
3. QUANDO o auditor acionar "Focar", a zona DEVE ocupar a largura útil da tela e as outras zonas DEVEM sair de vista. Uma barra fina no topo mostra a zona atual, permite trocar de zona e tem "Sair do foco". *(verificação manual)*
4. QUANDO o auditor apertar Esc ou "Sair do foco", o relatório DEVE voltar ao layout completo, na posição da zona que estava em foco. *(verificação manual)*
5. ENQUANTO uma zona estiver em foco, o painel de origem, o glossário, a task e o aviso de análise sem IA DEVEM continuar funcionando. *(verificação manual)*
6. O modo foco DEVE funcionar por teclado e em tela de 400px. *(verificação manual)*
7. O modo foco DEVE mudar só a apresentação: dados, ordem e textos são os mesmos do layout completo.

---

## Requisitos não funcionais

## R16 Passivo e privado

1. O Rastro NÃO DEVE fazer nenhuma requisição ao site analisado. A exceção é o `gravar` (R24): quem acessa o site é o navegador aberto para o auditor, como se ele mesmo navegasse.
2. O Rastro DEVE acessar a rede só para consultar as fontes de R04 e R04A e, em modo leitura, o registro do npm (R21); a IA é acessada pela CLI do provedor.
3. O Rastro NÃO DEVE enviar à IA cookies, cabeçalhos, corpos de requisição, query strings nem trechos que pareçam token (JWT, `Bearer`, chaves longas).
4. O relatório NÃO DEVE conter valores de cookies, de cabeçalhos de autenticação nem tokens do HAR, mesmo quando o HAR for completo. Dos cookies, só o nome e os atributos.
5. O Rastro DEVE aceitar HAR sanitized e HAR completo. O sanitized é o recomendado; o completo só acrescenta as checagens de cookie (C06 a C08).

## R17 Seguro para a máquina

1. Na análise, o Rastro DEVE gravar só os dois arquivos do relatório, sempre como arquivos novos. No `gravar` (R24), grava também o `visita.har`, numa pasta nova.
2. O Rastro NÃO DEVE instalar nada global, pedir `sudo` nem, por conta própria, instalar ou apagar arquivos.
3. QUANDO a pessoa pedir `rastro instalar`, o Rastro DEVE criar só o atalho do comando `rastro` na pasta do usuário, marcado como dele, e pôr essa pasta no PATH do usuário com um bloco marcado. QUANDO a pessoa pedir `rastro desinstalar`, o Rastro DEVE remover só o atalho e o bloco que têm a marca. SE já existir um comando `rastro` sem a marca, ENTÃO o Rastro NÃO DEVE sobrescrevê-lo nem apagá-lo, e para com mensagem clara.
4. No Linux, o Rastro DEVE poder ser instalado com um comando só (`curl -fsSL .../install.sh | bash`), sem Git e sem `sudo`: o `install.sh` confere o Python 3.10+, baixa a `main` do GitHub para `~/.local/share/rastro`, marca a pasta como dele e roda o `rastro instalar`. Rodar de novo atualiza. SE a pasta já existir sem a marca, ENTÃO o instalador NÃO DEVE mexer nela e para com mensagem clara. O `rastro desinstalar` DEVE mostrar, sem apagar, os comandos para apagar a pasta do instalador e a pasta `~/Rastro` com as gravações e os relatórios (R17.2).

## R18 Windows e Linux

1. O Rastro DEVE funcionar em Windows e Linux com os mesmos comandos, exceto a ativação do venv. Vale para `python -m rastro` na raiz do projeto e para o comando `rastro`, criado pela pessoa com `rastro instalar`, de qualquer pasta.
2. A verificação (`ruff`, `mypy` e `pytest`) DEVE passar no Windows e no Linux, rodada na máquina local. Não há CI: antes de cada entrega, o resultado nos dois sistemas fica registrado em `docs/cobertura/`.

## R19 Qualidade

1. A cobertura das regras de negócio DEVE ser de pelo menos 60% (meta 80%), medida com `pytest-cov`, com relatório em `docs/cobertura/`.
2. Os testes NÃO DEVEM acessar a rede nem chamar a IA de verdade.
3. O código DEVE passar no `ruff` e no `mypy` sem erros.
4. Cada pasta, arquivo e função DEVE ter uma responsabilidade só, dita pelo próprio nome, sem abreviação. Siglas de domínio (HAR, IA, CVE, CVSS, NVD, OSV, npm, HTML, JSON, CLI, URL) são aceitas. Uma camada não DEVE importar de outra que vem depois dela no fluxo.

## R20 Entrega

1. O repositório DEVE ter um README que outra pessoa consegue seguir para instalar e rodar o Rastro na própria máquina, com comandos para Windows e Linux.
2. Para usar, o Rastro DEVE precisar só de Python. O HTML do relatório já vai pronto no repositório; Node só é preciso para quem desenvolve o frontend. O `gravar` (R24) é opcional e precisa também do Playwright para Python e do Chrome ou do Edge.
3. Para a IA, o Rastro DEVE usar a CLI (Kiro, Claude ou Codex) já instalada e autenticada no sistema de quem usa. O Rastro não instala nem autentica CLI.
4. Sem Docker: o Rastro roda com o Python da máquina, e o demo fica gravado em vídeo.
5. Código, spec, steering, README e relatório NÃO DEVEM depender de arquivo fora do repositório; os entregáveis ficam em `docs/`.

## R21 Travas contra invenção (RF16)

**Como** auditor, **quero** que nada no relatório seja inventado pela IA **para** confiar nele e defendê-lo diante do time.

O princípio: **a IA sugere, a regra confirma.** Toda saída da IA passa por travas determinísticas antes de virar dado do relatório. As travas consultam fontes oficiais só com leitura.

1. O Rastro DEVE exigir da IA um formato fechado (JSON com campos fixos). SE vier campo a mais, campo faltando ou texto fora do JSON, ENTÃO o Rastro DEVE descartar a resposta inteira.
2. **Trecho real:** SE o trecho de evidência devolvido pela IA não for cópia literal de um dos trechos enviados, ENTÃO a biblioteca não é confirmada.
3. **Ancoragem:** SE a versão devolvida não aparecer literalmente no trecho de evidência, ENTÃO a biblioteca não é confirmada.
4. **Pacote existe:** QUANDO uma biblioteca for identificada, por assinatura ou por IA, o Rastro DEVE confirmar no registro do npm, só com leitura, que `pacote@versão` foi publicado. SE não foi, ENTÃO a biblioteca não é confirmada.
5. **Código confere:** QUANDO a biblioteca vier da IA, o Rastro DEVE ler o pacote publicado naquela versão (em memória, sem instalar, extrair em disco nem executar) e conferir que o trecho de evidência aparece no código dele: cada string do trecho existe, com o mesmo valor, como string no pacote, e o trecho tem a versão e pelo menos uma string além dela (spike T03). SE não aparecer, ENTÃO a biblioteca não é confirmada.
6. **Faixa conferida:** O Rastro DEVE conferir localmente que a versão está dentro da faixa afetada de cada aviso. SE não estiver, ENTÃO o Rastro DEVE descartar o aviso para aquela biblioteca e registrar o motivo.
7. **Explicação sem fato novo:** SE a explicação da IA citar CVE, GHSA, versão ou número que não estava na entrada enviada, ENTÃO o Rastro DEVE descartar a explicação (R07.3).
8. **Fatos só da fonte:** versão-alvo, CVE, GHSA, CVSS, EPSS, links, nota e prioridade DEVEM vir só das fontes de avisos (GitHub Advisory e, como complemento, OSV e NVD), do registro do npm e da fórmula. A IA nunca preenche esses campos.
9. SE o registro do npm não responder, ENTÃO o Rastro DEVE manter a biblioteca por assinatura com o selo "não conferida no npm" e mandar a da IA para "a confirmar".
10. O Rastro DEVE registrar no painel da IA cada vez que uma trava barrar algo: qual trava, o que foi barrado e por quê.

## R22 Rever a visita (RF17)

**Como** auditor, dev ou PO, **quero** ver a visita gravada no HAR tocada de novo, com cada biblioteca com falha aparecendo no momento em que chegou ao navegador, **para** entender num relance o que quem acessou o site recebeu.

1. O Rastro DEVE ler de cada requisição do HAR o início (`startedDateTime`) e a duração (`time`). SE um deles faltar ou for inválido, ENTÃO a requisição fica sem esse dado e a leitura do HAR continua.
2. O JSON DEVE trazer `visita`: um passo por requisição com início, em ordem de chegada, com o tempo em milissegundos desde a primeira requisição, a duração (0 quando o HAR não traz `time`), a camada, a URL sem os valores da query, as bibliotecas identificadas naquela requisição e a prioridade mais alta entre elas. Requisição sem início fica de fora; sem nenhum início, `visita` vem vazia.
3. A camada DEVE sair do tipo de conteúdo: `text/html` é página; JavaScript, script; `text/css`, estilo; imagem, fonte, vídeo e áudio, mídia; o resto, dados.
4. QUANDO `visita` tiver passos, o relatório DEVE mostrar na zona Rastreado, antes dos indicadores, um radar que toca a visita: cada requisição aparece no anel da sua camada, na ordem de chegada, e cada biblioteca com falha aparece com nome, versão e prioridade no momento em que chegou. *(verificação manual)*
5. O auditor DEVE poder tocar, pausar, recomeçar e escolher o ponto da visita numa linha do tempo, com mouse e teclado. ENQUANTO o sistema pedir menos movimento, o radar DEVE abrir já no fim, sem animação. *(verificação manual)*
6. QUANDO o auditor acionar uma biblioteca no radar, o relatório DEVE abrir essa biblioteca nos Detalhes, saindo do modo foco se estiver nele. *(verificação manual)*
7. O radar DEVE caber inteiro na primeira dobra em tela de computador (a partir de 900px de largura), também no modo foco, e funcionar no tema claro, no escuro e em 400px. *(verificação manual)*
8. O radar DEVE mostrar só o que vem no JSON: tempo e ordem são os do HAR, e a prioridade é a das bibliotecas (R05.2).
9. O radar DEVE tocar a visita sozinho só na primeira vez que o relatório abre; ao voltar de outra aba, DEVE abrir já no fim. Depois do fim, o ponteiro DEVE seguir girando devagar sobre os pontos, sem mudar o que eles mostram, e os controles do replay DEVEM ficar discretos até o mouse ou o foco chegar neles. ENQUANTO o sistema pedir menos movimento, o ponteiro NÃO DEVE girar. *(verificação manual)*

## R23 Aprender a usar o relatório (RF18)

**Como** auditor, dev ou PO que abre o relatório pela primeira vez, **quero** um tour pela tela e um guia do HAR ao relatório **para** usar o Rastro sem ler a documentação antes.

1. A barra superior DEVE ter o botão "Tour guiado" e a troca entre "Painel" e "Como usar". O relatório com uma análise DEVE abrir no painel, nunca no tour nem no guia; o relatório sem dados de análise DEVE abrir no "Como usar". *(verificação manual)*
2. QUANDO o tour começar, o relatório DEVE voltar ao painel, sair do modo foco e destacar uma parte da tela por vez, com o número do passo ("3 de 10"), título, texto, os termos do glossário daquele passo e os botões "Pular", "Voltar" e "Próximo" ("Concluir" no último). *(verificação manual)*
3. O tour DEVE passar só pelas partes que existem na análise aberta: sem visita, não há o passo do radar; sem ações, não há o de abrir a task; sem bibliotecas confirmadas, não há o das bibliotecas; sem bibliotecas "a confirmar", não há o dessa lista. *(verificação manual)*
4. O tour DEVE funcionar por teclado (seta para a direita avança, para a esquerda volta, Esc fecha), prender o foco no balão enquanto aberto e devolvê-lo ao botão "Tour guiado" ao fechar, no tema claro, no escuro e em 400px. *(verificação manual)*
5. A tela "Como usar" DEVE mostrar o caminho do HAR ao relatório em passos numerados, cada um com uma ilustração animada (ou, nos passos com comando, a prévia do terminal com o botão "Simular", R23.9) e o botão "Marcar como feito", com o progresso no topo, os comandos do README (de Linux e de Windows quando mudam; nos passos que rodam o Rastro, "Análise" e "Análise + segurança ativa", com `--pentest-ativo --autorizo`, R25.18), o que fazer quando algo der errado e o que acontece com os dados. O rótulo fica acima do comando, e o comando só quebra nos espaços, sem partir uma opção. *(verificação manual)*
6. O texto do tour e do guia DEVE descrever só o que o Rastro faz hoje. É texto fixo do relatório: da análise, o tour só usa saber se cada parte existe.
7. ENQUANTO o sistema pedir menos movimento, as ilustrações do guia e o destaque do tour DEVEM ficar sem animação. *(verificação manual)*
8. QUANDO a pessoa rodar `python -m rastro como-usar`, o Rastro DEVE abrir no navegador o relatório sem dados de análise (o "Como usar"), sem ler HAR, sem acessar a rede e sem gravar nada, e mostrar no terminal o caminho do arquivo aberto. SE não conseguir abrir o navegador, ENTÃO o Rastro DEVE dizer isso e mostrar o caminho para abrir à mão, com código 0.
9. QUANDO um passo do "Como usar" tiver comando, ele DEVE mostrar ao lado a prévia parada da saída do terminal, com o botão "Simular". QUANDO a pessoa clicar em "Simular", um terminal único DEVE tocar a saída simulada do comando naquele passo (o comando digitado, as etapas com o sinal que gira e o tempo contando, as perguntas e as respostas), com "Simular de novo" e "Fechar"; abrir outro passo fecha o anterior. A saída simulada DEVE seguir os textos reais do Rastro, num site de exemplo. ENQUANTO o sistema pedir menos movimento, a simulação DEVE abrir já no fim. *(verificação manual)*

## R24 Gravar a visita (extensão)

**Como** auditor que não usa o DevTools, **quero** que o Rastro abra um navegador, grave o que eu visitar e analise ao fim **para** não precisar exportar o HAR à mão.

1. QUANDO o auditor executar `rastro gravar <url>`, o Rastro DEVE abrir o Google Chrome instalado na máquina (sem ele, o Microsoft Edge) pelo Playwright, com um perfil novo e vazio, na URL dada, e gravar num HAR tudo o que o navegador receber, com o conteúdo das respostas, até a janela ser fechada.
2. SE a URL não começar com `http://` ou `https://`, ENTÃO o Rastro DEVE encerrar com código 1 dizendo o formato esperado, sem abrir o navegador.
3. SE o Playwright não estiver instalado no Python que roda o Rastro, ENTÃO o Rastro DEVE encerrar com código 1, antes de abrir o navegador, mostrando o comando que instala a versão conferida nesse mesmo Python. O Rastro NÃO DEVE instalar nada.
4. SE nem o Chrome nem o Edge forem encontrados, ENTÃO o Rastro DEVE encerrar com código 1 dizendo para instalar um dos dois. O Rastro NÃO DEVE baixar navegador. SE o navegador não abrir por outro motivo (ex.: Linux sem tela), ENTÃO o Rastro DEVE encerrar com código 1 dizendo o motivo, sem deixar a pasta da gravação para trás.
5. O `gravar` DEVE aceitar `--ia`, `--sem-ia`, `--saida` e `--nao-abrir`, com o mesmo efeito do `analisar`. SE a CLI da IA não for encontrada, ENTÃO o Rastro DEVE encerrar com código 1 antes de abrir o navegador (R14.3).
6. O Rastro DEVE gravar o HAR em `visita.har`, numa pasta nova `Rastro/gravacoes/<host e porta da URL>/<AAAA-MM-DD_HH-MM-SS>/` dentro da pasta do usuário, com a troca de caracteres do R13.3. A porta padrão do esquema (80, 443) fica fora do nome, e usuário e senha escritos na URL (`https://usuario:senha@site`) nunca vão para o nome da pasta nem para o terminal. SE a pasta já existir, ENTÃO o Rastro DEVE encerrar com código 1 sem abrir o navegador.
7. QUANDO a janela for fechada ou o auditor apertar Ctrl+C no terminal, o Rastro DEVE gravar o HAR com o que já foi visitado, mostrar o caminho dele e analisá-lo como o `analisar` (R13). SE o HAR não tiver nenhuma requisição, ENTÃO o Rastro DEVE dizer isso e encerrar com código 1, sem relatório.
8. QUANDO a gravação terminar, o terminal DEVE avisar que o HAR gravado guarda a sessão do site (cabeçalhos `Cookie` e `Set-Cookie`) e não deve ser compartilhado. A pasta da gravação DEVE ser criada só com permissão do dono (no Linux e no macOS), para outra conta da máquina não ler o HAR. O relatório continua sem esses valores (R16.4).
9. SE o HAR gravado pelo `gravar` não trouxer cookies, ENTÃO as checagens C06 a C08 DEVEM ficar "não verificadas" dizendo que o site não criou cookie durante a visita, e não que falta exportar o HAR completo (R06.7). Fora do `gravar`, vale o R06.7 como está.
10. ONDE a opção `--robo` for usada, o Rastro DEVE abrir a URL, esperar o auditor apertar Enter no terminal (tempo para entrar no site, se precisar) e então navegar sozinho, só por links `<a href>` do mesmo site da URL (o mesmo host, com ou sem `www.`, e a mesma porta, contando a porta padrão do esquema como sem porta), sem clicar em botão nem enviar formulário. SE o auditor apertar Ctrl+C ou fechar a janela antes do Enter, ENTÃO o robô NÃO DEVE começar, e a gravação termina como em 7.
11. O robô NÃO DEVE visitar a mesma página duas vezes: duas URLs são a mesma página quando só mudam os valores da query, ou o fragmento que não é rota (sem `/`).
12. O robô NÃO DEVE seguir links que tenham, depois do host (caminho, query ou fragmento), `logout`, `signout`, `sair`, `delete`, `excluir`, `remove`, `remover`, `uninstall`, `cron`, `flush`, `reset` ou `token=`, links com outro endereço na query (`/redirect?to=https://...`), nem links para arquivos (`.pdf`, `.zip`, imagens, documentos). SE uma página redirecionar para outro host, ENTÃO o robô NÃO DEVE contá-la nem seguir os links dela, e o terminal DEVE dizer para onde ela foi.
13. O robô DEVE parar no primeiro limite atingido, dizendo qual: 20 páginas, 3 minutos, 2 cliques de distância da URL inicial, ou nenhum link novo. Ele visita no máximo 2 páginas por família (o caminho, ou a rota da SPA, sem o último trecho; uma página de um trecho só, como `/contato`, é família de si mesma). Página que não abriu não conta na família.
14. ENQUANTO o robô navegar, o terminal DEVE mostrar, a cada página, quantas páginas de quantas, requisições, scripts, o tempo e a URL.
15. QUANDO o robô parar por limite, o Rastro DEVE deixar a janela aberta e dizer que o auditor pode visitar mais páginas antes de fechá-la. QUANDO o auditor apertar Ctrl+C ou fechar a janela durante o robô, a gravação DEVE terminar como em 7.
16. ONDE a opção `--robo` for usada, ANTES do Enter, o terminal DEVE avisar que, num sistema em produção, um link comum pode disparar uma ação, e recomendar não entrar para o robô com usuário que tem permissão de administrador ou acesso a dados sensíveis: nesse caso, gravar sem `--robo` e navegar à mão.
17. A tela "Como usar" DEVE deixar escolher como gravar a visita (no DevTools, pelo Rastro ou com o robô) e mostrar só os passos, o que precisa antes, os problemas e os dados daquele jeito. Cada jeito DEVE ter uma animação curta que mostre, sem ler, quem faz o quê até o relatório. QUANDO a pessoa trocar de jeito, o progresso DEVE voltar a zero. Sem escolha, o guia DEVE mostrar o DevTools. *(verificação manual)*
18. Num terminal interativo, ENQUANTO o `gravar` roda, o terminal DEVE mostrar numa linha que se atualiza o que está acontecendo: abrindo o navegador, abrindo a URL, gravando (com o tempo, as requisições e os scripts gravados e o lembrete de fechar a janela), o robô navegando (páginas de quantas, requisições e tempo) e salvando a gravação. As linhas fixas (R24.14) continuam por cima dela. Fora de um terminal interativo, essa linha NÃO DEVE aparecer.
19. Num terminal interativo, o que pede uma ação da pessoa (navegar e fechar a janela, entrar e apertar Enter antes do robô, visitar mais páginas depois do robô, conferir o endereço que não abriu) DEVE sair destacado (negrito amarelo), separado dos avisos e do progresso. Fora de um terminal interativo, ou com a variável `NO_COLOR` definida, o texto DEVE sair sem códigos de cor.

## R25 Executar validações de segurança ativas (RF19)

**Como** auditor autorizado, **quero** rodar um comando separado que faça validações HTTP básicas no host que visitei **para** encontrar configurações inseguras sem misturar o resultado à análise passiva.

A análise normal (`analisar`) continua passiva. O pentest ativo só existe no comando `pentest` e só envia requisições quando a pessoa informa `--autorizo`. O comando não executa ataques nem envia corpos, cookies, tokens ou cabeçalhos de autenticação. Ele usa apenas URLs do mesmo host que já aparecem no HAR, remove a query string, limita a quantidade de requisições e não segue redirecionamentos. O `gravar` e o `analisar` podem oferecer o pentest antes de analisar (critérios 17 e 18, decisão 14), sempre com autorização explícita: a resposta `s` à pergunta ou `--autorizo`.

1. QUANDO o auditor executar `python -m rastro pentest <arquivo.har> --autorizo`, o Rastro DEVE ler o HAR, selecionar no máximo 20 URLs distintas do mesmo host e enviar somente requisições `GET`, `HEAD` ou `OPTIONS`, sem corpo, cookies ou cabeçalhos de autenticação. O Rastro DEVE usar tempo limite de 5 segundos, pausa entre requisições e não seguir redirecionamentos.
2. SE `--autorizo` não for informado, ENTÃO o Rastro DEVE encerrar com código 1 antes de ler o HAR ou enviar qualquer requisição, explicando que o comando é ativo e que a pessoa precisa ter autorização.
3. SE o HAR não tiver site analisado, ENTÃO o Rastro DEVE encerrar com código 1 sem acessar a rede e sem gravar resultado.
4. SE uma URL do HAR for de outro host, tiver credenciais, método diferente de `GET`, `HEAD` e `OPTIONS`, ou parecer trazer um segredo no caminho, ENTÃO o Rastro NÃO DEVE sondá-la e DEVE contabilizá-la como ignorada. A query string nunca deve ser enviada nem gravada no resultado.
5. QUANDO houver resposta HTTP, o Rastro DEVE validar, no mínimo, CSP, HSTS em HTTPS, `X-Content-Type-Options: nosniff`, proteção contra frame, `Referrer-Policy`, `Permissions-Policy`, versão em `Server`/`X-Powered-By`, CORS permissivo e atributos de cookies enviados na resposta. Cada ponto DEVE aparecer como `falhou`, `passou` ou `nao_verificada`, com a requisição, o status e um detalhe seguro.
6. SE a resposta não vier por tempo esgotado, falha de conexão ou erro de protocolo, ENTÃO o Rastro DEVE registrar a validação como `nao_verificada`, sem inventar cabeçalhos ou status.
7. O Rastro DEVE gravar `pentest.json` numa pasta nova, `<pasta padrão>/<site analisado>/<AAAA-MM-DD_HH-MM-SS>/`, com a pasta padrão `Rastro/pentest` dentro da pasta do usuário. ONDE `--saida <pasta>` for usada, o Rastro DEVE usar essa raiz. SE a pasta já existir, ENTÃO o Rastro DEVE encerrar com código 1 sem sobrescrever nada.
8. O `pentest.json` DEVE trazer `versao_formato`, origem `rastro`, modo `ativo`, data, HAR, SHA-256 do HAR, host testado, limite, requisições enviadas, resumo e validações. O formato não deve aceitar campos de severidade, CVSS, EPSS, nota ou prioridade.
9. ENQUANTO o pentest roda, o terminal DEVE mostrar as etapas como na análise (R13.10): `[1/2]` lendo o HAR e escolhendo os endereços e `[2/2]` conferindo as proteções, com quantos endereços de quantos já foram conferidos. QUANDO terminar, o Rastro DEVE mostrar no terminal o host, o número de requisições enviadas e ignoradas, o resumo, o caminho do `pentest.json` e o comando que o leva ao relatório, `rastro analisar` com o caminho completo do HAR, que funciona de qualquer pasta.
10. ONDE a opção `--pentest <pentest.json>` for usada em `analisar`, o Rastro DEVE ler o resultado sem executar novas requisições e só aceitá-lo se o SHA-256 for do mesmo HAR. SE o arquivo for inválido ou de outro HAR, ENTÃO o Rastro DEVE encerrar com código 1 antes de gravar o relatório.
11. O resultado do pentest NÃO DEVE mudar bibliotecas, achados, nota, prioridade, checagens, plano de ação nem o resumo da análise. Sem `--pentest`, o JSON traz `pentest: null` e o resto é igual.
12. QUANDO o JSON trouxer `pentest`, o relatório DEVE ganhar a aba "Segurança ativa", com o host, HAR, data e endereços conferidos, nas zonas do painel: "Conferido", com o mapa proteção × endereço (cada célula faltou, em ordem, não conferido ou não se aplica) e a manchete de quantas proteções faltaram e quantas faltam no site inteiro, que toca como o replay da visita (R22.9): o mapa se preenche endereço por endereço, com a manchete, o endereço da vez e as contagens acompanhando, só sozinho na primeira vez que a aba abre e já no fim com `prefers-reduced-motion`; "Agir", com "O que fazer agora" no formato do plano de ação (R12): uma correção por proteção que faltou, com o que fazer em linguagem simples e um exemplo de configuração, o que o Rastro viu, onde, quem resolve e a task pronta para copiar, com prioridade fixa por proteção, média ou baixa, nunca alta, porque o pentest vê a proteção ausente e não um ataque que funcionou; e "Detalhes". A aba DEVE se distinguir do Painel pela cor, como as seções do riskmap: cada aba da barra tem a sua (Painel em azul-petróleo, Segurança ativa em anil, Como usar em neutro), num quadradinho atrás do ícone que fica cheio na aba aberta; uma linha de 2px na cor da aba aberta corre sob a barra e cresce ao trocar de aba; e, dentro da Segurança ativa, o anil é o destaque do cabeçalho e das zonas. O vermelho e o verde mantêm o mesmo sentido, e com `prefers-reduced-motion` a linha e o conteúdo entram sem movimento. Os resultados DEVEM aparecer agrupados por proteção, em "A corrigir" (falhou em pelo menos um endereço), "Em ordem" e "Não conferido", cada um com uma frase simples de por que importa, o que o Rastro viu e o resultado por endereço. A aba DEVE informar que o teste só ocorreu com autorização explícita, que nenhum ataque foi feito e que nada ali muda a nota. Sem `pentest`, a aba não aparece. *(verificação manual)*
13. O comando `pentest` NÃO DEVE chamar a IA nem consultar GitHub Advisory, OSV, NVD ou registro do npm.
14. O `pentest.json` NÃO DEVE trazer valores de cookies, tokens, corpos de resposta, cabeçalhos de autenticação ou a query string.
15. Cada validação DEVE trazer em `referencia` o teste do OWASP Web Security Testing Guide (WSTG) que ela cobre, ou `null` quando só registra que a resposta não veio; SE a referência não corresponder à categoria, ENTÃO o leitor DEVE recusar o arquivo. O terminal, a aba e o Como usar DEVEM declarar o escopo em linguagem simples: cobre a configuração de segurança das respostas; fica fora do escopo login e sessão, permissões entre usuários, injeção de código e regras de negócio.
16. QUANDO terminar, o `pentest` DEVE gravar também `pentest.html`, ao lado do `pentest.json`, e abri-lo no navegador, como o `analisar` faz com o relatório (R13.6): a página do relatório com só a aba "Segurança ativa" (R25.12) e o "Como usar", sem a aba Painel, porque não há análise; o "Baixar" oferece a página num HTML só. ONDE `--nao-abrir` for usada, o Rastro DEVE gravar a página sem abrir o navegador. *(a página, verificação manual)*
17. QUANDO o `gravar` terminar a gravação, ou o `analisar` começar, num terminal interativo, com um HAR que tem site e sem `--pentest` nem `--pentest-ativo`, o Rastro DEVE perguntar, antes da análise, se a pessoa quer conferir também as proteções do site, com o site, o que é feito (até 20 páginas da visita, só leitura, sem login e sem formulários) e o aviso de responder `s` só com autorização. SÓ `s` ou `sim` (sem diferença de maiúsculas) DEVEM autorizar: o Rastro DEVE então rodar o pentest como em 1, gravá-lo como em 7 e 16 e levar o resultado ao mesmo relatório, sem refazer a análise. Qualquer outra resposta, inclusive Enter, DEVE seguir só com a análise e mostrar o comando `rastro pentest` com o caminho do HAR. Fora de um terminal interativo, o Rastro NÃO DEVE perguntar nem acessar o site.
18. ONDE `--pentest-ativo` for usada no `gravar` ou no `analisar`, o Rastro DEVE rodar o pentest antes da análise, sem perguntar, e levá-lo ao relatório como em 17. SE `--autorizo` não vier junto, ENTÃO o Rastro DEVE encerrar com código 1 antes de gravar a visita ou ler o HAR. SE `--pentest <arquivo>` vier junto, ENTÃO o Rastro DEVE encerrar com código 1, explicando que é um ou o outro.

---

## Fora do escopo

- Ataques destrutivos, métodos que alteram dados, envio de payload, fuzzing, brute force, bypass de autenticação e exploração de XSS, injeção, CSRF, IDOR ou SSRF; as validações ativas de R25 são limitadas e opt-in.
- Bibliotecas de back-end: só o que chega ao navegador.
- Outras fontes além de GitHub Advisory, OSV e NVD: CISA KEV, Exploit-DB, Vulners.
- Integração com Azure DevOps ou GitLab: vincular a task e acompanhar no painel.
- Base de falsos positivos por projeto (selo "FP conhecido" e pedido de inclusão).
- Execução automática na esteira (CI). O Playwright entra só no `gravar` (R24), na máquina do auditor.
- CI e Docker: o Rastro é instalado e verificado na máquina local.

## Planos futuros

Ideias para as próximas versões. Não entram na nota nem no cronograma, mas o design deixa o caminho aberto.

| Plano | Por quê | Ponto de extensão |
|---|---|---|
| **Mais fontes de dados:** CISA KEV (falhas exploradas de fato), Exploit-DB, Vulners | Confirmar exploração real e cobrir avisos que o GitHub ainda não tem | Um arquivo novo em `rastro/fontes/` que implementa `ConectorDeAvisos` (skill `rastro-nova-regra`) |
| Vincular a task no Azure DevOps ou no GitLab e acompanhar no painel | Fechar o ciclo do achado à correção | Hoje a task sai como texto pronto para copiar |
| Base de falsos positivos por projeto | Não repetir a mesma triagem a cada análise | Selo "FP conhecido", já desenhado no demo |
| Rodar na esteira com Playwright | Analisar a cada pipeline, com o HAR gravado pelos testes E2E (`recordHar`) | A CLI já roda sem interação e com `--sem-ia` |
| Painel ao vivo da gravação | Ver o rastro se formando enquanto o `gravar` navega | O Playwright só grava o HAR ao fechar e o relatório é um HTML estático (decisão 05): precisaria ouvir o evento `response` e de um servidor local. Hoje, o progresso fica no terminal e o radar da visita (R22) toca o rastro logo depois |
