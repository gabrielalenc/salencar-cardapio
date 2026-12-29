const toCents = (value) => Math.round((Number(value) || 0) * 100);

export function getQuantityPricing(product, quantity = 1, base = null, extras = []) {
  const safeQuantity = Math.max(1, Math.floor(Number(quantity) || 1));
  const addOnCents = toCents(base?.price)
    + (Array.isArray(extras) ? extras.reduce((sum, extra) => sum + toCents(extra?.price), 0) : 0);
  const regularUnitCents = toCents(product?.price) + addOnCents;
  const bundleQuantity = Math.floor(Number(product?.bundleQuantity) || 0);
  const bundlePriceCents = toCents(product?.bundlePrice);

  let totalCents = regularUnitCents * safeQuantity;
  if (bundleQuantity > 1 && product?.bundlePrice !== undefined && product?.bundlePrice !== null) {
    const bundles = Math.floor(safeQuantity / bundleQuantity);
    const remaining = safeQuantity % bundleQuantity;
    totalCents = bundles * (bundlePriceCents + addOnCents * bundleQuantity)
      + remaining * regularUnitCents;
  }

  return {
    unitPrice: Math.round(totalCents / safeQuantity) / 100,
    totalPrice: totalCents / 100,
  };
}

export function repriceCartItems(items) {
  const lines = (Array.isArray(items) ? items : []).map((item) => ({ ...item }));
  const promoGroups = new Map();

  lines.forEach((item, index) => {
    const bundleQuantity = Math.floor(Number(item.product?.bundleQuantity) || 0);
    const bundlePrice = item.product?.bundlePrice;
    if (bundleQuantity < 2 || bundlePrice === undefined || bundlePrice === null) return;
    const key = `${bundleQuantity}:${toCents(bundlePrice)}`;
    if (!promoGroups.has(key)) promoGroups.set(key, { bundleQuantity, bundlePriceCents: toCents(bundlePrice), indexes: [], units: 0 });
    const group = promoGroups.get(key);
    group.indexes.push(index);
    group.units += Math.max(1, Math.floor(Number(item.quantity) || 1));
  });

  for (const group of promoGroups.values()) {
    let discountedUnitsLeft = Math.floor(group.units / group.bundleQuantity) * group.bundleQuantity;
    const bundleUnitCents = Math.round(group.bundlePriceCents / group.bundleQuantity);
    for (const index of group.indexes) {
      const item = lines[index];
      const quantity = Math.max(1, Math.floor(Number(item.quantity) || 1));
      const normalUnitCents = toCents(item.product?.price) + toCents(item.base?.price)
        + (item.extras || []).reduce((sum, extra) => sum + toCents(extra.price), 0);
      const discountCents = Math.max(0, toCents(item.product?.price) - bundleUnitCents);
      const discountedUnits = Math.min(quantity, discountedUnitsLeft);
      const totalCents = normalUnitCents * quantity - discountedUnits * discountCents;
      discountedUnitsLeft -= discountedUnits;
      lines[index] = {
        ...item,
        unitPrice: Math.round(totalCents / quantity) / 100,
        totalPrice: totalCents / 100,
      };
    }
  }

  return lines;
}
