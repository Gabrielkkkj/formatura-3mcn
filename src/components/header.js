import { storeConfig } from "../config.js";

export function renderHeader() {
  return `
    <header class="site-header">
      <a class="brand" href="#inicio" aria-label="Formatura ${storeConfig.className}, início">
        <span class="brand-mark">3MCN</span>
        <span class="brand-copy"><strong>Formatura ${storeConfig.className}</strong><small>Salgados e bebidas da turma</small></span>
      </a>
      <div class="header-actions">
        <span class="pickup-pill">Retirada a combinar</span>
        <a class="header-cart-link" href="#carrinho">Ver pedido</a>
      </div>
    </header>`;
}
