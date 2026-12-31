"use client";

import type { Material } from "@bloque/api/types";
import { useState } from "react";
import { Button } from "@/components/Button";
import { DecimalField } from "@/components/DecimalField";
import { InlineMessage } from "@/components/InlineMessage";
import { TextField } from "@/components/TextField";
import { typedNumber } from "@/lib/amounts";
import { parseDecimal } from "@/lib/parseDecimal";
import { BottomBar } from "../../../components/BottomBar";
import { InnerView } from "../../../components/InnerView";
import { measureWord } from "../../packaging";
import { useErrors } from "../../useErrors";
import { useMaterialEdit } from "../../useMaterialEdit";
import { RetireDialog, type User } from "../RetireDialog";

type MaterialFormProps = {
  businessId: string;
  home: string;
  productsHref: string;
  material: Material;
  user: User | null;
};

export function MaterialForm({ businessId, home, productsHref, material, user }: MaterialFormProps) {
  const { id, measure, lowStockAt } = material;
  const back = `${home}/${id}`;
  const savedLowAt = lowStockAt === null ? "" : typedNumber(lowStockAt);
  const [name, setName] = useState(material.name);
  const [lowAt, setLowAt] = useState(savedLowAt);
  const [isAsking, setIsAsking] = useState(false);
  const [usedBy, setUsedBy] = useState(user);
  const { errors, problem, show, clear } = useErrors();
  const { isSaving, isRetiring, hasFailedSaving, hasFailedRetiring, forget, save, retire } = useMaterialEdit({
    businessId,
    home,
    material,
    onProblem: show,
    onInUse: setUsedBy,
  });

  function submit() {
    const limit = lowAt.trim() === "" ? null : parseDecimal(lowAt);
    const found = {
      ...(!name.trim() && { name: "Escribe el nombre del insumo." }),
      ...(limit === undefined && { lowAt: "Escribe un número o déjalo vacío." }),
    };
    if (limit === undefined || Object.keys(found).length > 0) return show(found);
    save({ name: name.trim(), lowStockAt: limit });
  }

  const saveButton = (
    <Button type="submit" loading={isSaving}>
      {isSaving ? "Guardando…" : "Guardar cambios"}
    </Button>
  );

  return (
    <InnerView title="Editar insumo" back={back} isDirty={name !== material.name || lowAt !== savedLowAt}>
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
        className="flex grow flex-col lg:max-w-100"
      >
        <div className="flex flex-col gap-7 pb-10 lg:pb-0">
          <TextField
            label="Nombre del insumo"
            autoComplete="off"
            autoCapitalize="sentences"
            maxLength={120}
            value={name}
            error={errors.name}
            onChange={(event) => {
              clear("name");
              setName(event.target.value);
            }}
          />
          <DecimalField
            label={`Avísame cuando queden (${measureWord(measure).toLowerCase()})`}
            hint="Si lo dejas vacío, te avisa cuando quede la quinta parte de lo que cargaste."
            value={lowAt}
            error={errors.lowAt}
            onChange={(event) => {
              clear("lowAt");
              setLowAt(event.target.value);
            }}
          />
          {(problem || hasFailedSaving) && (
            <InlineMessage tone="error">
              {problem ?? "No pudimos guardarlo. Lo que escribiste sigue aquí. Inténtalo otra vez."}
            </InlineMessage>
          )}
          <div className="flex flex-col gap-4">
            <div className="hidden lg:block">{saveButton}</div>
            <Button variant="secondary" size="lg" disabled={isSaving} onClick={() => setIsAsking(true)}>
              Dejar de usar
            </Button>
          </div>
        </div>
        <BottomBar>{saveButton}</BottomBar>
      </form>
      {isAsking && (
        <RetireDialog
          material={material}
          user={usedBy}
          productsHref={productsHref}
          pending={isRetiring}
          failed={hasFailedRetiring}
          onConfirm={retire}
          onClose={() => {
            setIsAsking(false);
            forget();
          }}
        />
      )}
    </InnerView>
  );
}
