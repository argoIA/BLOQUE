import type { Material, Movement, PriceRecord, Product, Purchase, StockOutMovement, Supplier } from "@bloque/api/types";
import type { ClientsData } from "./clients/client";
import type { StockData } from "./outbox/projected";
import type { SentInvitation, TeamMember } from "./team/team";

export const sampleDay = "2000-01-01";
const ROWS = 3;

const last = `sample-${ROWS - 1}`;
export const blank = (length: number) => "\u2007".repeat(length);
export const several = <Item>(make: (id: string) => Item) => Array.from({ length: ROWS }, (_, index) => make(`sample-${index}`));

export const sampleMaterials: Material[] = several((id) => ({
  id,
  name: blank(12),
  measure: "kg",
  status: "active",
  stock: "100",
  stockAfterPurchase: "100",
  isLow: false,
  reserved: "0",
  version: 1,
  lowStockAt: null,
  averageCost: "1",
  stockValue: "100",
  packaging: "sack",
  content: "10",
}));
export const sampleMaterial = sampleMaterials[0]!;
export const sampleStock: StockData = { materials: sampleMaterials, saved: [], at: 0 };

export const sampleSuppliers: Supplier[] = several((id) => ({
  id,
  name: blank(11),
  lastPurchasedOn: sampleDay,
  lastCurrency: "USD",
  lastRateKind: null,
  materials: id === "sample-0" ? sampleMaterials.map((material) => ({ ...material, materialId: material.id, priceUsd: "10" })) : [],
}));

export const samplePrices: PriceRecord[] = [
  {
    supplierId: "sample-0",
    supplierName: blank(11),
    materialId: sampleMaterial.id,
    materialName: sampleMaterial.name,
    measure: "kg",
    purchaseId: "sample",
    purchasedOn: sampleDay,
    unitCost: "1",
    previousUnitCost: null,
    isLatest: true,
    packaging: "sack",
    content: "10",
    packages: "10",
    price: "10",
    currency: "USD",
    rate: null,
  },
];

export const sampleMovements: Movement[] = several((id) => ({
  id,
  kind: "purchase",
  movedOn: sampleDay,
  status: "active",
  version: 1,
  quantity: "100",
  unitCost: "1",
  movementValue: "100",
  createdAt: sampleDay,
  lastChange: null,
  firstName: blank(6),
  lastName: blank(6),
  packaging: "sack",
  content: "10",
  packages: "10",
  price: "10",
  currency: "USD",
  rateKind: null,
  rate: null,
  supplierId: "sample-0",
  supplierName: blank(11),
}));

export const sampleStockOut: StockOutMovement = {
  id: "sample",
  kind: "stock_out",
  reason: "damaged",
  note: null,
  movedOn: sampleDay,
  status: "active",
  version: 1,
  quantity: "10",
  unitCost: "1",
  movementValue: "10",
  createdAt: sampleDay,
  lastChange: null,
  firstName: blank(6),
  lastName: blank(6),
};

export const samplePurchase: Purchase = {
  id: "sample",
  version: 1,
  status: "active",
  purchasedOn: sampleDay,
  supplierId: "sample-0",
  supplierName: blank(11),
  currency: "USD",
  rateKind: null,
  rate: null,
  rateOn: null,
  lines: [
    {
      materialId: sampleMaterial.id,
      name: sampleMaterial.name,
      measure: "kg",
      packaging: "sack",
      content: "10",
      packages: "10",
      price: "10",
      removed: false,
    },
  ],
};

export const sampleProducts: Product[] = several((id) => ({
  id,
  name: blank(14),
  price: "10",
  status: "active",
  enoughForOne: true,
  available: 10,
  version: 1,
  cost: "5",
  materials: sampleMaterials.slice(0, 2).map(({ id: materialId, name, measure }) => ({
    materialId,
    name,
    measure,
    quantity: "1",
    cost: "1",
    suppliers: [blank(11)],
  })),
}));

export const sampleClients: ClientsData = {
  clients: several((id) => ({
    id,
    name: blank(14),
    creditDays: 15,
    contactName: blank(8),
    phone: blank(10),
    sellerId: last,
    sellerName: blank(11),
    version: 1,
    owed: "10",
    overdue: "0",
    overdueCount: 0,
    lastOrder: null,
  })),
  sellers: [{ id: last, name: blank(11), you: false }],
  at: 0,
};

export const sampleTeam = (role: TeamMember["role"]): { members: TeamMember[]; invitations: SentInvitation[] } => ({
  members: several((id) => ({
    id,
    firstName: blank(6),
    lastName: blank(7),
    profileColor: "violet",
    email: `${blank(8)}@${blank(8)}`,
    role: id === last ? role : "seller",
    you: id === last,
    clientCount: null,
  })),
  invitations: [],
});

export const sampleRetired = [{ id: "sample", name: blank(14), version: 1 }];

export const sampleHome = {
  team: sampleTeam("owner"),
  stock: { ...sampleStock, materials: sampleMaterials.map((one) => ({ ...one, isLow: one === sampleMaterial })) },
  products: sampleProducts,
};
