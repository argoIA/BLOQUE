import { change, type Columns, readRows } from "../../lib/database.ts";
import type { Session } from "../../lib/session.ts";
import type { NewProduct, Product, ProductChange, ProductContent, SellerProduct } from "./product.ts";

const columns: Columns = {
  id: "plain",
  name: "plain",
  price: "decimal",
  status: "plain",
  enough_for_one: "plain",
  available: "plain",
  version: "plain",
  cost: "decimal",
  materials: "json",
};

function forSeller({ id, name, price, status, enoughForOne, available }: SellerProduct): SellerProduct {
  return { id, name, price, status, enoughForOne, available };
}

export async function findProducts(session: Session, businessId: string): Promise<(Product | SellerProduct)[]> {
  const rows = await readRows<Product>(session, "find_products", { target_business_id: businessId }, columns);
  return rows.map((row) => (row.version === null ? forSeller(row) : row));
}

const contentOf = ({ name, price, materials }: ProductContent) => ({
  new_name: name,
  new_price: price,
  new_materials: materials.map(({ materialId, quantity }) => ({ material_id: materialId, quantity })),
});

export function createProduct(session: Session, businessId: string, product: NewProduct) {
  return change(session, "create_product", {
    target_business_id: businessId,
    new_product_id: product.id,
    ...contentOf(product),
  });
}

export function updateProduct(session: Session, businessId: string, id: string, product: ProductChange) {
  return change(session, "update_product", {
    target_business_id: businessId,
    target_product_id: id,
    expected_version: product.version,
    ...contentOf(product),
  });
}

export function changeProductStatus(
  session: Session,
  businessId: string,
  id: string,
  { version, status }: { version: number; status: Product["status"] },
) {
  return change(session, status === "archived" ? "archive_product" : "restore_product", {
    target_business_id: businessId,
    target_product_id: id,
    expected_version: version,
  });
}
