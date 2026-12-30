import { useIsLoading } from "@/components/Loading/useBones";
import { TextField } from "@/components/TextField";
import type { Search } from "./useSearch";

type SearchFieldProps = Search & { label: string; none: string };

export function SearchField({ label, none, isShown, count, query, setQuery }: SearchFieldProps) {
  const isLoading = useIsLoading();
  if (!isShown) return null;

  return (
    <div role="search" inert={isLoading} className="mb-6">
      <div className="lg:max-w-100">
        <TextField
          type="search"
          label={label}
          autoComplete="off"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>
      <p role="status" className={count === 0 ? "mt-6 text-base/6 text-content-muted" : "sr-only"}>
        {count === 0 ? none : query && `${count} ${count === 1 ? "resultado" : "resultados"}`}
      </p>
    </div>
  );
}
