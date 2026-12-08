import re
from pathlib import Path
from urllib.parse import unquote

RAIZ_DO_PROJETO = Path(__file__).resolve().parents[2]
ARQUIVOS_OBRIGATORIOS = (
    Path("README.md"),
    Path("docs/guia-de-desenvolvimento.md"),
    Path(".kiro/specs/rastro/requirements.md"),
    Path(".kiro/specs/rastro/design.md"),
    Path(".kiro/specs/rastro/tasks.md"),
    Path(".kiro/specs/rastro/kanban.md"),
)
PASTAS_DE_DOCUMENTACAO = (Path("avaliacao"), Path("docs"), Path(".kiro"))
PREFIXOS_DE_LINK_EXTERNO = ("http://", "https://", "mailto:", "//")
PADRAO_DE_LINK_MARKDOWN = re.compile(r"(?<!!)\[[^\]]+\]\((?P<destino>[^)\n]+)\)")


def arquivos_markdown() -> list[Path]:
    arquivos = [RAIZ_DO_PROJETO / "README.md"]
    for pasta in PASTAS_DE_DOCUMENTACAO:
        arquivos.extend((RAIZ_DO_PROJETO / pasta).rglob("*.md"))
    return sorted(arquivos)


def arquivos_obrigatorios_ausentes() -> list[str]:
    ausentes = []
    for caminho_relativo in ARQUIVOS_OBRIGATORIOS:
        caminho = RAIZ_DO_PROJETO / caminho_relativo
        if not caminho.exists():
            ausentes.append(caminho_relativo.as_posix())
    return ausentes


def destino_do_link(destino: str) -> str:
    texto = destino.strip()
    if texto.startswith("<"):
        fim_do_endereco = texto.find(">")
        if fim_do_endereco >= 0:
            return texto[1:fim_do_endereco]
    partes = texto.split(maxsplit=1)
    if not partes:
        return ""
    return partes[0]


def caminho_de_link_local(arquivo: Path, destino: str) -> Path | None:
    endereco = destino_do_link(destino)
    if not endereco or endereco.startswith("#"):
        return None
    if endereco.startswith(PREFIXOS_DE_LINK_EXTERNO):
        return None

    caminho_sem_fragmento = unquote(endereco.split("#", maxsplit=1)[0])
    if not caminho_sem_fragmento:
        return None
    caminho = Path(caminho_sem_fragmento)
    if caminho.is_absolute():
        return None
    return (arquivo.parent / caminho).resolve()


def nome_do_arquivo(arquivo: Path) -> str:
    if arquivo.is_relative_to(RAIZ_DO_PROJETO):
        return arquivo.relative_to(RAIZ_DO_PROJETO).as_posix()
    return arquivo.as_posix()


def links_locais_inexistentes_no_arquivo(arquivo: Path) -> list[str]:
    inexistentes = []
    texto = arquivo.read_text(encoding="utf-8")
    for correspondencia in PADRAO_DE_LINK_MARKDOWN.finditer(texto):
        destino = correspondencia.group("destino")
        caminho = caminho_de_link_local(arquivo, destino)
        if caminho is None or caminho.exists():
            continue
        inexistentes.append(f"{nome_do_arquivo(arquivo)}: {destino_do_link(destino)}")
    return inexistentes


def links_locais_inexistentes() -> list[str]:
    inexistentes = []
    for arquivo in arquivos_markdown():
        inexistentes.extend(links_locais_inexistentes_no_arquivo(arquivo))
    return inexistentes


def test_documentacao_arquivos_obrigatorios_existem() -> None:
    ausentes = arquivos_obrigatorios_ausentes()

    assert not ausentes, "arquivos obrigatórios ausentes:\n" + "\n".join(ausentes)


def test_documentacao_links_locais_apontam_para_destinos_existentes() -> None:
    inexistentes = links_locais_inexistentes()

    assert not inexistentes, "links locais quebrados:\n" + "\n".join(inexistentes)


def test_documentacao_link_local_inexistente_e_reportado(tmp_path: Path) -> None:
    arquivo = tmp_path / "documento.md"
    arquivo.write_text("[documento](ausente.md)", encoding="utf-8")

    assert links_locais_inexistentes_no_arquivo(arquivo) == [
        f"{arquivo}: ausente.md"
    ]


def test_documentacao_links_externos_nao_dependem_da_rede() -> None:
    arquivo = RAIZ_DO_PROJETO / "README.md"

    assert caminho_de_link_local(arquivo, "https://exemplo.com") is None
    assert caminho_de_link_local(arquivo, "#uma-secao") is None
