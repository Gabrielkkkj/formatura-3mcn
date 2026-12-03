import { storeConfig } from "../config.js";

const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

function makeWhatsAppUrl(lines, total) {
  const orderLines = lines.map(({ product, variant, quantity, lineTotal }) =>
    `• ${product.name} — ${variant.label} | ${quantity}x ${currency.format(lineTotal)}`);
  const message = [
    `Olá! Quero fazer um pedido para ajudar a Formatura ${storeConfig.className}.`,
    "",
    ...orderLines,
    "",
    `*Total: ${currency.format(total)}*`,
    storeConfig.pickupMessage,
  ].join("\n");
  const number = storeConfig.whatsappNumber.replace(/\D/g, "");
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

function renderLine(line) {
  const availableVariants = line.product.variants.filter((variant) => variant.available);
  return `
    <li class="cart-line" data-cart-line="${line.product.id}::${line.variant.id}">
      <div class="cart-line-copy">
        <strong>${line.product.name}</strong>
        <span>${currency.format(line.variant.price)} cada</span>
        <select class="cart-variant-select" data-cart-variant="${line.product.id}" aria-label="Opção de ${line.product.name}">
          ${availableVariants.map((variant) => `<option value="${variant.id}" ${variant.id === line.variant.id ? "selected" : ""}>${variant.label}</option>`).join("")}
        </select>
      </div>
      <div class="cart-line-controls">
        <label class="sr-only" for="cart-qty-${line.product.id}-${line.variant.id}">Quantidade de ${line.product.name}</label>
        <input id="cart-qty-${line.product.id}-${line.variant.id}" class="cart-quantity" type="number" min="1" max="99" value="${line.quantity}" data-cart-quantity="${line.product.id}::${line.variant.id}" inputmode="numeric" />
        <button class="remove-item" type="button" data-remove-item="${line.product.id}::${line.variant.id}">Remover</button>
      </div>
      <strong class="cart-line-total">${currency.format(line.lineTotal)}</strong>
    </li>`;
}

export function renderCart(container, cart) {
  const lines = cart.getLines();
  const total = cart.getTotal();
  const isEmpty = lines.length === 0;

  container.innerHTML = `
    <div class="cart-layout">
      <div class="cart-intro">
        <p class="eyebrow">Quase lá!</p>
        <h2 id="cart-title">Seu pedido</h2>
        <p>Confira tudo com carinho antes de enviar.</p>
      </div>
      <div class="cart-panel ${isEmpty ? "is-empty" : ""}">
        ${isEmpty
          ? `<div class="empty-cart"><span aria-hidden="true">✦</span><strong>Seu carrinho está esperando por você.</strong><p>Escolha seus favoritos no cardápio e eles aparecem aqui.</p><a href="#cardapio">Ver salgados e doces ↓</a></div>`
          : `<ul class="cart-lines">${lines.map(renderLine).join("")}</ul>
             <div class="cart-total-row"><span>Total do pedido</span><strong>${currency.format(total)}</strong></div>
             <a class="button whatsapp-button" href="${makeWhatsAppUrl(lines, total)}" target="_blank" rel="noopener noreferrer">
               <span class="whatsapp-icon" aria-hidden="true">◉</span> Finalizar pedido pelo WhatsApp <span aria-hidden="true">↗</span>
             </a>
             <p class="pickup-note">${storeConfig.pickupMessage}</p>`}
      </div>
    </div>`;

  container.onClickCart ??= false;
  if (container.onClickCart) return;
  container.onClickCart = true;

  container.addEventListener("click", (event) => {
    const removeButton = event.target.closest("[data-remove-item]");
    if (!removeButton) return;
    const [productId, variantId] = removeButton.dataset.removeItem.split("::");
    cart.remove(productId, variantId);
    renderCart(container, cart);
  });

  container.addEventListener("change", (event) => {
    if (event.target.matches("[data-cart-quantity]")) {
      const [productId, variantId] = event.target.dataset.cartQuantity.split("::");
      const quantity = Math.max(1, Math.min(99, Number.parseInt(event.target.value, 10) || 1));
      cart.setQuantity(productId, variantId, quantity);
      renderCart(container, cart);
    }
    if (event.target.matches("[data-cart-variant]")) {
      const productId = event.target.dataset.cartVariant;
      const line = event.target.closest("[data-cart-line]").dataset.cartLine.split("::");
      cart.changeVariant(productId, line[1], event.target.value);
      renderCart(container, cart);
    }
  });
}
