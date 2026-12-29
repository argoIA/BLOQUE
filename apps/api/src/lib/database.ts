import { explainError } from "./businessError.ts";
import { camelKeys, parseExact, trimDecimal } from "./exactJson.ts";
import type { Session } from "./session.ts";
import { supabaseFor } from "./supabase.ts";

export type Columns = Record<string, "plain" | "decimal" | "json">;
type Row = Record<string, unknown>;

const readers = {
  plain: (value: unknown) => value,
  decimal: (value: unknown) => (typeof value === "string" ? trimDecimal(value) : value),
  json: (value: unknown) => (typeof value === "string" ? parseExact(value) : value),
};

export async function readRows<Result>(
  { token }: Session,
  name: string,
  args: Row,
  columns: Columns,
): Promise<Result[]> {
  const wanted = Object.entries(columns);
  const { data, error } = await supabaseFor(token)
    .rpc(name, args)
    .select(wanted.map(([column, kind]) => (kind === "plain" ? column : `${column}::text`)).join(", "));

  if (error) throw explainError(error);
  return (data as unknown as Row[]).map(
    (row) => camelKeys(Object.fromEntries(wanted.map(([key, kind]) => [key, readers[kind](row[key])]))) as Result,
  );
}

export async function change<Result = number>({ token }: Session, name: string, args: Row): Promise<Result> {
  const { data, error } = await supabaseFor(token).rpc(name, args);
  if (error) throw explainError(error);
  return camelKeys(data) as Result;
}
