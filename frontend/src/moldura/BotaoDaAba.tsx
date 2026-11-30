import type { CSSProperties, ReactNode } from "react";
import Icone, { type NomeDoIcone } from "../basicos/Icone.tsx";
import type { Aba } from "../telas/tiposDaTela.ts";

interface Props {
  aba: Aba;
  abaAtual: Aba;
  icone: NomeDoIcone;
  cor: string;
  classeExtra?: string;
  aoTrocarAba: (aba: Aba) => void;
  children: ReactNode;
}

export default function BotaoDaAba({ aba, abaAtual, icone, cor, classeExtra, aoTrocarAba, children }: Props) {
  return (
    <button
      type="button"
      className={classeExtra ? `barra-superior__aba ${classeExtra}` : "barra-superior__aba"}
      style={{ "--cor-da-aba": cor } as CSSProperties}
      aria-current={aba === abaAtual ? "page" : undefined}
      onClick={() => aoTrocarAba(aba)}
    >
      <span className="barra-superior__ponto">
        <Icone nome={icone} />
      </span>
      {children}
    </button>
  );
}
