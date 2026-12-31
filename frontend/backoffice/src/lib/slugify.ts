/** Turns a product name into a slug the API accepts: a-z, 0-9 and single hyphens. */
export function slugify(name: string): string {
  return name
    .toLowerCase()
    .replaceAll('\u0111', 'd') // d with stroke has no accent to strip
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}
