// Edite este catálogo para trocar nomes, opções, preços e disponibilidade.
// Preços são números em reais (ex.: 18.5 = R$ 18,50).
export const products = [
  {
    id: "coxinha",
    category: "Salgados",
    name: "Coxinha",
    description: "Massa douradinha e recheio de frango bem temperado.",
    image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=900&q=85",
    imageAlt: "Salgado dourado servido quentinho",
    available: true,
    variants: [
      { id: "frango-un", label: "Frango · unidade", price: 6, available: true },
      { id: "catupiry-un", label: "Frango com catupiry · unidade", price: 7, available: true },
      { id: "frango-6", label: "Frango · caixa com 6", price: 33, available: true },
    ],
  },
  {
    id: "pastel",
    category: "Salgados",
    name: "Pastel",
    description: "Crocante, preparado com recheio caprichado.",
    image: "https://images.unsplash.com/photo-1601050690117-94f5f6fa8bd7?auto=format&fit=crop&w=900&q=85",
    imageAlt: "Pastel dourado e crocante",
    available: true,
    variants: [
      { id: "carne", label: "Carne · unidade", price: 9, available: true },
      { id: "queijo", label: "Queijo · unidade", price: 9, available: true },
      { id: "frango-catupiry", label: "Frango com catupiry · unidade", price: 10, available: true },
    ],
  },
  {
    id: "refrigerante",
    category: "Bebidas",
    name: "Refrigerante",
    description: "Bebida gelada para acompanhar seu salgado favorito.",
    image: "https://images.unsplash.com/photo-1629203851122-3726ecdf080e?auto=format&fit=crop&w=900&q=85",
    imageAlt: "Latas e garrafas de refrigerante gelado",
    available: true,
    variants: [
      { id: "cola-350", label: "Cola · lata 350 ml", price: 6, available: true },
      { id: "guarana-350", label: "Guaraná · lata 350 ml", price: 6, available: true },
      { id: "cola-2l", label: "Cola · garrafa 2 L", price: 13, available: true },
      { id: "guarana-2l", label: "Guaraná · garrafa 2 L", price: 11, available: true },
    ],
  },
];
