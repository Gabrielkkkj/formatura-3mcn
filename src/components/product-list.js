import { renderProductCard } from "./product-card.js?v=secure1";

export function renderProductList(container, products, onAdd) {
  const categories = [...new Set(products.map((product) => product.category))];
  let activeCategory = "Tudo";

  container.innerHTML = `
    <div class="menu-toolbar">
      <label class="search-field">
        <span aria-hidden="true">⌕</span>
        <span class="sr-only">Buscar no cardápio</span>
        <input type="search" placeholder="Buscar no cardápio" autocomplete="off" />
      </label>
      <nav class="category-tabs" aria-label="Categorias do cardápio">
        ${["Tudo", ...categories].map((category) => `
          <button class="category-tab ${category === "Tudo" ? "is-active" : ""}" type="button" data-category-filter="${category}" aria-pressed="${category === "Tudo"}">${category}</button>
        `).join("")}
      </nav>
    </div>
    <div class="catalog-sections" aria-live="polite"></div>`;

  const searchInput = container.querySelector(".search-field input");
  const resultsRoot = container.querySelector(".catalog-sections");

  function updateCatalog() {
    const query = searchInput.value.trim().toLocaleLowerCase("pt-BR");
    const filtered = products.filter((product) => {
      const matchesCategory = activeCategory === "Tudo" || product.category === activeCategory;
      const searchable = [product.name, product.description, ...product.variants.map((variant) => variant.label)]
        .join(" ").toLocaleLowerCase("pt-BR");
      return matchesCategory && searchable.includes(query);
    });

    if (filtered.length === 0) {
      resultsRoot.innerHTML = `<div class="no-results"><span aria-hidden="true">⌕</span><strong>Não encontramos esse item.</strong><p>Tente outro nome ou escolha uma categoria.</p></div>`;
      return;
    }

    const visibleCategories = [...new Set(filtered.map((product) => product.category))];
    resultsRoot.innerHTML = visibleCategories.map((category) => {
      const items = filtered.filter((product) => product.category === category);
      return `
        <section class="category-section" aria-labelledby="category-${category.toLowerCase()}">
          <div class="category-heading"><h3 id="category-${category.toLowerCase()}">${category}</h3><span>${items.length} ${items.length === 1 ? "opção" : "opções"}</span></div>
          <div class="product-grid">${items.map(renderProductCard).join("")}</div>
        </section>`;
    }).join("");
  }

  searchInput.addEventListener("input", updateCatalog);
  container.querySelector(".category-tabs").addEventListener("click", (event) => {
    const tab = event.target.closest("[data-category-filter]");
    if (!tab) return;
    activeCategory = tab.dataset.categoryFilter;
    container.querySelectorAll("[data-category-filter]").forEach((button) => {
      const selected = button === tab;
      button.classList.toggle("is-active", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
    updateCatalog();
  });

  container.addEventListener("click", (event) => {
    const button = event.target.closest("[data-add-product]");
    if (!button || button.disabled) return;
    const productId = button.dataset.addProduct;
    const selectedVariantId = container.querySelector(`[data-variant-select="${productId}"]`).value;
    const quantityInput = container.querySelector(`#quantity-${productId}`);
    const quantity = Math.max(1, Math.min(99, Number.parseInt(quantityInput.value, 10) || 1));
    quantityInput.value = String(quantity);
    onAdd({ productId, variantId: selectedVariantId, quantity });
    button.textContent = "Adicionado ✓";
    window.setTimeout(() => { if (button.isConnected) button.textContent = "Adicionar ao carrinho"; }, 1000);
  });

  container.addEventListener("error", (event) => {
    if (event.target.matches(".product-photo")) {
      event.target.closest(".product-photo-wrap").classList.add("photo-unavailable");
      event.target.remove();
    }
  }, true);

  updateCatalog();
}
