import re
from dataclasses import dataclass
from pathlib import Path

RAIZ_DO_PROJETO = Path(__file__).resolve().parents[2]
CAMINHO_DAS_TASKS = RAIZ_DO_PROJETO / ".kiro/specs/rastro/tasks.md"
CAMINHO_DO_KANBAN = RAIZ_DO_PROJETO / ".kiro/specs/rastro/kanban.md"
CAMINHO_DOS_REQUISITOS = RAIZ_DO_PROJETO / ".kiro/specs/rastro/requirements.md"
CAMPOS_OBRIGATORIOS_DA_TASK = (
    "Entrega",
    "Aceite",
    "Arquivos",
    "Teste",
    "Requisito",
    "Revisão",
)
PADRAO_DA_TASK = re.compile(
    r"^- \[[ x]\] \*\*(?P<identificador>T\d+) (?P<titulo>[^*\n]+)\*\*",
    re.MULTILINE,
)
PADRAO_DO_CARTAO_DO_KANBAN = re.compile(
    r"^- \[[ x]\] \*\*(?P<identificador>T\d+)\*\* ", re.MULTILINE
)
PADRAO_DO_CAMPO_DA_TASK = re.compile(
    r"^  - (?P<nome>Entrega|Aceite|Arquivos|Teste|Requisito|Revisão):(?P<valor>.*)$",
    re.MULTILINE,
)
PADRAO_DO_REQUISITO = re.compile(r"^#{2,3} (?P<identificador>R\d+[A-Z]?)\b", re.MULTILINE)
PADRAO_DA_REFERENCIA_A_REQUISITO = re.compile(
    r"\b(?P<identificador>R\d+[A-Z]?)(?:\.\d+)?\b"
)


@dataclass(frozen=True)
class BlocoDaTask:
    identificador: str
    conteudo: str


def blocos_das_tasks(texto: str) -> list[BlocoDaTask]:
    marcadores = list(PADRAO_DA_TASK.finditer(texto))
    blocos = []
    for indice, marcador in enumerate(marcadores):
        inicio_do_bloco = marcador.start()
        fim_do_bloco = fim_do_bloco_da_task(marcadores, indice, len(texto))
        blocos.append(
            BlocoDaTask(
                marcador.group("identificador"),
                texto[inicio_do_bloco:fim_do_bloco],
            )
        )
    return blocos


def fim_do_bloco_da_task(
    marcadores: list[re.Match[str]], indice: int, tamanho_do_texto: int
) -> int:
    proximo_indice = indice + 1
    if proximo_indice == len(marcadores):
        return tamanho_do_texto
    return marcadores[proximo_indice].start()


def campos_da_task(bloco: BlocoDaTask) -> dict[str, str]:
    campos = {}
    for correspondencia in PADRAO_DO_CAMPO_DA_TASK.finditer(bloco.conteudo):
        campos[correspondencia.group("nome")] = correspondencia.group("valor").strip()
    return campos


def campos_ausentes_da_task(bloco: BlocoDaTask) -> list[str]:
    campos = campos_da_task(bloco)
    ausentes = []
    for campo in CAMPOS_OBRIGATORIOS_DA_TASK:
        if not campos.get(campo):
            ausentes.append(campo)
    return ausentes


def tasks_com_campos_ausentes(texto: str) -> list[str]:
    problemas = []
    for bloco in blocos_das_tasks(texto):
        campos_ausentes = campos_ausentes_da_task(bloco)
        if campos_ausentes:
            problemas.append(f"{bloco.identificador}: {', '.join(campos_ausentes)}")
    return problemas


def numero_do_identificador(identificador: str) -> int:
    return int(identificador[1:])


def ids_das_tasks(texto: str) -> set[str]:
    return {bloco.identificador for bloco in blocos_das_tasks(texto)}


def ids_dos_cartoes_do_kanban(texto: str) -> set[str]:
    return set(PADRAO_DO_CARTAO_DO_KANBAN.findall(texto))


def ids_de_tasks_fora_do_kanban() -> list[str]:
    texto_das_tasks = CAMINHO_DAS_TASKS.read_text(encoding="utf-8")
    texto_do_kanban = CAMINHO_DO_KANBAN.read_text(encoding="utf-8")
    ids_fora_do_kanban = ids_das_tasks(texto_das_tasks) - ids_dos_cartoes_do_kanban(
        texto_do_kanban
    )
    return sorted(ids_fora_do_kanban, key=numero_do_identificador)


def ids_de_cartoes_fora_das_tasks() -> list[str]:
    texto_das_tasks = CAMINHO_DAS_TASKS.read_text(encoding="utf-8")
    texto_do_kanban = CAMINHO_DO_KANBAN.read_text(encoding="utf-8")
    ids_fora_das_tasks = ids_dos_cartoes_do_kanban(texto_do_kanban) - ids_das_tasks(
        texto_das_tasks
    )
    return sorted(ids_fora_das_tasks, key=numero_do_identificador)


def ids_dos_requisitos(texto: str) -> set[str]:
    return set(PADRAO_DO_REQUISITO.findall(texto))


def referencias_de_requisitos(texto: str) -> set[str]:
    referencias = set()
    for correspondencia in PADRAO_DA_REFERENCIA_A_REQUISITO.finditer(texto):
        referencias.add(correspondencia.group("identificador"))
    return referencias


def referencias_de_requisitos_inexistentes() -> list[str]:
    texto_das_tasks = CAMINHO_DAS_TASKS.read_text(encoding="utf-8")
    texto_dos_requisitos = CAMINHO_DOS_REQUISITOS.read_text(encoding="utf-8")
    referencias = referencias_de_requisitos(texto_das_tasks)
    requisitos = ids_dos_requisitos(texto_dos_requisitos)
    return sorted(referencias - requisitos, key=numero_do_identificador)


def test_documentacao_tasks_tem_campos_obrigatorios() -> None:
    texto_das_tasks = CAMINHO_DAS_TASKS.read_text(encoding="utf-8")
    problemas = tasks_com_campos_ausentes(texto_das_tasks)

    assert not problemas, "tasks sem campos obrigatórios:\n" + "\n".join(problemas)


def test_documentacao_toda_task_aparece_no_kanban() -> None:
    tasks_ausentes = ids_de_tasks_fora_do_kanban()
    cartoes_ausentes = ids_de_cartoes_fora_das_tasks()
    problemas = []
    if tasks_ausentes:
        problemas.append("tasks sem cartão: " + ", ".join(tasks_ausentes))
    if cartoes_ausentes:
        problemas.append("cartões sem task: " + ", ".join(cartoes_ausentes))

    assert not problemas, "inconsistência entre tasks e kanban:\n" + "\n".join(problemas)


def test_documentacao_referencias_de_requisitos_existem() -> None:
    referencias_inexistentes = referencias_de_requisitos_inexistentes()

    assert not referencias_inexistentes, (
        "requisitos referenciados pelas tasks não existem: "
        + ", ".join(referencias_inexistentes)
    )


def test_documentacao_task_sem_campo_obrigatorio_e_reportada() -> None:
    texto = """- [ ] **T99 Task de teste**
  - Entrega: uma entrega
  - Aceite: um aceite
  - Arquivos: um arquivo
  - Teste: um teste
  - Requisito: um requisito
"""

    assert tasks_com_campos_ausentes(texto) == ["T99: Revisão"]
