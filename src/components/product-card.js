const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
import { escapeHtml } from "../security/html.js?v=secure1";

export function renderProductCard(product) {
  const startingPrice = Math.min(...product.variants.filter((variant) => variant.available).map((variant) => variant.price));
  const options = product.variants.map((variant) => `
    <option value="${variant.id}" ${variant.available ? "" : "disabled"}>
      ${escapeHtml(variant.label)} · ${currency.format(variant.price)}${variant.available ? "" : " (esgotado)"}
    </option>`).join("");
  const soldOut = !product.available || !product.variants.some((variant) => variant.available);

  return `
    <article class="product-card ${soldOut ? "is-sold-out" : ""}">
      <div class="product-photo-wrap">
        <img class="product-photo" src="${escapeHtml(product.image)}" alt="${escapeHtml(product.imageAlt)}" loading="lazy" />
        ${soldOut ? '<span class="availability-badge">Esgotado</span>' : `<span class="category-badge">${product.category}</span>`}
      </div>
      <div class="product-info">
        <div class="product-title-row"><h3>${escapeHtml(product.name)}</h3></div>
        <p>${escapeHtml(product.description)}</p>
        <div class="starting-price"><span>A partir de</span><strong>${currency.format(startingPrice)}</strong></div>
        <label class="field-label" for="variant-${product.id}">Escolha uma opção</label>
        <select id="variant-${product.id}" class="variant-select" data-variant-select="${product.id}" ${soldOut ? "disabled" : ""}>${options}</select>
        <div class="product-actions">
          <label class="quantity-label" for="quantity-${product.id}">Qtd.</label>
          <input id="quantity-${product.id}" class="quantity-input" type="number" min="1" max="99" value="1" inputmode="numeric" aria-label="Quantidade de ${product.name}" ${soldOut ? "disabled" : ""} />
        <button class="button add-button" type="button" data-add-product="${product.id}" ${soldOut ? "disabled" : ""}>${soldOut ? "Indisponível" : "Adicionar ao carrinho"}</button>
        </div>
      </div>
    </article>`;
}
