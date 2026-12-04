import { storeConfig } from "../config.js?v=supa1";

function getApiSettings() {
  const url = storeConfig.supabaseUrl.replace(/\/$/, "");
  const key = storeConfig.supabaseAnonKey;
  return url && key ? { url, key } : null;
}

export function isDatabaseConfigured() {
  return Boolean(getApiSettings());
}

async function request(path, options = {}) {
  const settings = getApiSettings();
  if (!settings) return null;

  const response = await fetch(`${settings.url}/rest/v1/${path}`, {
    ...options,
    headers: {
      apikey: settings.key,
      Authorization: `Bearer ${settings.key}`,
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  if (!response.ok) throw new Error(`Falha ao acessar o banco (${response.status}).`);
  return response.status === 204 ? null : response.json();
}

export async function loadCatalog() {
  const rows = await request(
    "products?select=id,category,name,description,image_url,image_alt,available,sort_order,product_variants(id,label,price,available,sort_order)&order=sort_order.asc",
  );
  if (!rows) return null;

  return rows.map((product) => ({
    id: product.id,
    category: product.category,
    name: product.name,
    description: product.description,
    image: product.image_url,
    imageAlt: product.image_alt,
    available: product.available,
    variants: product.product_variants
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((variant) => ({ ...variant, price: Number(variant.price) })),
  }));
}

export async function saveOrder(lines) {
  if (!isDatabaseConfigured()) return null;

  const result = await request("rpc/create_order", {
    method: "POST",
    body: JSON.stringify({
      p_items: lines.map(({ product, variant, quantity }) => ({
        product_id: product.id,
        variant_id: variant.id,
        quantity,
      })),
    }),
  });
  return result;
}
