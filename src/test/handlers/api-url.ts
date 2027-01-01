/**
 * A public API address for MSW handlers, on any host: the server asks the API itself, the browser asks through the
 * website's own address (spec M9-09 AC-9).
 */
export function apiUrl(path: string) {
  return `*${path}`
}
