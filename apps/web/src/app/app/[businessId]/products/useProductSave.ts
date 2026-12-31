import type { Product } from "@bloque/api/types";
import { useState } from "react";
import { outdatedMessage, type Message } from "../notice";
import { statusMessage } from "../statusMessage";
import { useOutbox } from "../outbox/useOutbox";
import { useAction } from "../useAction";
import { useLeave } from "../useLeave";
import { hasChanged, type ProductDraft, toContent } from "./product";
import { changeProductStatus, saveProduct } from "./productActions";

type ProductSaveProps = {
  businessId: string;
  home: string;
  product: Product | null;
  fixing: string | undefined;
  onCreated: () => void;
  onProblem: (errors: Partial<Record<string, string>>, problem: string | null) => void;
};

const alreadySaved: Message = {
  tone: "info",
  title: "Este producto ya se había guardado.",
  text: "Se guardó antes de tu último cambio. Si no está bien, edítalo aquí.",
};

const takenName = (details: unknown) =>
  (details as { status: string }).status === "archived"
    ? "Ya tienes un producto con ese nombre entre los que ya no vendes."
    : "Ya tienes un producto con ese nombre.";

const createdMessage = (name: string): Message => ({
  tone: "success",
  title: "Producto creado.",
  text: `${name} ya está en tu lista.`,
});

const updatedMessage = (name: string): Message => ({
  tone: "success",
  title: "Producto actualizado.",
  text: `Los cambios de ${name} ya están guardados.`,
});

export function useProductSave({ businessId, home, product, fixing, onCreated, onProblem }: ProductSaveProps) {
  const { save } = useOutbox();
  const goTo = useLeave();
  const [newId] = useState(() => fixing ?? crypto.randomUUID());
  const [isRetiring, setIsRetiring] = useState(false);
  const { run, failed, pending } = useAction({
    onOutdated: () => goTo(home, [outdatedMessage]),
    onRefused: ({ code, details }) => {
      if (code === "id_reused") {
        onCreated();
        return goTo(home, [alreadySaved]);
      }
      if (code === "name_taken") return onProblem({ name: takenName(details) }, null);
      if (code === "material_archived") return onProblem({}, "Dejaste de usar uno de estos insumos. Elige otro.");
      onProblem({}, "Revisa los datos e inténtalo otra vez.");
    },
  });

  return {
    isSaving: pending && !isRetiring,
    isRetiring: pending && isRetiring,
    hasFailedSaving: failed && !isRetiring,
    hasFailedRetiring: failed && isRetiring,
    forget: () => setIsRetiring(false),
    save(draft: ProductDraft) {
      const content = toContent(draft);
      setIsRetiring(false);
      if (!product) {
        const creation = { kind: "product" as const, content: { id: newId, ...content }, draft };
        return run(
          () => save(content.name, creation),
          (receipt) => {
            onCreated();
            goTo(home, receipt ? [createdMessage(content.name)] : []);
          },
        );
      }
      if (!hasChanged(draft, product)) return goTo(home, []);
      run(
        () => saveProduct(businessId, product.id, { version: product.version, ...content }),
        () => goTo(home, [updatedMessage(content.name)]),
      );
    },
    retire({ id, name, version }: Product) {
      setIsRetiring(true);
      run(
        () => changeProductStatus(businessId, id, { version, status: "archived" }),
        (next) => goTo(home, [statusMessage({ kind: "product-status", id, name, version: next, status: "archived" })]),
      );
    },
  };
}
