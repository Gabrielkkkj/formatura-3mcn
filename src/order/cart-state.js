export function createCartState(products) {
  const items = [];

  function findVariant(productId, variantId) {
    const product = products.find((entry) => entry.id === productId);
    const variant = product?.variants.find((entry) => entry.id === variantId);
    return product && variant?.available && product.available ? { product, variant } : null;
  }

  return {
    add({ productId, variantId, quantity }) {
      if (!findVariant(productId, variantId)) return;
      const existing = items.find((item) => item.productId === productId && item.variantId === variantId);
      if (existing) existing.quantity = Math.min(99, existing.quantity + quantity);
      else items.push({ productId, variantId, quantity: Math.min(99, quantity) });
    },
    setQuantity(productId, variantId, quantity) {
      const itemIndex = items.findIndex((entry) => entry.productId === productId && entry.variantId === variantId);
      if (itemIndex < 0) return;
      if (quantity < 1) items.splice(itemIndex, 1);
      else items[itemIndex].quantity = Math.min(99, quantity);
    },
    changeVariant(productId, oldVariantId, newVariantId) {
      const item = items.find((entry) => entry.productId === productId && entry.variantId === oldVariantId);
      if (!item || !findVariant(productId, newVariantId)) return;
      const duplicate = items.find((entry) => entry.productId === productId && entry.variantId === newVariantId);
      if (duplicate) {
        duplicate.quantity = Math.min(99, duplicate.quantity + item.quantity);
        items.splice(items.indexOf(item), 1);
      } else item.variantId = newVariantId;
    },
    remove(productId, variantId) {
      const index = items.findIndex((entry) => entry.productId === productId && entry.variantId === variantId);
      if (index >= 0) items.splice(index, 1);
    },
    getLines() {
      return items.map((item) => {
        const found = findVariant(item.productId, item.variantId);
        return found ? { ...item, ...found, lineTotal: found.variant.price * item.quantity } : null;
      }).filter(Boolean);
    },
    getTotal() {
      return this.getLines().reduce((total, line) => total + line.lineTotal, 0);
    },
    getCount() {
      return items.reduce((total, item) => total + item.quantity, 0);
    },
  };
}
