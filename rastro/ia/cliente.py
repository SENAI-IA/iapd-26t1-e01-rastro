import time
from dataclasses import dataclass

from rastro.ia.barreira_de_segredos import segredos_que_restaram
from rastro.ia.provedor import FalhaDoProvedor, ProvedorDeIA
from rastro.ia.sanitizacao import sanitizar

ENTRADA_BARRADA = "[não enviada]"


@dataclass(frozen=True)
class ChamadaDaIA:
    etapa: str
    provedor: str
    entrada: str
    resposta: str
    duracao_s: float
    tokens: int | None
    sucesso: bool
    creditos: float | None = None


class ClienteDeIA:
    def __init__(self, provedor: ProvedorDeIA) -> None:
        self.provedor = provedor
        self.chamadas: list[ChamadaDaIA] = []

    def perguntar(self, etapa: str, prompt: str) -> str | None:
        entrada = sanitizar(prompt)
        segredos = segredos_que_restaram(entrada)
        if segredos:
            self.registrar_envio_barrado(etapa, segredos)
            return None
        inicio = time.perf_counter()
        try:
            resposta = self.provedor.executar(entrada)
        except FalhaDoProvedor as falha:
            self.registrar(
                etapa=etapa,
                entrada=entrada,
                resposta=falha.motivo,
                duracao_em_segundos=segundos_desde(inicio),
                tokens=None,
                creditos=None,
                sucesso=False,
            )
            return None
        duracao_em_segundos = segundos_desde(inicio)
        self.registrar(
            etapa=etapa,
            entrada=entrada,
            resposta=sanitizar(resposta.texto),
            duracao_em_segundos=duracao_em_segundos,
            tokens=resposta.tokens,
            creditos=resposta.creditos,
            sucesso=True,
        )
        return resposta.texto

    def registrar_envio_barrado(self, etapa: str, segredos: list[str]) -> None:
        self.registrar(
            etapa=etapa,
            entrada=ENTRADA_BARRADA,
            resposta="envio barrado: sobrou " + ", ".join(segredos) + " depois da sanitização",
            duracao_em_segundos=0.0,
            tokens=None,
            creditos=None,
            sucesso=False,
        )

    def registrar(
        self,
        etapa: str,
        entrada: str,
        resposta: str,
        duracao_em_segundos: float,
        tokens: int | None,
        creditos: float | None,
        sucesso: bool,
    ) -> None:
        chamada = ChamadaDaIA(
            etapa,
            self.provedor.nome,
            entrada,
            resposta,
            duracao_em_segundos,
            tokens,
            sucesso,
            creditos,
        )
        self.chamadas.append(chamada)


def segundos_desde(inicio: float) -> float:
    return round(time.perf_counter() - inicio, 1)
