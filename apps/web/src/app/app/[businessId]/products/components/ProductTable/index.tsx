import { ButtonLink } from "@/components/ButtonLink";
import { Lines } from "@/components/Lines";
import { Table } from "@/components/Table";
import { actionCell, cellDetail, headCell, rowTitle, wideCell } from "@/components/Table/cell";
import { LowStock } from "../../../components/LowStock";
import { productFacts } from "../../productFacts";
import type { StockedProduct } from "../../stockedProducts";
import { GainText } from "../GainText";

const columns = [
  { name: "Producto", className: "" },
  { name: "Precio", className: "w-[25%]" },
  { name: "Ganancia", className: "w-[23%]" },
  { name: <span className="sr-only">Editar</span>, className: "w-28", align: "right" as const },
];
const darkOnMobile =
  "max-lg:border-transparent max-lg:bg-action max-lg:text-on-action max-lg:hover:bg-action-hover max-lg:hover:text-on-action max-lg:active:bg-action-active";
const detail = `${cellDetail} text-content-muted`;

export function ProductTable({ href, products }: { href: string; products: StockedProduct[] }) {
  return (
    <Table label="Productos" columns={columns} isStacked>
      {products.map((product) => {
        const { materials, suppliers, cost, price, gain } = productFacts(product);

        return (
          <tbody key={product.id}>
            <tr>
              <th scope="row" className={headCell}>
                <span className={rowTitle}>{product.name}</span>
                <span className={`${detail} max-lg:hidden`}>
                  <Lines text={materials} />
                </span>
                <span className={`${detail} max-lg:hidden`}>{suppliers}</span>
                <span className="mt-3 block font-semibold tabular-nums lg:hidden">Precio: {price}</span>
                <span className={`${detail} tabular-nums lg:hidden`}>Te cuesta {cost}</span>
                <span className={`${cellDetail} tabular-nums lg:hidden`}>
                  <GainText gain={gain} />
                </span>
                {product.isCostLate && <span className={detail}>El costo no cuenta las cargas por enviar.</span>}
                {!product.enoughForOne && <LowStock>No alcanza para uno</LowStock>}
              </th>
              <td className={`${wideCell} tabular-nums`}>
                <span className="block font-semibold">{price}</span>
                <span className={detail}>Te cuesta {cost}</span>
              </td>
              <td className={`${wideCell} tabular-nums`}>
                <GainText gain={gain} />
              </td>
              <td className={actionCell}>
                <ButtonLink
                  variant="secondary"
                  mobileIcon="pencil"
                  className={darkOnMobile}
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
