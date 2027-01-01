import { Table } from "@/components/Table";
import { cell, cellDetail, headCell, rowTitle, wideCell } from "@/components/Table/cell";
import { money } from "@/lib/amounts";
import { SectionTitle } from "../../../components/SectionTitle";

export type OrderProduct = { id: string; name: string; price: string; quantity: number; asked?: number; total: number };

const columns = [
  { name: "Producto", className: "" },
  { name: "Cantidad", className: "w-[22%]", align: "right" as const },
  { name: "Total", className: "w-[22%]", align: "right" as const },
];

export function OrderProducts({ products }: { products: OrderProduct[] }) {
  return (
    <section>
      <SectionTitle>Productos</SectionTitle>
      <div className="mt-4">
        <Table label="Productos del pedido" columns={columns} isStacked>
          {products.map(({ id, name, price, quantity, asked = quantity, total }) => (
            <tbody key={id}>
              <tr>
                <th scope="row" className={headCell}>
                  <span className={rowTitle}>{name}</span>
                  <span className={`${cellDetail} text-content-muted`}>{money(Number(price))} por unidad</span>
                  <span className={`${cellDetail} lg:hidden`}>Cantidad: {quantity}</span>
                  {asked !== quantity && (
                    <span className={`${cellDetail} text-content-muted lg:hidden`}>Pidió {asked}</span>
                  )}
                </th>
                <td className={`${wideCell} text-right tabular-nums`}>
                  {quantity}
                  {asked !== quantity && (
                    <span className="mt-1 block text-[15px]/5 text-content-muted">Pidió {asked}</span>
                  )}
                </td>
                <td className={`${cell} text-right font-semibold! whitespace-nowrap tabular-nums`}>{money(total)}</td>
              </tr>
            </tbody>
          ))}
        </Table>
      </div>
    </section>
  );
}
