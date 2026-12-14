export function getTTL(days: number = 90) {
  return Math.floor(Date.now() / 1000) + days * 24 * 60 * 60;
}