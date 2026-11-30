import Icone, { type NomeDoIcone } from "../../basicos/Icone.tsx";
import type { RelogioDoReplay } from "../../hooks/usarRelogioDoReplay.ts";

interface Props {
  relogio: RelogioDoReplay;
  duracaoDoReplay: number;
  oQue: string;
  rotuloDaLinhaDoTempo: string;
  textoDoTotal: string;
}

function iconeDoBotao(tocando: boolean, terminou: boolean): NomeDoIcone {
  if (tocando) {
    return "pausar";
  }
  return terminou ? "reiniciar" : "tocar";
}

function rotuloDoBotao(tocando: boolean, terminou: boolean, oQue: string): string {
  if (tocando) {
    return `Pausar ${oQue}`;
  }
  return terminou ? `Reiniciar ${oQue}` : `Tocar ${oQue}`;
}

export default function ControlesDoReplay({ relogio, duracaoDoReplay, oQue, rotuloDaLinhaDoTempo, textoDoTotal }: Props) {
  const terminou = relogio.tempo >= duracaoDoReplay;
  return (
    <div className="replay__controles">
      <button
        type="button"
        className="replay__tocar"
        onClick={relogio.tocando ? relogio.pausar : relogio.tocar}
        aria-label={rotuloDoBotao(relogio.tocando, terminou, oQue)}
      >
        <Icone nome={iconeDoBotao(relogio.tocando, terminou)} tamanho={14} />
      </button>
      <input
        type="range"
        className="replay__linha-do-tempo"
        min={0}
        max={duracaoDoReplay}
        step={10}
        value={relogio.tempo}
        onChange={(evento) => relogio.irPara(Number(evento.target.value))}
        aria-label={rotuloDaLinhaDoTempo}
      />
      <span className="replay__total">{textoDoTotal}</span>
    </div>
  );
}
