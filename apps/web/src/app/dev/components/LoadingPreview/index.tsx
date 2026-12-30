import { Loading } from "@/components/Loading";
import { Summary } from "@/components/Summary";
import { TablePreview } from "../TablePreview";

export function LoadingPreview() {
  return (
    <Loading>
      <div className="grid gap-8">
        <TablePreview />
        <Summary rows={[{ name: "Queda", value: "100 kg" }]} />
      </div>
    </Loading>
  );
}
