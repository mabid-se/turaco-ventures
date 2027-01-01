import Link from 'next/link'
import type { ComponentProps } from 'react'

/**
 * A link from a public page to a strict page: sign-in, My account, admin (spec M9-08 AC-4). With a target, Next leaves
 * the click to the browser, which loads the page fresh with its strict script rule; a normal `<Link>` would keep the
 * public page's weaker one. Still a `<Link>`, because a plain `<a>` made every page's JavaScript 40 KB bigger.
 */
const FreshLink = (props: ComponentProps<typeof Link>) => <Link {...props} target="_top" prefetch={false} />

export default FreshLink
