import pytest

from rastro.ia.barreira_de_segredos import segredos_que_restaram
from rastro.ia.cliente import ENTRADA_BARRADA, ClienteDeIA
from rastro.ia.provedor import RespostaDoProvedor
from tests.dubles import ProvedorFalso


@pytest.mark.parametrize(
    "texto, segredo",
    [
        ("Cookie: sessao=abc123", "cabeçalho de cookie"),
        ("set-cookie: id=7; HttpOnly", "cabeçalho de cookie"),
        ("Authorization: Basic dXN1YXJpbzpzZW5oYQ==", "autorização básica"),
        ("-----BEGIN RSA PRIVATE KEY-----\nMIIE", "chave privada"),
        ("aws = 'AKIAIOSFODNN7EXAMPLE'", "chave de acesso da AWS"),
    ],
)
def test_segredo_que_a_sanitizacao_nao_pega_e_apontado(texto: str, segredo: str) -> None:
    assert segredos_que_restaram(texto) == [segredo]


def test_trecho_de_bundle_comum_passa() -> None:
    trecho = 'document.cookie = "tema=" + tema; // le o cookie de tema'
    assert segredos_que_restaram(trecho) == []


def test_envio_com_segredo_nao_chega_ao_provedor_e_fica_registrado() -> None:
    provedor = ProvedorFalso([RespostaDoProvedor("{}", tokens=1)])
    cliente = ClienteDeIA(provedor)

    resposta = cliente.perguntar("identificar_bibliotecas", "Cookie: sessao=abc123")

    assert resposta is None
    assert provedor.prompts == []
    [chamada] = cliente.chamadas
    assert chamada.sucesso is False
    assert chamada.entrada == ENTRADA_BARRADA
    assert "abc123" not in chamada.resposta
    assert "cabeçalho de cookie" in chamada.resposta
