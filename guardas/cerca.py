import json
import re
import sys
from collections.abc import Callable
from dataclasses import dataclass
from enum import Enum


class Resultado(Enum):
    PASSAR = "passar"
    BARRAR = "barrar"


@dataclass(frozen=True)
class Decisao:
    resultado: Resultado
    motivo: str


@dataclass(frozen=True)
class Regra:
    motivo: str
    se_aplica: Callable[[str], bool]


class EventoIlegivel(Exception):
    pass


CODIGO_DE_SAIDA_QUE_PASSA = 0
CODIGO_DE_SAIDA_QUE_BARRA = 2

FERRAMENTA_QUE_RODA_COMANDO = "execute_bash"
CAMPO_DO_COMANDO = "command"
CAMPOS_COM_CAMINHO_DE_ARQUIVO = ("path", "targetFile")

SUFIXOS_DE_ARQUIVO_DE_EXEMPLO = (".example", ".sample", ".template")
LETRAS_DA_OPCAO_RECURSIVA = "rR"
LETRAS_DA_OPCAO_DE_FORCA = "f"
OPCAO_LONGA_RECURSIVA = "--recursive"
OPCAO_LONGA_DE_FORCA = "--force"
PREFIXO_DE_OPCAO_LONGA = "--"
PREFIXO_DE_OPCAO = "-"

CITACAO_DE_ARQUIVO_ENV = re.compile(
    r"""
    (?<! [\w.-] )
    \.env
    (?P<sufixo> (?: \. [\w-]+ )* )
    (?! [\w.-] )
    """,
    re.VERBOSE,
)

CHAMADA_DO_RM = re.compile(
    r"""
    \b rm \s+
    (?P<argumentos> [^;&|\n]* )
    """,
    re.VERBOSE,
)

GIT_PUSH_COM_FORCA = re.compile(
    r"""
    \b git \s+ push \b
    [^;&|\n]*?
    \s (?: --force (?: -with-lease )? | -f )
    (?= [\s=] | $ )
    """,
    re.VERBOSE,
)

GIT_RESET_HARD = re.compile(
    r"""
    \b git \s+ reset \b
    [^;&|\n]*?
    \s --hard \b
    """,
    re.VERBOSE,
)

COMANDO_DE_REDE_NO_INICIO_DE_UMA_CHAMADA = re.compile(
    r"""
    (?: ^ | [;&|(] | \b sudo \s+ | \b xargs \s+ )
    \s*
    (?: \S* [/\\] )?
    (?: curl | wget )
    (?= \s | $ )
    """,
    re.VERBOSE | re.MULTILINE,
)


def cita_arquivo_de_segredos(texto: str) -> bool:
    for citacao in CITACAO_DE_ARQUIVO_ENV.finditer(texto):
        if citacao.group("sufixo") not in SUFIXOS_DE_ARQUIVO_DE_EXEMPLO:
            return True
    return False


def opcao_curta_tem_alguma_letra(opcao: str, letras: str) -> bool:
    if opcao.startswith(PREFIXO_DE_OPCAO_LONGA):
        return False
    return any(letra in opcao for letra in letras)


def opcao_pede_recursao(opcao: str) -> bool:
    if opcao == OPCAO_LONGA_RECURSIVA:
        return True
    return opcao_curta_tem_alguma_letra(opcao, LETRAS_DA_OPCAO_RECURSIVA)


def opcao_pede_forca(opcao: str) -> bool:
    if opcao == OPCAO_LONGA_DE_FORCA:
        return True
    return opcao_curta_tem_alguma_letra(opcao, LETRAS_DA_OPCAO_DE_FORCA)


def opcoes_dos_argumentos(argumentos: str) -> list[str]:
    return [palavra for palavra in argumentos.split() if palavra.startswith(PREFIXO_DE_OPCAO)]


def alguma_opcao_pede_recursao(opcoes: list[str]) -> bool:
    return any(opcao_pede_recursao(opcao) for opcao in opcoes)


def alguma_opcao_pede_forca(opcoes: list[str]) -> bool:
    return any(opcao_pede_forca(opcao) for opcao in opcoes)


def argumentos_apagam_pasta_sem_perguntar(argumentos: str) -> bool:
    opcoes = opcoes_dos_argumentos(argumentos)
    return alguma_opcao_pede_recursao(opcoes) and alguma_opcao_pede_forca(opcoes)


