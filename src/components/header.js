import { storeConfig } from "../config.js";

export function renderHeader() {
  return `
    <header class="site-header">
      <a class="brand" href="#inicio" aria-label="Formatura ${storeConfig.className}, início">
        <span class="brand-mark" aria-hidden="true">3<span>✦</span></span>
        <span class="brand-copy"><strong>Formatura ${storeConfig.className}</strong><small>Turma de olho no futuro</small></span>
      </a>
      <a class="header-cart-link" href="#carrinho">Seu pedido <span aria-hidden="true">↗</span></a>
    </header>`;
}
