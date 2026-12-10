import re

CABECALHO_DE_COOKIE = re.compile(r"\b(?:set-)?cookie\s*:\s*[\w.-]+=\s*[^\s\[]", re.IGNORECASE)
AUTORIZACAO_BASICA = re.compile(r"\bauthorization\s*:\s*basic\s+[A-Za-z0-9+/=]+", re.IGNORECASE)
CHAVE_PRIVADA = re.compile(r"-----BEGIN [A-Z ]*PRIVATE KEY-----")
CHAVE_DA_AWS = re.compile(r"\b(?:AKIA|ASIA)[0-9A-Z]{16}\b")

SEGREDOS_PROIBIDOS = (
    ("cabeçalho de cookie", CABECALHO_DE_COOKIE),
    ("autorização básica", AUTORIZACAO_BASICA),
    ("chave privada", CHAVE_PRIVADA),
    ("chave de acesso da AWS", CHAVE_DA_AWS),
)


def segredos_que_restaram(texto_sanitizado: str) -> list[str]:
    return [nome for nome, padrao in SEGREDOS_PROIBIDOS if padrao.search(texto_sanitizado)]
