# M2-01b Next.js and Better Auth upgrade - question and answer notes

Date: November 21st, 2026
Related spec: `docs/specs/M2-01b-next-and-better-auth-upgrade.spec.md`

## Q&A decisions

1. **Which Better Auth version**
   - Question: the API runs `better-auth` 1.7.18 and npm already has 1.7.27. A web client newer than the auth server could send a field the server does not expect on `/login`. (A) 1.7.18 now, the same as the API; (B) 1.7.27 in the web only; (C) 1.7.27 in both repos, with an API slice first.
   - Owner response: "a".
   - Final decision: (A). The web matches the API at 1.7.18. Moving both repos to a newer 1.7.x is a later pair of slices. Spec AC-1, Non-goals.
2. **Syncing the API's new `admin` role**
   - Question: the web's `openapi/openapi.json` differs from the API's and has no `admin` role yet (API `M2-10`). (A) leave it out; M2-03 syncs it as the first slice that needs it; (B) do it in this slice; (C) a small slice of its own right after this one.
   - Owner response: "a".
   - Final decision: (A). This slice changes only the three packages, so the diff stays a pure dependency change. Spec Non-goals.

## Facts found while drafting

- `npm audit --omit=dev` on 16.4.2 lists seven moderate Next.js advisories (cache leaks and poisoning with `use cache`, SVG rejection bypass in image optimization, an HttpOnly cookie exposure on Edge routes, response injection when self-hosted). All are fixed from 16.4.5; npm `latest` is 16.4.6.
- `getSessionCookie` from `better-auth/cookies` is used in `src/proxy.ts` and `src/lib/api/me.ts`; `src/lib/auth-client.ts` uses `createAuthClient` from `better-auth/react`.
