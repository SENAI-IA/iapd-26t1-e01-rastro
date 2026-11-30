import { comPlural } from "../formatacao/formato.ts";

interface Props {
  enderecos: number;
  protecoes: number;
  faltaram: number;
  emTodos: number;
}

export default function MancheteDoMapa({ enderecos, protecoes, faltaram, emTodos }: Props) {
  const ondeOlhou = `Em ${comPlural(enderecos, "endereço", "endereços")}`;
  if (faltaram === 0) {
    return (
      <>
        {ondeOlhou}, as {protecoes} proteções conferidas <strong className="mapa-das-protecoes__numero--bom">estavam em ordem</strong>.
      </>
    );
  }
  const quantas = faltaram === 1 ? `1 de ${protecoes} proteções faltou` : `${faltaram} de ${protecoes} proteções faltaram`;
  return (
    <>
      {ondeOlhou}, <strong className="mapa-das-protecoes__numero--alerta">{quantas}</strong>
      {emTodos > 0 && <>; {emTodos === 1 ? "1 falta" : `${emTodos} faltam`} no site inteiro</>}.
    </>
  );
}
