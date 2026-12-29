export function getOrderItemSummary(item) {
  const product = item?.product || {};
  const requiresDrinkType = product.requiresDrinkType === true;
  return {
    title: `${Math.max(1, Number(item?.quantity) || 1)}x ${product.name || item?.productName || ''}`,
    volume: product.volume || '',
    typeLabel: requiresDrinkType ? 'Tipo' : item?.base?.name ? 'Opção' : '',
    type: item?.base?.name || '',
    unitPrice: Number(item?.unitPrice) || 0,
    subtotal: Number(item?.totalPrice) || 0,
    extras: (item?.extras || []).map((extra) => extra.name).filter(Boolean),
    notes: String(item?.notes || ''),
  };
}

export function formatWhatsAppOrderItem(item, formatCurrency) {
  const summary = getOrderItemSummary(item);
  const details = [
    summary.volume ? `Volume: ${summary.volume}` : '',
    summary.typeLabel && summary.type ? `${summary.typeLabel}: ${summary.type}` : '',
    `Valor unitário: ${formatCurrency(summary.unitPrice)}`,
    `Subtotal: ${formatCurrency(summary.subtotal)}`,
    ...summary.extras.map((extra) => `Adicional: ${extra}`),
    summary.notes ? `Obs.: ${summary.notes}` : '',
  ].filter(Boolean);
  return `• ${summary.title}\n  ${details.join('\n  ')}`;
}
