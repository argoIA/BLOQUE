import { useOutbox } from "../../outbox/useOutbox";
import type { Home } from "../../home";
import { HomeClear } from "../HomeClear";
import { HomeList } from "../HomeList";
import { LastSeen } from "../LastSeen";
import { Outbox } from "../Outbox";
import { PageTitle } from "../PageTitle";

type HomeViewProps = { firstName: string; home: Home; at?: number };

export function HomeView({ firstName, home, at }: HomeViewProps) {
  const { businessId, isCounting } = useOutbox();

  return (
    <>
      <PageTitle>Hola, {firstName}</PageTitle>
      {at !== undefined && <LastSeen at={at} />}
      <Outbox />
      <div className={isCounting && at !== undefined ? "invisible" : ""}>
        {"items" in home ? <HomeList {...home} base={`/app/${businessId}`} /> : <HomeClear {...home} />}
      </div>
    </>
  );
}
