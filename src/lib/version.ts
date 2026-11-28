/** "1.0" e "1.0.0" são a mesma versão: partes ausentes valem zero. */
export function isOlderVersion(current: string, minimum: string): boolean {
  const parse = (version: string) => version.split(".").map((part) => Number.parseInt(part, 10) || 0);
  const [a, b] = [parse(current), parse(minimum)];

  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const difference = (a[i] ?? 0) - (b[i] ?? 0);
    if (difference !== 0) return difference < 0;
  }
  return false;
}
