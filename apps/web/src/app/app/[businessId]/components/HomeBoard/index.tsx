"use client";

import type { Product } from "@bloque/api/types";
import { homeForOwner } from "../../home";
import type { StockData } from "../../outbox/projected";
import { useStock } from "../../outbox/useStock";
import type { SentInvitation, TeamMember } from "../../team/team";
import { HomeView } from "../HomeView";

type HomeBoardProps = {
  firstName: string;
  team: { members: TeamMember[]; invitations: SentInvitation[] };
  stock: StockData;
  products: Product[];
};

export function HomeBoard({ firstName, team, stock, products }: HomeBoardProps) {
  const materials = useStock(stock);

  return <HomeView firstName={firstName} home={homeForOwner(team, { materials, products })} at={stock.at} />;
}
