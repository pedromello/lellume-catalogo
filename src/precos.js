// Preços em centavos. A faixa escolhida vale para todas as peças.
export const isMagnet = id => ['imas','pet','viagem','frases'].includes(id);
export const retail = 800;
export const wholesale = 417;
export const minimum = 12;

export function magnetOrder(quantity) {
  const count = Number(quantity);
  if (!Number.isSafeInteger(count) || count < 1) return null;
  const bulk = count >= minimum;
  const unit = bulk ? wholesale : retail;
  const subtotal = count * unit;
  return {count, bulk, unit, subtotal, cheaperBundle: !bulk && subtotal > minimum * wholesale};
}
