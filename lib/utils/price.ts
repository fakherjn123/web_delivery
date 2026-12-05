export function formatPrice(amount: number): string {
  return `${amount.toLocaleString("fr-TN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 3,
  })} د.ت`;
}
