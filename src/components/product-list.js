import { renderProductCard } from "./product-card.js";

export function renderProductList(container, products, onAdd) {
  const categories = [...new Set(products.map((product) => product.category))];
  container.innerHTML = categories.map((category) => {
    const items = products.filter((product) => product.category === category);
    return `
      <section class="category-section" aria-labelledby="category-${category.toLowerCase()}">
        <div class="category-heading"><h3 id="category-${category.toLowerCase()}">${category}</h3><span>${items.length} opções</span></div>
        <div class="product-grid">${items.map(renderProductCard).join("")}</div>
      </section>`;
  }).join("");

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
}
