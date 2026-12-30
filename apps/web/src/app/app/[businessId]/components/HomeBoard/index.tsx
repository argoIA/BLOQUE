import type { Home } from "../../home";
import { HomeClear } from "../HomeClear";
import { HomeList } from "../HomeList";
import { Outbox } from "../Outbox";
import { PageTitle } from "../PageTitle";

type HomeBoardProps = { businessId: string; firstName: string; home: Home };

export function HomeBoard({ businessId, firstName, home }: HomeBoardProps) {
  return (
    <>
      <PageTitle>Hola, {firstName}</PageTitle>
      <Outbox />
      {"items" in home ? <HomeList {...home} base={`/app/${businessId}`} /> : <HomeClear {...home} />}
    </>
  );
}
