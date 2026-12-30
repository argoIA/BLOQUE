import { ButtonLink } from "@/components/ButtonLink";
import { Lines } from "@/components/Lines";
import { useBones } from "@/components/Loading/useBones";
import { LowStock } from "../../../components/LowStock";
import { productFacts } from "../../productFacts";
import type { StockedProduct } from "../../stockedProducts";
import { Gain } from "../Gain";

const term = "mb-2 text-sm/5 text-content-muted";
const amount = "text-lg/[26px] font-semibold";

export function ProductCards({ href, products }: { href: string; products: StockedProduct[] }) {
  const bones = useBones();
  return (
    <ul {...bones} className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,18.75rem),1fr))] gap-6">
      {products.map((product) => {
        const { materials, suppliers, cost, price, gain } = productFacts(product);

        return (
          <li key={product.id} className="flex min-w-0 flex-col rounded-sm border border-line px-5 py-8">
            <div className="flex items-start justify-between gap-3">
              <h2 className="mt-[11px] min-w-0 text-lg/[26px] font-bold wrap-anywhere">{product.name}</h2>
              <ButtonLink
                variant="secondary"
                mobileIcon="pencil"
                href={`${href}/${product.id}`}
                aria-label={`Editar ${product.name}`}
              >
                Editar
              </ButtonLink>
            </div>
            {product.isCostLate && (
              <span className="mt-3 block text-sm/5 font-normal text-content-muted">
                El costo no cuenta las cargas por enviar.
              </span>
            )}
            {!product.enoughForOne && <LowStock>No alcanza para uno</LowStock>}
            <dl className="my-7 grid grid-cols-2 gap-3 gap-y-6 text-base/6 wrap-anywhere">
              <div>
                <dt className={term}>Insumos</dt>
                <dd>
                  <Lines text={materials} />
                </dd>
              </div>
              <div>
                <dt className={term}>Proveedor</dt>
                <dd>{suppliers}</dd>
              </div>
            </dl>
            <dl className="mt-auto flex flex-wrap justify-between gap-3 border-t border-line pt-7 tabular-nums">
              <div>
                <dt className={term}>Te cuesta</dt>
                <dd className={amount}>{cost}</dd>
              </div>
              <div>
                <dt className={term}>Lo vendes a</dt>
                <dd className={amount}>{price}</dd>
              </div>
              <div>
                <dt className={term}>{gain !== null && gain <= -0.005 ? "Pierdes" : "Ganas"}</dt>
                <dd className={amount}>
                  <Gain gain={gain} />
                </dd>
              </div>
            </dl>
          </li>
        );
      })}
    </ul>
  );
}
