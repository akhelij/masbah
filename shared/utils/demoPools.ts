// Demo listings (seed.sql pools + the owner's Tanger test pool). They stay
// visible to visitors as examples, but are never indexed, rated or bookable.
// Interim list: replace with the `pools.is_demo` column (spec 2026-09-22, phase 1).
const DEMO_POOL_IDS: ReadonlySet<string> = new Set([
  '11111111-1111-1111-1111-111111110001',
  '11111111-1111-1111-1111-111111110002',
  '11111111-1111-1111-1111-111111110003',
  '11111111-1111-1111-1111-111111110004',
  '11111111-1111-1111-1111-111111110005',
  '11111111-1111-1111-1111-111111110006',
  'bd49094c-3c93-4546-a42e-0e6c758ccb9b',
])

export function isDemoPool(id: string): boolean {
  return DEMO_POOL_IDS.has(id.toLowerCase())
}
