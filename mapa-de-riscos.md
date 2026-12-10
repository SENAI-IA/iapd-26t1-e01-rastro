# Mapa de riscos do projeto Rastro

Riscos do **projeto** (entrega, equipe, técnica) e do **produto** (o que o Rastro pode causar ou errar).
Escala: probabilidade e impacto de 1 (baixo) a 3 (alto). Exposição = probabilidade × impacto
(≥ 6 crítico, 3 a 4 atenção, ≤ 2 aceitável).

## Matriz

| Impacto \ Probabilidade | Baixa (1) | Média (2) | Alta (3) |
|---|---|---|---|
| **Alto (3)** | R11, R15 | R01, R04, R05, R07, R13 | R03 |
| **Médio (2)** | R12, R14 | R02, R06, R08, R10 | |
| **Baixo (1)** | | R09 | |

## Enquadramento na Regra de Dois (aula 23, semana 8)

A regra diz que uma sessão com IA pode ter **no máximo duas** destas propriedades. Com as três juntas, um texto malicioso lê o segredo e o manda para fora.

- **A. Lê conteúdo de fora:** issue, README de dependência, página web, saída de ferramenta.
- **B. Acessa dado sensível:** `.env`, token, banco de dados, repositório privado.
- **C. Muda estado ou sai:** push, comentário, requisição, apagar arquivo, instalar pacote.

| Onde | A (conteúdo de fora) | B (dado sensível) | C (muda estado ou sai) | Propriedades | Situação |
|---|---|---|---|---|---|
| **Chamada à IA** (Kiro, Claude, Codex) | Sim: trechos de bundle e do HAR, de terceiros | Não: `ia/sanitizacao.py` tira cookies, senhas e tokens antes de enviar | Não: CLI sem ferramentas (`--trust-tools=` vazio no Kiro, `--tools ""` no Claude, `--sandbox read-only` e `shell_tool` desligado no Codex); a saída é só texto e passa pelas travas | **1 de 3** | Dentro da regra |
| **Núcleo do Rastro** (código Python, sem IA) | Sim: HAR, avisos, pacote do npm | Sim: o HAR traz cookies e tokens | Sim: consulta fontes na rede e grava o relatório | 3 de 3 | Fora do alcance da regra, porque é código fixo que não obedece a texto lido. O risco passa a ser vazamento, não manipulação (R05) |
| **`pentest --autorizo`** | Sim: HAR e respostas do site | Sim: HAR | Sim: sondas HTTP ao host autorizado | 3 de 3 | Aceito porque **não chama a IA** e só roda com autorização explícita (R11) |
| **Desenvolvimento com agente** (Kiro IDE) | Sim: HAR, páginas web, saída de ferramentas | Possível: HAR reais, `.env`, chaves de API | Sim: commit, push, instalar dependências | Até 3 de 3 | Controlar à mão: ver R15 |

**Leitura:** o desenho do Rastro mantém a IA com uma propriedade só (A). O que protege isso é a combinação sanitização (tira B) com CLI sem ferramentas (tira C). Se um dos dois falhar, a IA passa a ter duas propriedades, e se os dois falharem, três.

## Registro de riscos

