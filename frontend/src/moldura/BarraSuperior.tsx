import type { CSSProperties } from "react";
import AcoesDaBarra from "./AcoesDaBarra.tsx";
import BotaoDaAba from "./BotaoDaAba.tsx";
import Icone from "../basicos/Icone.tsx";
import type { Relatorio, ResultadoDoPentest } from "../relatorio/tiposDoRelatorio.ts";
import type { Aba, Tema } from "../telas/tiposDaTela.ts";
import "./BarraSuperior.css";

const COR_DA_ABA: Record<Aba, string> = {
  painel: "var(--cor-destaque)",
  pentest: "var(--cor-ativa)",
  "como-usar": "var(--cor-texto-suave)",
};

interface Props {
  tema: Tema;
  abaAtual: Aba;
  aoTrocarTema: () => void;
  aoTrocarAba: (aba: Aba) => void;
  aoAbrirTour: (() => void) | null;
  relatorio: Relatorio | null;
  pentestAvulso: ResultadoDoPentest | null;
}

export default function BarraSuperior({ tema, abaAtual, aoTrocarTema, aoTrocarAba, aoAbrirTour, relatorio, pentestAvulso }: Props) {
  const temPentest = relatorio?.pentest != null || pentestAvulso !== null;
  return (
    <header className="barra-superior" style={{ "--cor-da-aba-atual": COR_DA_ABA[abaAtual] } as CSSProperties}>
      <span key={abaAtual} className="barra-superior__linha" aria-hidden="true" />
      <div className="barra-superior__conteudo">
        <span className="barra-superior__marca">
          <Icone nome="logo" tamanho={24} />
          rastro
        </span>
        <nav className="barra-superior__abas" aria-label="Telas do relatório">
          {pentestAvulso === null && (
            <BotaoDaAba aba="painel" abaAtual={abaAtual} icone="painel" cor={COR_DA_ABA.painel} aoTrocarAba={aoTrocarAba}>
              Painel
            </BotaoDaAba>
          )}
          {temPentest && (
            <BotaoDaAba
              aba="pentest"
              abaAtual={abaAtual}
              icone="lupa"
              cor={COR_DA_ABA.pentest}
              classeExtra="barra-superior__aba--seguranca-ativa"
              aoTrocarAba={aoTrocarAba}
            >
              Segurança ativa
            </BotaoDaAba>
          )}
          <BotaoDaAba aba="como-usar" abaAtual={abaAtual} icone="livro" cor={COR_DA_ABA["como-usar"]} aoTrocarAba={aoTrocarAba}>
            Como usar
          </BotaoDaAba>
        </nav>
        <AcoesDaBarra
          tema={tema}
          aoTrocarTema={aoTrocarTema}
          aoAbrirTour={aoAbrirTour}
          relatorio={relatorio}
          pentestAvulso={pentestAvulso}
        />
      </div>
    </header>
  );
}
