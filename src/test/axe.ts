import axe from 'axe-core'

/** Rules jsdom cannot judge: it has no layout, so no colors or sizes. Contrast has its own test (spec M7-01 AC-9). */
const NO_LAYOUT = { 'color-contrast': { enabled: false }, 'target-size': { enabled: false } }

/**
 * The WCAG 2.1 A and AA problems axe-core finds in what is rendered (spec M7-01 AC-11, Q2 B), one line each, so a
 * failing test names the rule and the element. A whole layout keeps the `region` rule; a component alone skips it,
 * because it is not inside the page's landmarks in a test.
 */
export async function axeViolations(container: Element = document.body, { page = false } = {}) {
  const result = await axe.run(container, {
    runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'] },
    rules: { ...NO_LAYOUT, region: { enabled: page } },
  })
  return result.violations.map(
    (violation) =>
      `${violation.id}: ${violation.help} (${violation.nodes.map((node) => node.target.join(' ')).join(', ')})`,
  )
}
