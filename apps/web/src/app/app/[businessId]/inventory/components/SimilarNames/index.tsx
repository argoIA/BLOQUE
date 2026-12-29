import type { Material } from "@bloque/api/types";
import { Button } from "@/components/Button";
import { similarTo } from "../../similarTo";

type SimilarNamesProps = { name: string; materials: Material[]; onUse: (material: Material) => void };

export function SimilarNames({ name, materials, onUse }: SimilarNamesProps) {
  const similar = similarTo(name, materials);

  return (
    <div aria-live="polite" className="empty:hidden">
      {similar.length > 0 && (
        <div className="-mt-3 rounded-sm bg-surface-subtle p-5 text-[15px]/[22px]">
          <p>¿Es uno de los que ya tienes?</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {similar.map((material) => (
              <Button key={material.id} variant="secondary" onClick={() => onUse(material)}>
                {`Usar ${material.name}`}
              </Button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
