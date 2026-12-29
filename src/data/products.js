export const CATEGORIES = [
  { id: "todos", name: "Todos os Produtos", icon: "Sparkles" },
];

const drinkTypes = [
  { id: "com-alcool", name: "Com álcool", price: 0 },
  { id: "sem-alcool", name: "Sem álcool", price: 0 },
];

const strawberryExtras = [
  { id: "calda-morango", name: "Calda extra de morango na borda", price: 2.5 },
  { id: "leite-condensado", name: "Dose extra de leite condensado", price: 2 },
];

const passionFruitExtras = [
  { id: "calda-maracuja", name: "Polpa extra com sementes", price: 2.5 },
  { id: "leite-condensado", name: "Dose extra de leite condensado", price: 2 },
];

const spanishExtras = [
  { id: "dose-abacaxi", name: "Pedaços extras de abacaxi", price: 2.5 },
  { id: "leite-condensado", name: "Dose extra de leite condensado", price: 2 },
];

function batida({ id, name, flavor, image, extras = [], price = 16, volume = "400 ml", bases = drinkTypes, requiresDrinkType = true, optionLabel, hideVolumeBadge = false, includeVolumeInName = true, description, ingredients }) {
  return {
    id,
    name: includeVolumeInName && volume ? `${name} - ${volume}` : name,
    category: "batidas",
    price,
    ...(volume ? { volume } : {}),
    image,
    description: description || `Batida artesanal de ${flavor}, preparada e servida bem gelada${volume ? ` em garrafa de ${volume}` : ""}.`,
    ingredients: ingredients || `Batida artesanal de ${flavor}.`,
    bases,
    requiresDrinkType,
    ...(optionLabel ? { optionLabel } : {}),
    ...(hideVolumeBadge ? { hideVolumeBadge: true } : {}),
    bundleQuantity: 2,
    bundlePrice: 30,
    extras,
  };
}

export const PRODUCTS = [
  batida({
    id: "batida-morango-geleia-400ml",
    name: "Morango com geleia da fruta",
    flavor: "morango com geleia da fruta",
    image: "/images/batida-morango.jpg",
    extras: strawberryExtras,
  }),
  batida({
    id: "batida-morango-creme-avela-400ml",
    name: "Morango com creme de avelã",
    flavor: "morango com creme de avelã",
    image: "/images/batida-morango-geleia.jpg",
    extras: strawberryExtras,
  }),
  batida({
    id: "batida-maracuja-geleia-400ml",
    name: "Maracujá",
    flavor: "maracujá",
    image: "/images/batida-maracuja.jpg",
    extras: passionFruitExtras,
  }),
  batida({
    id: "batida-maracuja-creme-avela-400ml",
    name: "Maracujá com creme de avelã",
    flavor: "maracujá com creme de avelã",
    image: "/images/batida-maracuja-creme-avela.jpg",
    extras: passionFruitExtras,
  }),
  batida({
    id: "batida-limao-creme-avela-400ml",
    name: "Limão",
    flavor: "limão",
    image: "/images/batida-limao-creme-avela.jpg",
  }),
  batida({
    id: "batida-acai-400ml",
    name: "Açaí normal",
    flavor: "açaí tradicional",
    image: "/images/batida-acai.jpg",
    volume: null,
    hideVolumeBadge: true,
  }),
  batida({
    id: "batida-acai-creme-avela-400ml",
    name: "Açaí com creme de avelã",
    flavor: "açaí com creme de avelã",
    image: "/images/batida-acai-creme-avela.jpg",
    price: 15,
    volume: null,
    bases: [
      { id: "300ml", name: "300 ml", price: 0 },
      { id: "500ml", name: "500 ml", price: 5 },
    ],
    requiresDrinkType: false,
    optionLabel: "Escolha o tamanho",
  }),
  batida({
    id: "batida-espanhola-lisa-400ml",
    name: "Espanhola",
    flavor: "espanhola",
    image: "/images/batida-espanhola.jpg",
    includeVolumeInName: false,
    description: "Batida espanhola artesanal, preparada e servida bem gelada em garrafa de 400 ml.",
    ingredients: "Batida espanhola artesanal.",
    extras: spanishExtras,
  }),
];
