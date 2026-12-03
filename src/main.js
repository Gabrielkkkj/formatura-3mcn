import { storeConfig } from "./config.js";
import { renderHeader } from "./components/header.js";
import { products } from "./data/products.js";
import { renderProductList } from "./components/product-list.js";
import { renderCart } from "./components/cart.js";
import { createCartState } from "./order/cart-state.js";

const app = document.querySelector("#app");

app.innerHTML = `
  ${renderHeader()}
  <main>
    <section class="hero" id="inicio" aria-labelledby="hero-title">
      <div class="hero-copy">
        <p class="eyebrow"><span></span> Formatura ${storeConfig.className}</p>
        <h1 id="hero-title">${storeConfig.message}</h1>
        <p class="hero-message">Escolha seus favoritos e ajude a nossa turma a chegar lá.</p>
        <a class="button button-primary" href="#cardapio">Ver cardápio <span aria-hidden="true">↓</span></a>
      </div>
      <div class="hero-art" aria-label="Pastel, coxinha e refrigerante">
        <span class="hero-food hero-pastel" aria-hidden="true">🥟</span>
        <span class="hero-food hero-coxinha" aria-hidden="true">🍗</span>
        <span class="hero-food hero-soda" aria-hidden="true">🥤</span>
        <span class="hero-stamp">3MCN<br />✦</span>
      </div>
    </section>

    <section class="menu-section" id="cardapio" aria-labelledby="menu-title">
      <div class="section-heading">
        <div><p class="eyebrow">Feito pela turma, pedido por você</p><h2 id="menu-title">O que vai ser hoje?</h2></div>
        <p>Pastel, coxinha e refrigerante.<br class="desktop-break" /> Seu pedido fortalece a 3MCN.</p>
      </div>
      <div id="product-list"></div>
    </section>

    <section class="cart-section" id="carrinho" aria-labelledby="cart-title">
      <div id="cart-root"></div>
    </section>
  </main>
  <footer class="site-footer"><span>Formatura ${storeConfig.className}</span><span>Feito com carinho e espírito de turma ✦</span></footer>
`;

const cart = createCartState(products);
const cartRoot = document.querySelector("#cart-root");
renderCart(cartRoot, cart);
renderProductList(document.querySelector("#product-list"), products, (item) => {
  cart.add(item);
  renderCart(cartRoot, cart);
});
