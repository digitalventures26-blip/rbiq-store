export const inr = (n) => `₹${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

// sellingPrice = list price, discountPrice = optional sale price, originalPrice = optional MRP.
export function priceInfo(p) {
  const price = p.discountPrice || p.sellingPrice;
  const original = p.originalPrice || (p.discountPrice ? p.sellingPrice : null);
  const percent = original && original > price ? Math.round(((original - price) / original) * 100) : 0;
  return { price, original: percent ? original : null, percent };
}

export const isInStock = (p) =>
  p.status === 'published' && (p.deliveryType === 'digital' || p.stockQuantity > 0);