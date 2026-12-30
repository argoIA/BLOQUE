"use client";

import { homeForSeller } from "../../home";
import { useViewer } from "../../useViewer";
import { HomeView } from "../HomeView";

export function SellerHome() {
  const { firstName, businessName } = useViewer();

  return <HomeView firstName={firstName} home={homeForSeller(businessName)} />;
}
