# Ficha de cercas

Cada cerca tem regras com um caso que **passa** e um que **barra**. A decisão está em [decisão 15](decisoes/15-guardrails-fora-do-modelo.md) e o enquadramento de risco (Regra de Dois, A, B e C) em [mapa de riscos](mapa-de-riscos.md).

## Mapa do risco

O mapa completo está no [mapa de riscos](mapa-de-riscos.md#enquadramento-na-regra-de-dois-aula-23-semana-8). Resumo do que cada agente tem e do que foi cortado:

| Agente | A: lê de fora | B: dado sensível | C: muda estado ou sai | O que foi cortado |
|---|---|---|---|---|
| IA do `analisar` | Sim (trechos de bundle e do HAR) | Não | Não | B: `ia/sanitizacao.py` tira Bearer, JWT, query string e sequências longas que parecem chave. C: a CLI roda sem ferramentas e a saída passa por `travas/`. |
| `pentest --autorizo` | Sim | Sim | Sim | Não chama a IA (só reutiliza `sanitizar` em `pentest/privacidade.py` para reconhecer segredo numa URL ou nome de cookie). Só roda com `--autorizo` e dentro do escopo de R25. |
| Agente de desenvolvimento (Kiro no repositório) | Sim | Possível (HAR, `.env`) | Sim | Hoje, nada em código. É o alvo das cercas abaixo. |

## Cerca 1: permissão e gancho

_Casos que passam e que barram: preenchidos na T120._

## Cerca 2: segredos

_Casos que passam e que barram: preenchidos na T121._

## Cerca 3: dependências

_Casos que passam e que barram: preenchidos na T122._

## Limites

_Fechado na T123._
