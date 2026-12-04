import { storeConfig } from "./config.js?v=supa1";
import { renderHeader } from "./components/header.js?v=supa1";
import { products as fallbackProducts } from "./data/products.js?v=supa1";
import { renderProductList } from "./components/product-list.js?v=supa1";
import { renderCart } from "./components/cart.js?v=supa1";
import { createCartState } from "./order/cart-state.js?v=supa1";
import { loadCatalog, saveOrder } from "./database/supabase.js?v=supa1";

const app = document.querySelector("#app");

app.innerHTML = `
  ${renderHeader()}
  <main>
    <section class="hero" id="inicio" aria-labelledby="hero-title">
      <div class="hero-copy">
        <p class="eyebrow">Formatura ${storeConfig.className}</p>
        <h1 id="hero-title">Pastel, coxinha e refrigerante para apoiar nossa formatura.</h1>
        <p class="hero-message">Faça seu pedido. Cada compra ajuda a turma 3MCN.</p>
        <a class="button button-primary" href="#cardapio">Ver cardápio</a>
      </div>
      <div class="hero-art" aria-label="Produtos do cardápio">
        <p>Cardápio da turma</p>
        <ol><li>Pastel</li><li>Coxinha</li><li>Refrigerante</li></ol>
        <span>Retirada a combinar pelo WhatsApp</span>
      </div>
    </section>

    <section class="menu-section" id="cardapio" aria-labelledby="menu-title">
      <div class="section-heading">
        <div><p class="eyebrow">Cardápio 3MCN</p><h2 id="menu-title">Escolha seu pedido</h2></div>
        <p>Três opções para ajudar a formatura.<br class="desktop-break" /> Preços e sabores abaixo.</p>
      </div>
      <div id="product-list"></div>
    </section>

    <section class="cart-section" id="carrinho" aria-labelledby="cart-title">
      <div id="cart-root"></div>
    </section>
  </main>
  <footer class="site-footer"><span>Formatura ${storeConfig.className}</span><span>Feito pela turma 3MCN</span></footer>
`;

async function startStore() {
  let products = fallbackProducts;
  try {
    products = await loadCatalog() || fallbackProducts;
  } catch (error) {
    console.error(error);
  }

  const cart = createCartState(products);
  const cartRoot = document.querySelector("#cart-root");
  const refreshCart = () => renderCart(cartRoot, cart, saveOrder);
  refreshCart();
  renderProductList(document.querySelector("#product-list"), products, (item) => {
    cart.add(item);
    refreshCart();
  });

  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll(".hero, .menu-section, .cart-section, .product-card").forEach((element) => {
      element.classList.add("reveal");
      revealObserver.observe(element);
    });
  }
}

startStore();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js").catch((error) => {
      console.error("Não foi possível ativar o modo offline.", error);
    });
  });
}
