import type { OrderLine } from "@bloque/api/types";
import { CellField } from "@/components/CellField";
import { FieldMessage } from "@/components/FieldMessage";
import { listRow, rowTitle } from "@/components/Table/cell";
import { SectionTitle } from "../../../components/SectionTitle";
import type { Errors } from "../../../inventory/checkLoad";
import { keyOf } from "../../orderDraft";

type ReceivedLinesProps = {
  lines: OrderLine[];
  received: Record<string, string>;
  errors: Errors;
  onChange: (productId: string, amount: string) => void;
};

export function ReceivedLines({ lines, received, errors, onChange }: ReceivedLinesProps) {
  return (
    <section>
      <SectionTitle>¿Cuánto recibió?</SectionTitle>
      <ul className="mt-4 rounded-sm bg-surface-subtle p-2 lg:max-w-150">
        {lines.map(({ productId, name, quantity }) => {
          const error = errors[keyOf(productId)];
          const messageId = `received-${productId}`;

          return (
            <li key={productId} className={listRow}>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="min-w-0 wrap-anywhere">
                  <span className={rowTitle}>{name}</span>
                  <span className="mt-2 block text-base/6 text-content-muted">Pidió {quantity}</span>
                </div>
                <div className="w-28">
                  <CellField
                    label={`Cuánto recibió de ${name}. Pidió ${quantity}`}
                    caption="Recibió"
                    inputMode="numeric"
                    maxLength={7}
                    value={received[productId] ?? ""}
                    invalid={Boolean(error)}
                    aria-describedby={error ? messageId : undefined}
                    onChange={(event) => onChange(productId, event.target.value.replace(/\D/g, ""))}
                  />
                </div>
              </div>
              <FieldMessage id={messageId} message={error} error />
            </li>
          );
        })}
      </ul>
      <p className="mt-4 text-base/6 text-content-muted">Lo que no recibió vuelve a estar disponible para vender.</p>
    </section>
  );
}
