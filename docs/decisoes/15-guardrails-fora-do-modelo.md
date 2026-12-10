# Decisão 15: o guardrail é código fora do modelo

Requisitos: R21 e R25. Riscos: R13, R05 e R15 do [mapa de riscos](../mapa-de-riscos.md). Código previsto: `guardas/cerca.py` e `.kiro/hooks/cerca.json` (T117 a T119). Casos de teste: [ficha de cercas](../ficha-de-cercas.md).

## Contexto

A aula 23 separa dois tipos de proteção:

- **Pedido:** steering, regra no prompt. Vale se o modelo obedecer, e quem confere é o próprio modelo.
- **Garantia:** permissão, rede, máquina, CI. Vale mesmo se o modelo errar, e quem confere é código determinístico.

O Rastro já aplica isso na IA que ele chama (`analisar`): a entrada passa por `ia/sanitizacao.py`, a CLI roda sem ferramentas e a saída passa por `travas/` ([decisão 03](03-papel-da-ia.md) e [decisão 06](06-travas-contra-invencao.md)).

O agente que **desenvolve** o Rastro (Kiro no repositório) não tem essa proteção. O `tech.md` pede "o Rastro só lê o HAR", "sem `sudo`" e "sem dependência nova sem justificar", mas tudo isso é pedido: nada impede, em código, que o agente escreva num `.har`, instale um pacote ou rode `curl`. No [mapa de riscos](../mapa-de-riscos.md), esse agente é a única linha que pode juntar as três propriedades da Regra de Dois (A: lê de fora, B: dado sensível, C: muda estado ou sai) e está marcada como "controlar à mão" (R15).

## Decisão

Três cercas, ligadas por código e testadas com um caso que passa e um que barra (os casos ficam na [ficha de cercas](../ficha-de-cercas.md)):

| Cerca | O que faz | Onde fica |
|---|---|---|
| 1. Permissão e gancho | Um gancho `PreToolUse` confere cada chamada de ferramenta do agente antes de ela rodar. Barra segredo (`.env`), comando destrutivo, rede (`curl`, `wget`), dependência nova e escrita em HAR. Pergunta antes de mudar `.kiro/hooks/` e `.kiro/settings/`. | `guardas/cerca.py` e `.kiro/hooks/cerca.json` |
| 2. Segredos | Um teste que procura chave, `Authorization` e valor de `Set-Cookie` nos arquivos versionados, incluindo os `.har` de `avaliacao/`. | `tests/documentacao/` |
| 3. Dependências | Um teste que exige versão fixa em `requirements-dev.txt` e o `package-lock.json` versionado. | `tests/documentacao/` e CI |

Pontos de projeto:

- **A regra é uma função pura** que recebe o evento e devolve passar, barrar ou perguntar, com o motivo. Ler a entrada padrão e escolher o código de saída ficam na borda, como no resto do Rastro.
- **Só biblioteca padrão e Python**, para funcionar no Windows e no Linux sem instalar nada.
- **O gancho não bloqueia o `git push` comum**, porque o `processo.md` manda commitar e dar push direto no `main`. Só `--force` é barrado.
- **Comandos do `tech.md` continuam livres:** `pip install -r requirements-dev.txt`, `npm install`, `npm run build`, `pytest`.
- **Mudança em gancho é revisada como código.** Em 2026 houve repositórios armados com ganchos de agente; por isso editar `.kiro/hooks/` pede confirmação.

### Limites

- **Expressão regular se contorna.** O gancho segura o acidente, não um ataque deliberado: um comando montado de outro jeito pode escapar.
- **Ficam de fora** rede fechada, container sem root e chave física para push e deploy. O Rastro não usa Docker nem infraestrutura de rede, e "na dúvida, fica fora".
- **O gancho só vê as ferramentas do matcher.** O que o agente fizer por outra ferramenta não passa por ele.

### Formato do gancho no Kiro

Observado na T116 (09/12/2026), com dois hooks `PreToolUse` temporários, numa sessão do agente do Kiro no Linux.

**JSON recebido no stdin** (um objeto por chamada de ferramenta):

| Campo | Conteúdo |
|---|---|
| `session_id` | identificador da sessão (`sess_<uuid>`) |
| `hook_event_name` | `PreToolUse` |
| `cwd` | pasta de trabalho do workspace |
| `tool_name` | nome da ferramenta: `execute_bash`, `fs_write` |
| `tool_input` | os argumentos da chamada, com os mesmos nomes do schema da ferramenta |

- **`execute_bash`:** `tool_input` traz `command`, `cwd`, `description`, `run_in_background` e `timeout` (os que o agente não preencheu chegam como `null`). O comando a conferir está em `tool_input.command`.
- **`fs_write`:** `tool_input` traz `path` e `text`. O caminho a conferir está em `tool_input.path`.
- O `matcher` é testado contra `tool_name`.

**Saída do gancho:**

- **Código 2:** a ferramenta não roda. O texto escrito no stderr chega ao agente como instrução do hook ("The tool was NOT executed"), então o motivo da recusa aparece para o agente.
- **Código 0:** a ferramenta roda normalmente (comando sem o marcador executado com saída esperada).
- Outros códigos não foram exercitados. Pela documentação do Kiro, qualquer código diferente de 0 e 2 é falha silenciosa e não bloqueia.

## Alternativas consideradas

| Alternativa | Por que não |
|---|---|
| Só reforçar o steering | É pedido: vale se o modelo obedecer. A aula mostra que defesas por prompt caem diante de ataque adaptativo. |
| gitleaks na varredura de segredos | É uma dependência nova. O `tech.md` pede justificar antes, e um teste em Python com a biblioteca padrão resolve o que o projeto precisa hoje. |
| Container ou Docker para o agente | Fora do escopo: o `tech.md` define entrega sem Docker. |
| Bloquear `git push` inteiro | Quebra o fluxo do `processo.md` (push direto no `main`). Só `--force` é perigoso. |
| Bloquear todo `pip install` e `npm install` | Barra o que é legítimo (`-r requirements-dev.txt`, `npm install` sem pacote) e deixa o agente parado, que é seguro e inútil. |