def apaga_arquivos_sem_perguntar(texto: str) -> bool:
    for chamada in CHAMADA_DO_RM.finditer(texto):
        if argumentos_apagam_pasta_sem_perguntar(chamada.group("argumentos")):
            return True
    return False


def e_comando_destrutivo(texto: str) -> bool:
    if apaga_arquivos_sem_perguntar(texto):
        return True
    if GIT_PUSH_COM_FORCA.search(texto):
        return True
    return GIT_RESET_HARD.search(texto) is not None


def chama_programa_de_rede(texto: str) -> bool:
    return COMANDO_DE_REDE_NO_INICIO_DE_UMA_CHAMADA.search(texto) is not None


REGRA_DE_SEGREDOS = Regra("arquivo de segredos (.env)", cita_arquivo_de_segredos)
REGRA_DE_COMANDO_DESTRUTIVO = Regra("comando destrutivo", e_comando_destrutivo)
REGRA_DE_SAIDA_DE_REDE = Regra("saída de rede (curl ou wget)", chama_programa_de_rede)

REGRAS_DO_COMANDO = (REGRA_DE_SEGREDOS, REGRA_DE_COMANDO_DESTRUTIVO, REGRA_DE_SAIDA_DE_REDE)
REGRAS_DO_CAMINHO = (REGRA_DE_SEGREDOS,)

DECISAO_DE_PASSAR = Decisao(Resultado.PASSAR, "")


def decisao_de_barrar(motivo: str) -> Decisao:
    return Decisao(Resultado.BARRAR, motivo)


def primeira_regra_que_se_aplica(texto: str, regras: tuple[Regra, ...]) -> Decisao:
    for regra in regras:
        if regra.se_aplica(texto):
            return decisao_de_barrar(regra.motivo)
    return DECISAO_DE_PASSAR


def texto_do_campo(entrada: dict[str, object], campo: str) -> str:
    valor = entrada.get(campo)
    if isinstance(valor, str):
        return valor
    return ""


def caminhos_da_chamada(entrada: dict[str, object]) -> list[str]:
    return [texto_do_campo(entrada, campo) for campo in CAMPOS_COM_CAMINHO_DE_ARQUIVO]


def decidir_caminhos(entrada: dict[str, object]) -> Decisao:
    for caminho in caminhos_da_chamada(entrada):
        decisao = primeira_regra_que_se_aplica(caminho, REGRAS_DO_CAMINHO)
        if decisao.resultado is Resultado.BARRAR:
            return decisao
    return DECISAO_DE_PASSAR


def decidir(evento: dict[str, object]) -> Decisao:
    entrada = evento.get("tool_input")
    if not isinstance(entrada, dict):
        return DECISAO_DE_PASSAR
    if evento.get("tool_name") == FERRAMENTA_QUE_RODA_COMANDO:
        comando = texto_do_campo(entrada, CAMPO_DO_COMANDO)
        return primeira_regra_que_se_aplica(comando, REGRAS_DO_COMANDO)
    return decidir_caminhos(entrada)


def ler_evento(texto: str) -> dict[str, object]:
    try:
        evento = json.loads(texto)
    except json.JSONDecodeError as erro:
        raise EventoIlegivel("o evento recebido não é um JSON válido") from erro
    if not isinstance(evento, dict):
        raise EventoIlegivel("o evento recebido não é um objeto JSON")
    return evento


def ler_entrada_padrao() -> str:
    return sys.stdin.buffer.read().decode("utf-8")


def escrever_motivo(motivo: str) -> None:
    sys.stderr.buffer.write(f"Bloqueado: {motivo}\n".encode())
    sys.stderr.buffer.flush()


def principal() -> int:
    try:
        decisao = decidir(ler_evento(ler_entrada_padrao()))
    except EventoIlegivel as erro:
        decisao = decisao_de_barrar(str(erro))
    if decisao.resultado is Resultado.BARRAR:
        escrever_motivo(decisao.motivo)
        return CODIGO_DE_SAIDA_QUE_BARRA
    return CODIGO_DE_SAIDA_QUE_PASSA


if __name__ == "__main__":
    raise SystemExit(principal())
