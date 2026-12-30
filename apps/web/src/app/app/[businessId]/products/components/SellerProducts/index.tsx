"use client";

import type { SellerProduct } from "@bloque/api/types";
import { Table } from "@/components/Table";
import { cell } from "@/components/Table/cell";
import { money } from "@/lib/amounts";
import { LastSeen } from "../../../components/LastSeen";
import { LowStock } from "../../../components/LowStock";
import { PageTitle } from "../../../components/PageTitle";
import { SearchField } from "../../../components/SearchField";
import { useSearch } from "../../../components/SearchField/useSearch";

const columns = [
  { name: "Producto", className: "w-[65%]" },
  { name: "Precio", className: "w-[35%]", align: "right" as const },
];

export function SellerProducts({ products, at }: { products: SellerProduct[]; at: number }) {
  const { found, ...search } = useSearch(products);

  return (
    <>
      <PageTitle>Productos</PageTitle>
      <p className="mt-2 text-base/6 text-content-muted">Lo que vendes y a qué precio.</p>
      <LastSeen at={at} />
      <div className="mt-8 lg:mt-10 lg:max-w-160">
        <SearchField {...search} label="Buscar producto" none="No hay ningún producto con ese nombre." />
        {products.length === 0 && (
          <p className="rounded-sm bg-surface-muted p-6 text-base/6">
            Todavía no hay productos. Los verás aquí cuando un dueño los cree.
          </p>
        )}
        {found.length > 0 && (
          <Table label="Productos" columns={columns}>
            {found.map(({ id, name, price, enoughForOne }) => (
              <tbody key={id}>
                <tr>
                  <th scope="row" className={`${cell} text-left`}>
                    <strong className="font-bold">{name}</strong>
                    {!enoughForOne && <LowStock>No alcanza para uno</LowStock>}
                  </th>
                  <td className={`${cell} text-right tabular-nums`}>{money(Number(price))}</td>
                </tr>
              </tbody>
            ))}
          </Table>
        )}
      </div>
    </>
  );
}
