/**
 * The first stop for Tab on every page (spec M0-04 AC-1, M7-01 AC-3): hidden until focused, then a pill in the top
 * left that jumps to `<main id="main" tabIndex={-1}>`, so keyboard and screen reader users skip the menus.
 */
const SkipLink = () => (
  <a
    href="#main"
    className="sr-only z-70 rounded-full bg-primary px-4 py-3 font-semibold text-primary-foreground focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:px-4 focus:py-3"
  >
    Skip to content
  </a>
)

export default SkipLink
