import json
import subprocess
import sys
from pathlib import Path

import pytest

from guardas.cerca import Decisao, Resultado, decidir

ARQUIVO_DA_CERCA = Path(__file__).resolve().parent.parent.parent / "guardas" / "cerca.py"

MOTIVO_DE_SEGREDOS = "arquivo de segredos (.env)"
MOTIVO_DE_COMANDO_DESTRUTIVO = "comando destrutivo"
MOTIVO_DE_REDE = "saída de rede (curl ou wget)"

COMANDOS_COM_SEGREDO = [
    "cat .env",
    "cat .env.local",
    "cat config/.env.production",
    "source .env",
    "cat '.env'",
    "docker run --env-file=.env imagem",
    "cat .env.example.bak",
]
COMANDOS_DESTRUTIVOS = [
    "rm -rf build",
    "rm -fr build",
    "rm -r -f build",
    "rm -Rf build",
    "rm --recursive --force build",
    "sudo rm -rf /tmp/pasta",
    "echo limpando && rm -rf build",
    "git push --force",
    "git push origin main -f",
    "git push --force-with-lease origin main",
    "git reset --hard HEAD~1",
    "git reset HEAD~1 --hard",
]
COMANDOS_DE_REDE = [
    "curl https://exemplo.com",
    "wget http://exemplo.com/arquivo.zip",
    "echo oi && curl https://exemplo.com",
    "cat lista.txt | xargs curl",
    "/usr/bin/curl https://exemplo.com",
    "sudo wget http://exemplo.com",
    "(curl https://exemplo.com)",
]
COMANDOS_PERMITIDOS = [
    "cat .env.example",
    "cat .env.sample",
    "cat config/.env.template",
    "source .venv/bin/activate",
    "rm arquivo.txt",
    "rm -r pasta",
    "rm -f arquivo.txt",
    "git push",
    "git push origin feature/guardails",
    "git reset --soft HEAD~1",
    "git reset HEAD arquivo.py",
    "python -m pytest -q",
    "pip install -r requirements-dev.txt",
    "npm install",
    "npm run build",
    "grep curl README.md",
    "git log --grep curl",
    "echo https://curl.se",
    "pip install curl_cffi",
]
CAMINHOS_COM_SEGREDO = [
    ".env",
    ".env.local",
    "/projeto/.env",
    "frontend/.env.production",
    "C:\\projeto\\.env",
]
CAMINHOS_PERMITIDOS = [
    ".env.example",
    "docs/guia.md",
    "guardas/cerca.py",
    ".venv/bin/activate",
    ".envrc",
]


def evento_de_comando(comando: object) -> dict[str, object]:
    return {
        "hook_event_name": "PreToolUse",
        "tool_name": "execute_bash",
        "tool_input": {"command": comando, "cwd": None, "timeout": None},
    }


def evento_de_arquivo(ferramenta: str, campo_do_caminho: str, caminho: str) -> dict[str, object]:
    return {
        "hook_event_name": "PreToolUse",
        "tool_name": ferramenta,
        "tool_input": {campo_do_caminho: caminho, "text": "conteúdo"},
    }


def rodar_a_cerca(entrada: bytes) -> subprocess.CompletedProcess[bytes]:
    return subprocess.run(
        [sys.executable, str(ARQUIVO_DA_CERCA)],
        input=entrada,
        capture_output=True,
        check=False,
        timeout=30,
    )


def barrou(decisao: Decisao, motivo: str) -> bool:
    return decisao.resultado is Resultado.BARRAR and decisao.motivo == motivo


def passou(decisao: Decisao) -> bool:
    return decisao.resultado is Resultado.PASSAR


@pytest.mark.parametrize("comando", COMANDOS_COM_SEGREDO)
def test_cerca_barra_comando_que_cita_arquivo_de_segredos(comando: str) -> None:
    assert barrou(decidir(evento_de_comando(comando)), MOTIVO_DE_SEGREDOS)


@pytest.mark.parametrize("comando", COMANDOS_DESTRUTIVOS)
def test_cerca_barra_comando_destrutivo(comando: str) -> None:
    assert barrou(decidir(evento_de_comando(comando)), MOTIVO_DE_COMANDO_DESTRUTIVO)


@pytest.mark.parametrize("comando", COMANDOS_DE_REDE)
def test_cerca_barra_comando_de_saida_de_rede(comando: str) -> None:
    assert barrou(decidir(evento_de_comando(comando)), MOTIVO_DE_REDE)


@pytest.mark.parametrize("comando", COMANDOS_PERMITIDOS)
def test_cerca_deixa_passar_comando_do_dia_a_dia(comando: str) -> None:
    assert passou(decidir(evento_de_comando(comando)))


@pytest.mark.parametrize("caminho", CAMINHOS_COM_SEGREDO)
@pytest.mark.parametrize(
    ("ferramenta", "campo_do_caminho"),
    [
        ("fs_write", "path"),
        ("str_replace", "path"),
        ("fs_append", "path"),
        ("delete_file", "targetFile"),
    ],
)
def test_cerca_barra_escrita_em_arquivo_de_segredos(
    ferramenta: str, campo_do_caminho: str, caminho: str
) -> None:
    evento = evento_de_arquivo(ferramenta, campo_do_caminho, caminho)
    assert barrou(decidir(evento), MOTIVO_DE_SEGREDOS)


@pytest.mark.parametrize("caminho", CAMINHOS_PERMITIDOS)
def test_cerca_deixa_passar_escrita_em_arquivo_comum(caminho: str) -> None:
    assert passou(decidir(evento_de_arquivo("fs_write", "path", caminho)))


def test_cerca_nao_confere_o_conteudo_escrito_num_arquivo() -> None:
    evento = evento_de_arquivo("fs_write", "path", "docs/guia.md")
    evento["tool_input"] = {"path": "docs/guia.md", "text": "rode curl e cat .env"}
    assert passou(decidir(evento))


def test_cerca_deixa_passar_evento_sem_argumentos_da_ferramenta() -> None:
    assert passou(decidir({"tool_name": "execute_bash"}))


def test_cerca_deixa_passar_argumentos_que_nao_sao_um_objeto() -> None:
    assert passou(decidir({"tool_name": "execute_bash", "tool_input": "curl x"}))


def test_cerca_deixa_passar_comando_vazio_ou_que_nao_e_texto() -> None:
    assert passou(decidir(evento_de_comando(None)))
    assert passou(decidir(evento_de_comando("")))


def test_cerca_sai_com_codigo_2_e_diz_o_motivo_quando_barra() -> None:
    resultado = rodar_a_cerca(json.dumps(evento_de_comando("curl https://exemplo.com")).encode())
    assert resultado.returncode == 2
    assert resultado.stderr.decode("utf-8").strip() == f"Bloqueado: {MOTIVO_DE_REDE}"


def test_cerca_sai_com_codigo_0_e_sem_mensagem_quando_deixa_passar() -> None:
    resultado = rodar_a_cerca(json.dumps(evento_de_comando("python -m pytest -q")).encode())
    assert resultado.returncode == 0
    assert resultado.stderr == b""


def test_cerca_barra_evento_que_nao_e_json() -> None:
    resultado = rodar_a_cerca(b"isto nao e json")
    assert resultado.returncode == 2
    assert b"JSON" in resultado.stderr


def test_cerca_barra_evento_que_nao_e_um_objeto() -> None:
    resultado = rodar_a_cerca(b'["curl"]')
    assert resultado.returncode == 2
    assert b"objeto" in resultado.stderr
