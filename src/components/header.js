import { storeConfig } from "../config.js";

export function renderHeader() {
  return `
    <header class="site-header">
      <a class="brand" href="#inicio" aria-label="Formatura ${storeConfig.className}, início">
        <span class="brand-mark" aria-hidden="true">3M</span>
        <span class="brand-copy"><strong>Formatura ${storeConfig.className}</strong><small>Salgados e bebidas da turma</small></span>
      </a>
      <div class="header-actions">
        <span class="pickup-pill"><span aria-hidden="true">⌖</span> Retirada a combinar</span>
        <a class="header-cart-link" href="#carrinho"><span class="cart-icon" aria-hidden="true">▢</span> Meu pedido <span aria-hidden="true">↗</span></a>
      </div>
    </header>`;
}