| ID | Risco | Tipo | P | I | Exp. | Mitigação (o que já existe) | Gatilho / plano B |
|---|---|---|---|---|---|---|---|
| R03 | Prazo curto até a entrega (10/12/2026, 23h59; meta interna 08/12) com escopo grande (R01 a R25) | Projeto | 3 | 3 | 9 | Regra "na dúvida, fica fora"; tasks pequenas com kanban; um commit por task | Cortar o que não for essencial ao fluxo HAR → relatório → task; priorizar README, PRD e demo gravado |
| R01 | A IA inventa biblioteca, versão ou fato (alucinação) e isso entra no relatório | Produto | 2 | 3 | 6 | Travas em `travas/`; fatos vêm só das fontes e da fórmula; o que não passa fica "a confirmar", fora da nota (decisões 03 e 06) | Rodar com `--sem-ia`, que avisa que a análise é incompleta (decisão 08) |
| R04 | Fonte de dados fora do ar, com limite de requisições ou sem EPSS/CVSS | Técnico | 2 | 3 | 6 | GitHub Advisory como base, OSV e NVD como complemento; tratamento de EPSS ausente (decisão 07); `FonteSemResposta` | Mensagem clara de "consulta não realizada"; avisar que a nota está incompleta |
| R07 | CLI de IA (Kiro, Claude ou Codex) indisponível, não autenticada ou com formato de saída alterado | Técnico | 2 | 3 | 6 | Três provedores atrás de `ProvedorDeIA`; escolha por `--ia` ou `RASTRO_IA`; leitura estrita do JSON | Trocar de provedor ou usar `--sem-ia`; gravar o demo com a IA que estiver funcionando |
| R13 | **Ler conteúdo de fora (A):** o HAR, os bundles JS, os avisos das fontes e o pacote do npm vêm de terceiros e podem ser maliciosos (por exemplo, texto no código que tenta manipular a IA, ou pacote que tenta ser executado) | Produto / segurança | 2 | 3 | 6 | Conteúdo tratado como dado, nunca como instrução; toda saída da IA passa pelas travas antes de virar dado; JSON da IA lido de forma estrita; o pacote do npm é lido em memória, sem extrair em disco e sem executar; rede limitada a GitHub Advisory, OSV, NVD e registro do npm | Item que não passa nas travas fica "a confirmar", fora da nota; rodar com `--sem-ia` quando o HAR for de origem desconhecida |
| R05 | **Ler dado sensível (B):** o HAR traz cookies, tokens, senhas e dados pessoais, e eles podem vazar para a IA, para o relatório ou para o repositório | Produto | 2 | 3 | 6 | `ia/sanitizacao.py` tira dados sensíveis antes de enviar e `ia/barreira_de_segredos.py` barra o envio se algo ainda sobrar (cookie, autorização básica, chave privada, chave da AWS); a IA não recebe cookies, senhas nem tokens; HAR sanitizado (decisão 09); o Rastro só lê o HAR e nunca o altera | Teste que prova a sanitização; não versionar HAR real; revisar o relatório de exemplo antes de publicar |
| R15 | **Regra de Dois quebrada:** a IA da análise ou o agente de desenvolvimento ficam com as três propriedades (A, B e C) na mesma sessão | Produto / processo | 1 | 3 | 3 | Chamada à IA sem ferramentas e com dado sanitizado; o pentest nunca chama a IA; o Rastro só lê o HAR | Teste que prova que o provedor roda sem ferramentas e que a sanitização remove o dado sensível; no desenvolvimento, não deixar o mesmo agente ler HAR real, usar chaves e fazer push na mesma sessão |
| R14 | **Mudar estado ou sair (C): instalar arquivos na máquina:** o comando `instalar` grava o atalho `rastro` e altera o PATH; o `gravar` depende do Playwright e de um navegador | Produto / segurança | 1 | 2 | 2 | Só acontece quando a pessoa pede (`instalar` e `desinstalar`); só na pasta do usuário, sem `sudo`; só toca arquivo com a marca do Rastro; o relatório é gravado em pasta nova, com arquivos abertos no modo `"x"`, sem sobrescrever; sem Playwright, o `gravar` só mostra o comando de instalação e não baixa nada | Desinstalar remove o que tem a marca; o resto do Rastro funciona sem instalar nada |
| R11 | Uso indevido do `pentest` contra site sem autorização | Produto / legal | 1 | 3 | 3 | Só roda com `--autorizo`; escopo restrito ao host autorizado; sondas HTTP limitadas; fora da nota (decisões 13 e 14) | Manter o pentest fora do escopo de ataques (sem payload, fuzzing ou exploração) |
| R02 | Falso positivo ou falso negativo na identificação de bibliotecas e versões | Produto | 2 | 2 | 4 | Assinaturas conferidas; avaliação com HAR de Drupal, Juice Shop e WebGoat e `gabarito.json` | Registrar o limite em `avaliacao/resultados.md` e nas limitações do relatório |
| R06 | Comportamento diferente entre Windows e Linux (caminhos, `.cmd`, encoding, PATH) | Técnico | 2 | 2 | 4 | `pathlib`, `encoding="utf-8"`, `shutil.which`, prompt pela entrada padrão; verificação nos dois sistemas | T42 (cobertura no Windows); testar o README nos dois sistemas antes da entrega |
| R08 | Sem CI: regressão passa despercebida | Projeto | 2 | 2 | 4 | `ruff`, `mypy` e `pytest` rodam na máquina local antes de cada entrega; cobertura em `docs/cobertura/` | Rodar a verificação completa antes da tag final |
| R10 | Concentração de conhecimento ou revisão tardia (revisão depois do commit, poucos revisores) | Equipe | 2 | 2 | 4 | Revisor coautor em cada commit; no máximo 3 tasks em revisão; decisões documentadas | Redistribuir revisões; ajustes viram commit `fix(...)` |
| R12 | Gravação do demo ou da apresentação falha ou atrasa | Projeto | 1 | 2 | 2 | Demo roteirizado a partir de HAR já exportado; `gravar` é opcional | Gravar o demo com o HAR de exemplo em `avaliacao/` |
| R09 | Playwright ou navegador da máquina incompatível (`gravar`) | Técnico | 2 | 1 | 2 | Dependência opcional, importada só no `gravar`; HAR do DevTools como caminho principal | Exportar o HAR pelo DevTools |

## Prioridade de ação

1. **R03 (prazo):** congelar o escopo e fechar as entregas obrigatórias: README seguível, PRD em PDF, cobertura ≥ 60% nas regras de negócio, spec, steering e skill versionados, gravações.
2. **R01, R04 e R07 (IA e fontes externas):** testar a análise completa e a `--sem-ia` imediatamente antes do demo, para não descobrir falha de rede ou de login ao vivo.
3. **R13, R05 e R14 (ler conteúdo de fora, ler dado sensível, instalar arquivos):** são os três pontos de atenção levantados na leitura do professor. Conferir que o relatório de exemplo não carrega dados sensíveis, que a sanitização está testada e que a instalação só toca o que tem a marca do Rastro.
4. **R11 (pentest):** conferir que ele só roda com `--autorizo`.

## Pontos para revisão

- Probabilidade e impacto são estimativas da equipe, sem medição. Ajuste conforme o que o grupo observou.
- As mitigações descrevem o que está definido nos steerings e nas decisões. Confira se cada uma está implementada antes de afirmar isso na apresentação.
