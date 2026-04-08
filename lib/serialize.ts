export function decimalToNumber(value: unknown) {
  if (typeof value === "number") return value;
  return Number(value);
}
