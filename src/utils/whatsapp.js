export function buildWhatsAppOrderUrl({
  whatsappNumber,
  orderCode,
  customerName,
  mobile,
  deliveryAddress,
  items,
  totalAmount,
  notes,
}) {
  const cleanPhone = String(whatsappNumber || '919876543210').replace(/[^0-9]/g, '');

  const itemLines = items
    .map(
      (item, idx) =>
        `${idx + 1}. *${item.name}* (${item.variantLabel}) × ${item.quantity} = ₹${
          Number(item.price) * Number(item.quantity)
        }`
    )
    .join('\n');

  const lines = [
    `🥛 *NEW ORDER — KUBRESHWAR DAIRY*`,
    `Order ID: *${orderCode}*`,
    ``,
    `*Customer Details:*`,
    `• Name: ${customerName}`,
    `• Mobile: ${mobile}`,
    `• Delivery Address: ${deliveryAddress}`,
    notes ? `• Note: ${notes}` : null,
    ``,
    `*Order Items:*`,
    itemLines,
    ``,
    `*Total Amount: ₹${totalAmount}*`,
    ``,
    `Please confirm my order. Thank you!`,
  ].filter((l) => l !== null);

  const encoded = encodeURIComponent(lines.join('\n'));
  return `https://wa.me/${cleanPhone}?text=${encoded}`;
}
