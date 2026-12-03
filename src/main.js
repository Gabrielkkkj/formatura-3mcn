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
        <p class="eyebrow"><span></span> Uma turma, muitos sonhos</p>
        <h1 id="hero-title">${storeConfig.headline}</h1>
        <p class="hero-message">${storeConfig.message}</p>
        <a class="button button-dark" href="#cardapio">Ver o cardápio <span aria-hidden="true">↓</span></a>
        <div class="hero-note"><span class="note-star" aria-hidden="true">✳</span><span>Feito com carinho<br />pela turma <b>${storeConfig.className}</b></span></div>
      </div>
      <div class="hero-art" aria-label="Ilustração de salgados e doces da formatura">
        <div class="art-sun"></div>
        <div class="art-label">feito pela<br />turma <b>${storeConfig.className}</b></div>
        <div class="snack snack-coxinha" aria-hidden="true">🥟</div>
        <div class="snack snack-brigadeiro" aria-hidden="true">🍫</div>
        <div class="snack snack-pastel" aria-hidden="true">🥐</div>
        <div class="art-confetti confetti-one">✦</div><div class="art-confetti confetti-two">✳</div>
        <div class="art-caption">um gostinho<br />de conquista</div>
      </div>
    </section>

    <section class="menu-section" id="cardapio" aria-labelledby="menu-title">
      <div class="section-heading">
        <div><p class="eyebrow">Escolha seus favoritos</p><h2 id="menu-title">Nosso cardápio</h2></div>
        <p>Cada pedido deixa nossa formatura<br class="desktop-break" /> um pouquinho mais perto.</p>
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
