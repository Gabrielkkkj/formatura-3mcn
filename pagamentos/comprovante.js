const money = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export function downloadReceipt(lines, total, orderId) {
  const text = [
    "FORMatura 3MCN — COMPROVANTE DO PEDIDO",
    orderId ? `Pedido: ${orderId}` : "Pedido: aguardando confirmação da turma",
    new Date().toLocaleString("pt-BR"),
    "",
    ...lines.map(({ product, variant, quantity, lineTotal }) =>
      `${product.name} — ${variant.label} | ${quantity} x ${money.format(variant.price)} = ${money.format(lineTotal)}`),
    "",
    `Total: ${money.format(total)}`,
    "Comprovante informativo; não substitui nota fiscal nem confirma pagamento.",
  ].join("\n");
  const file = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = `pedido-3mcn-${orderId || "novo"}.txt`;
  link.click();
  URL.revokeObjectURL(url);
}
