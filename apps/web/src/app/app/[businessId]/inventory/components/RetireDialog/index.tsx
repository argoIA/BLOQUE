import type { Material } from "@bloque/api/types";
import { ButtonLink } from "@/components/ButtonLink";
import { Button } from "@/components/Button";
import { Dialog } from "@/components/Dialog";
import { money, quantity } from "@/lib/amounts";
import { listed, lowerFirst } from "@/lib/text";
import { ConfirmDialog } from "../../../components/ConfirmDialog";

export type User = { productId: string; name: string } | { orders: string[] };
type RetireDialogProps = {
  material: Material;
  user: User | null;
  businessHref: string;
  pending: boolean;
  failed: boolean;
  onConfirm: () => void;
  onClose: () => void;
};

export function RetireDialog({ material, user, businessHref, failed, ...props }: RetireDialogProps) {
  const { name, stock, stockValue, measure } = material;

  if (user) {
    const isReserved = "orders" in user;

    return (
      <Dialog
        title={isReserved ? "Está apartado para un pedido" : "Todavía lo usa un producto"}
        onClose={props.onClose}
        footer={
          <>
            <ButtonLink
              href={isReserved ? `${businessHref}/orders` : `${businessHref}/products/${user.productId}`}
              className="sm:w-auto sm:px-6"
            >
              {isReserved ? "Ver pedidos" : "Abrir producto"}
            </ButtonLink>
            <Button variant="secondary" size="lg" onClick={props.onClose} className="sm:w-auto sm:px-6">
              Volver al insumo
            </Button>
          </>
        }
      >
        <p className="mt-4 text-base/6 font-semibold">
          {isReserved
            ? `Lo ${user.orders.length === 1 ? "espera el pedido" : "esperan los pedidos"} ${listed(user.orders)}.`
            : `${user.name} lleva ${lowerFirst(name)}.`}
        </p>
        <p className="mt-2 text-base/6 text-content-muted">
          {isReserved
            ? user.orders.length === 1
              ? "Entrégalo o cancélalo primero."
              : "Entrégalos o cancélalos primero."
            : "Cámbiale el insumo o deja de usar ese producto primero."}
        </p>
      </Dialog>
    );
  }

  const left = quantity(Number(stock), measure);
  return (
    <ConfirmDialog
      title={`¿Dejar de usar ${name}?`}
      effect={
        Number(stock) >= 0.005
          ? `${Number(stock) === 1 ? "Te queda" : "Te quedan"} ${left}, que ${Number(stock) === 1 ? "vale" : "valen"} ${money(Number(stockValue))}. Ya no se sumarán a tu inventario.`
          : ""
      }
      rest="Sale de tus listas. Su historial se conserva y lo puedes recuperar cuando quieras."
      confirm={failed ? "Reintentar" : "Dejar de usar"}
      confirming="Guardando…"
      back="Seguir usándolo"
      problem={failed ? { title: "No pudimos guardarlo.", text: "Revisa tu conexión e inténtalo otra vez." } : null}
      {...props}
    />
  );
}
