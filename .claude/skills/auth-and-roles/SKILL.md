---
name: auth-and-roles
description: Login screens, session handling, route guards and role-aware menus with the Better Auth client. Use for M2 and any role-dependent UI.
---

# Auth and roles (web)

## When to use

Login, register, session, guards, menus that depend on role.

## Steps (tests first)

1. Use the Better Auth client in src/lib/auth. The role comes from the session. Roles: super_admin, sales, operations, accounts, customer.
2. Keep role helpers in src/lib/auth/roles.ts (`canSee(role, area)`), the one place that maps roles to menu items and routes.
3. Guard routes in the layout or middleware: no session redirects to /login with a return URL; wrong role shows the 403 page.
4. Login supports email and password, Google and Facebook (Apple later). Show clear errors.
5. Test with a fake session in the test render helper: each role sees only its menu items.

## Do not

- Treat hidden buttons as security. The API enforces roles; the UI only reflects them.
- Store tokens in localStorage. Sessions use cookies.
- Hand-write permission checks inside components; call the role helper.

## Checklist before finishing

- Allowed and forbidden cases tested per role
- 401 and 403 flows tested
