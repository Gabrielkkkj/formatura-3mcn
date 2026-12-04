import { storeConfig } from "../config.js?v=supa1";
import { escapeHtml } from "../security/html.js?v=secure1";
import { downloadReceipt } from "../../pagamentos/comprovante.js?v=secure1";

const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

function makeWhatsAppUrl(lines, total, orderId = null) {
  const orderLines = lines.map(({ product, variant, quantity, lineTotal }) =>
    `• ${product.name} — ${variant.label} | ${quantity}x ${currency.format(lineTotal)}`);
  const message = [
    `Olá! Quero fazer um pedido para ajudar a Formatura ${storeConfig.className}.`,
    ...(orderId ? [`Pedido registrado: ${orderId}`] : []),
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
        <strong>${escapeHtml(line.product.name)}</strong>
        <span>${currency.format(line.variant.price)} cada</span>
        <select class="cart-variant-select" data-cart-variant="${line.product.id}" aria-label="Opção de ${line.product.name}">
          ${availableVariants.map((variant) => `<option value="${escapeHtml(variant.id)}" ${variant.id === line.variant.id ? "selected" : ""}>${escapeHtml(variant.label)}</option>`).join("")}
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

export function renderCart(container, cart, onCheckout = async () => null) {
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
          ? `<div class="empty-cart"><strong>Seu pedido está vazio.</strong><p>Escolha um item do cardápio para começar.</p><a href="#cardapio">Ver cardápio</a></div>`
          : `<ul class="cart-lines">${lines.map(renderLine).join("")}</ul>
             <div class="cart-total-row"><span>Total do pedido</span><strong>${currency.format(total)}</strong></div>
             <button class="button whatsapp-button" type="button" data-checkout>
               Finalizar pedido pelo WhatsApp <span aria-hidden="true">↗</span>
             </button>
             <p class="checkout-status" aria-live="polite"></p>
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

  container.addEventListener("click", async (event) => {
    const checkoutButton = event.target.closest("[data-checkout]");
    if (!checkoutButton) return;

    const status = container.querySelector(".checkout-status");
    checkoutButton.disabled = true;
    checkoutButton.textContent = "Registrando pedido…";
    try {
      const currentLines = cart.getLines();
      const orderId = await onCheckout(currentLines);
      const total = cart.getTotal();
      status.innerHTML = `Pix manual: <strong>${escapeHtml(storeConfig.pixKey)}</strong> · confira o recebedor no banco. <button type="button" data-copy-pix>Copiar chave</button> <button type="button" data-receipt>Baixar comprovante</button> <a href="${makeWhatsAppUrl(currentLines, total, orderId)}" target="_blank" rel="noopener noreferrer">Enviar pedido pelo WhatsApp</a><br><small>Comprovante informativo, não é nota fiscal nem confirmação do pagamento.</small>`;
      checkoutButton.textContent = "Pedido registrado";
      checkoutButton.disabled = true;
      status.dataset.orderId = orderId || "";
      status.dataset.total = String(total);
      status._receiptLines = currentLines;
    } catch (error) {
      status.textContent = "Não foi possível registrar no banco. Confira sua conexão e tente novamente.";
      checkoutButton.disabled = false;
      checkoutButton.innerHTML = "Tentar finalizar novamente <span aria-hidden=\"true\">↗</span>";
    }
  });

  container.addEventListener("click", async (event) => {
    const status = container.querySelector(".checkout-status");
    if (event.target.closest("[data-copy-pix]")) {
      await navigator.clipboard.writeText(storeConfig.pixKey);
      event.target.textContent = "Chave copiada";
    }
    if (event.target.closest("[data-receipt]")) {
      downloadReceipt(status._receiptLines, Number(status.dataset.total), status.dataset.orderId);
    }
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
