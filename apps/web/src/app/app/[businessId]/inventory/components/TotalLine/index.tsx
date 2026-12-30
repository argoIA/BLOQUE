export function TotalLine({ total, inUsd }: { total: string; inUsd: string | null }) {
  return (
    <div className="tabular-nums">
      <p className="flex justify-between gap-4 text-lg/[26px] font-semibold">
        <span>Total</span>
        <span>{total}</span>
      </p>
      {inUsd && <p className="text-right text-sm/5 text-content-muted">{inUsd}</p>}
    </div>
  );
}
