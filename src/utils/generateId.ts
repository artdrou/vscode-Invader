export function generateId(): string {
  return "inv_" + Math.random().toString(36).slice(2, 7);
}
