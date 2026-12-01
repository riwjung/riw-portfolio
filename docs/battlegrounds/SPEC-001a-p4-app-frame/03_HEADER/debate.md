# Native navigation and the client boundary

The owner settled the menu choice in D22 after the Chromium spike. The recorded alternatives were details/summary, React-managed disclosure state, and a component library. The approved button and auto popover supply keyboard dismissal, focus return, light dismissal and operation without JavaScript. No new runtime dependency or CSP source is needed.

The locale layout can read the language segment. Next documents that the server layout cannot read the pathname of a nested page. A client component using usePathname renders an initial link during static export and updates that link after soft navigation. The Header server component enumerates the validated, public page paths and derives their counterparts using swapLocale. Passing those strings across the boundary keeps the filesystem loader and full profile out of bundled navigation code.

The desktop nav and popover share their link descriptors and expose one visible set at each width. A desktop CSS display rule immediately hides an open panel even without scripting. The small hydrated listener releases its top-layer state on desktop resize. A delegated anchor click closes it on fragment links, downloads and soft navigation. The return function removes both listeners on unmount.

Security follows the finite route map and validated CV. Maintenance relies on the shared path helper, native controls and one breakpoint. The pre-existing jsdom and Chromium runners cover the behavior without a UI library or browser polyfill.
