import type { Currency } from "@bloque/api/types";
import { spokenCurrency } from "@/lib/amounts";
import { lowerFirst } from "@/lib/text";
import type { Errors } from "./checkLoad";
import type { LineCost } from "./lineCosts";
import type { Line, Load } from "./load";
import { capital, measureOf, measureWord, packagings } from "./packaging";

export type LineListProps = {
  load: Load;
  costOf: (line: Line) => LineCost;
  errors: Errors;
  editsContent?: boolean;
  onChange: (line: Line, change: Partial<Line>) => void;
  onRemove: (line: Line) => void;
};

export function lineFields({ name, packaging }: Line, currency: Currency) {
  const { one, many } = packagings[packaging];
  const content = `${measureWord(measureOf(packaging))} por ${one}`;
  const price = `Precio por ${one}`;
  const packages = capital(many);
  const of = `de ${lowerFirst(name)}`;

  return {
    content: { caption: content, label: `${content} ${of}` },
    packages: { caption: packages, label: `${packages} ${of}` },
    price: { caption: price, label: `${price} ${of}, ${spokenCurrency[currency]}` },
  };
}
