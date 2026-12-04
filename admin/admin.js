import { storeConfig } from "../src/config.js?v=admin1";
import { escapeHtml } from "../src/security/html.js?v=admin1";

const form = document.querySelector("#login");
const message = document.querySelector("#message");
const dashboard = document.querySelector("#dashboard");
let token = sessionStorage.getItem("3mcn-admin-token");

async function api(path, options = {}) {
  const response = await fetch(`${storeConfig.supabaseUrl}/rest/v1/${path}`, {
    ...options,
    headers: { apikey: storeConfig.supabaseAnonKey, Authorization: `Bearer ${token}`, "Content-Type": "application/json", Prefer: "return=representation", ...options.headers },
  });
  if (!response.ok) throw new Error(`Falha no painel (${response.status}).`);
  return response.status === 204 ? [] : response.json();
}

async function openPanel() {
  const roles = await api("admin_users?select=user_id&limit=1");
  if (!roles.length) throw new Error("Esta conta ainda não está autorizada como administradora.");
  dashboard.hidden = false;
  form.hidden = true;
  const products = await api("products?select=id,name,available,product_variants(id,label,price,available)&order=sort_order.asc");
  document.querySelector("#products").innerHTML = products.map((p) => `<article><strong>${escapeHtml(p.name)}</strong> <label><input type="checkbox" data-product="${escapeHtml(p.id)}" ${p.available ? "checked" : ""}> Disponível</label>${p.product_variants.map((v) => `<label>${escapeHtml(v.label)} <input type="number" min="0" step="0.01" value="${Number(v.price)}" data-price="${escapeHtml(v.id)}"></label>`).join("")}</article>`).join("");
  const orders = await api("orders?select=id,status,total,created_at,order_items(product_name,variant_label,quantity,unit_price)&order=created_at.desc&limit=100");
  document.querySelector("#orders").innerHTML = orders.map((o) => `<article><strong>Pedido ${escapeHtml(o.id.slice(0, 8))} · R$ ${Number(o.total).toFixed(2)}</strong><select data-status="${escapeHtml(o.id)}">${["new","confirmed","completed","cancelled"].map((status) => `<option value="${status}" ${o.status===status?"selected":""}>${status}</option>`).join("")}</select><p>${o.order_items.map((i) => `${escapeHtml(i.quantity)}× ${escapeHtml(i.product_name)} — ${escapeHtml(i.variant_label)}`).join("<br>")}</p></article>`).join("") || "<p>Nenhum pedido registrado.</p>";
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  try {
    const values = new FormData(form);
    const response = await fetch(`${storeConfig.supabaseUrl}/auth/v1/token?grant_type=password`, { method: "POST", headers: { apikey: storeConfig.supabaseAnonKey, "Content-Type": "application/json" }, body: JSON.stringify({ email: values.get("email"), password: values.get("password") }) });
    if (!response.ok) throw new Error("E-mail ou senha inválidos.");
    const session = await response.json();
    token = session.access_token;
    sessionStorage.setItem("3mcn-admin-token", token);
    await openPanel();
    message.textContent = "Painel conectado.";
  } catch (error) { message.textContent = error.message; }
});

dashboard.addEventListener("change", async (event) => {
  try {
    if (event.target.dataset.product) await api(`products?id=eq.${encodeURIComponent(event.target.dataset.product)}`, { method: "PATCH", body: JSON.stringify({ available: event.target.checked }) });
    if (event.target.dataset.price) await api(`product_variants?id=eq.${encodeURIComponent(event.target.dataset.price)}`, { method: "PATCH", body: JSON.stringify({ price: Number(event.target.value) }) });
    if (event.target.dataset.status) await api(`orders?id=eq.${encodeURIComponent(event.target.dataset.status)}`, { method: "PATCH", body: JSON.stringify({ status: event.target.value }) });
    message.textContent = "Alteração salva.";
  } catch (error) { message.textContent = error.message; }
});

document.querySelector("#logout").addEventListener("click", () => { sessionStorage.removeItem("3mcn-admin-token"); window.location.reload(); });
if (token) openPanel().catch((error) => { sessionStorage.removeItem("3mcn-admin-token"); token = null; message.textContent = error.message; });
