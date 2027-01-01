import { card, Column, Columns } from "@/components/Columns";
import { State } from "../State";

export function ColumnsPreview() {
  return (
    <State name="default, empty">
      <Columns>
        <Column title="Por entregar" count={2} empty="Ninguno.">
          <li className={card}>Supermercado El Ávila</li>
          <li className={card}>Mercado La Colina</li>
        </Column>
        <Column title="Por cobrar" count={1} note="$200,00" empty="Ninguno.">
          <li className={card}>Restaurante Doña Flor</li>
        </Column>
        <Column title="Pagados" count={0} empty="Ninguno.">
          {null}
        </Column>
      </Columns>
    </State>
  );
}
