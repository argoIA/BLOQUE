import { ButtonLink } from "@/components/ButtonLink";
import { Lines } from "@/components/Lines";
import { Table } from "@/components/Table";
import { cell, cellDetail } from "@/components/Table/cell";
import { LowStock } from "../../../components/LowStock";
import { productFacts } from "../../productFacts";
import type { StockedProduct } from "../../stockedProducts";
import { Gain } from "../Gain";

const wideOnly = "hidden min-[87.5rem]:table-cell";
const columns = [
  { name: "Producto", className: "" },
  { name: "Insumos", className: `${wideOnly} w-[16%]` },
  { name: "Proveedor", className: `${wideOnly} w-[16%]` },
  { name: "Te cuesta", className: "w-28", align: "right" as const },
  { name: "Lo vendes a", className: "w-30", align: "right" as const },
  { name: "Ganas", className: "w-40", align: "right" as const },
  { name: <span className="sr-only">Editar</span>, className: "w-26", align: "right" as const },
];
const detail = `${cellDetail} text-content-muted min-[87.5rem]:hidden`;
const amountCell = `${cell} text-right tabular-nums`;

export function ProductTable({ href, products }: { href: string; products: StockedProduct[] }) {
  return (
    <Table label="Productos" columns={columns}>
      {products.map((product) => {
        const { materials, suppliers, cost, price, gain } = productFacts(product);

        return (
          <tbody key={product.id}>
            <tr>
              <th scope="row" className={`${cell} text-left`}>
                <strong className="font-bold">{product.name}</strong>
                <span className={detail}>
                  <Lines text={materials} />
                </span>
                <span className={detail}>{suppliers}</span>
                {product.isCostLate && (
                  <span className="mt-3 block text-sm/5 font-normal text-content-muted">
                    El costo no cuenta las cargas por enviar.
                  </span>
                )}
                {!product.enoughForOne && <LowStock>No alcanza para uno</LowStock>}
              </th>
              <td className={`${cell} ${wideOnly}`}>
                <Lines text={materials} />
              </td>
              <td className={`${cell} ${wideOnly}`}>{suppliers}</td>
              <td className={amountCell}>{cost}</td>
              <td className={amountCell}>{price}</td>
              <td className={`${amountCell} font-semibold!`}>
                <Gain gain={gain} saysLoss />
              </td>
              <td className={`${cell} pl-0! text-right`}>
                <ButtonLink
                  variant="secondary"
                  size="sm"
                  href={`${href}/${product.id}`}
                  aria-label={`Editar ${product.name}`}
                >
                  Editar
                </ButtonLink>
              </td>
            </tr>
          </tbody>
        );
      })}
    </Table>
  );
}
