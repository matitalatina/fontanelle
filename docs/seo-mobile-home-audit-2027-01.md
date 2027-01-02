# SEO and mobile home audit, January 2027

Scope: the localized home pages of fontanelleitalia.com, `/it` and `/en`, plus
shared metadata, sitemap and first screen mobile behaviour. Drinking water is
the core topic. Public toilets, bike parking and playgrounds are explicit
extras.

## Evidence

Search Console, December 2026, from the monthly email received on
2027-01-02:

- 641 web clicks and about 31.5 thousand impressions, about 21 clicks a day.
- About 88 percent of clicks from smartphones.
- Top queries: "fontanelle d'italia" and "fontanelle vicino a me", 21 clicks
  each.
- Home variants `/`, `/en` and `/it` collected 617 of 641 clicks, about
  96 percent.

Code and live page checks on 2027-01-02, static reading only:

- Routing uses `localePrefix: "always"` with Italian as default locale, so
  `/` is handled by the next-intl middleware and the indexable homes are
  `/it` and `/en`.
- Canonical URLs were already self referencing per locale, and hreflang
  alternates existed for `it` and `en`, but there was no `x-default`.
- Title and H1 already match the near me intent in both languages. The meta
  description led with the total count of all point types, which mixes the
  drinking water core with the extras, and did not include the near me or
  site name wording.
- Open Graph and Twitter metadata relied on the file convention images and
  did not declare image URL, size or alt in `createMetadata`. The existing
  social images are 2048 by 1536 pixels, a 4:3 ratio, about 132 KB each.
- JSON-LD for the web application and the FAQ was injected with
  `next/script` and `afterInteractive`, so it is not part of the initial
  server rendered HTML.
- The sitemap listed home, app, legend and credits for both locales, without
  language alternates. The contribute page is intentionally hidden and
  `noindex, nofollow`, so it stays out of the sitemap and out of the footer.
- The home footer linked the old Instagram handle and a Facebook profile URL
  with an id parameter.
- Every page preconnected to Google Fonts, but no web font is loaded in the
  codebase, so those connections are wasted work on mobile.
- The map itself is already lazy loaded on `/app` with `next/dynamic` and
  `ssr: false`, so Leaflet JavaScript does not load on the home page. The
  home hero uses CSS only animation, with a reduced motion media query.
- Mobile tap targets below the usual 44 pixel guidance: the language switch
  buttons (`btn-sm`), the scroll down control at 40 pixels with a `div`
  acting as a button, and the footer links. The FAQ accordion inputs had no
  accessible label. Viewport already allows zoom up to 5x, which is good.

## Changes in this PR

- Add `x-default` hreflang, pointing at the Italian version, in page metadata
  and in the sitemap.
- Declare Open Graph and Twitter images explicitly, with real dimensions and
  alt text, add the alternate locale and the Twitter creator, and always emit
  the page description.
- Rewrite the home meta description in Italian and English, water first,
  near me wording, site name written as fontanelleitalia.com, fountain count
  instead of the mixed total, extras named as additions. The same text feeds
  the social description and the JSON-LD description.
- Render JSON-LD as a plain server side script tag on the home and app
  pages, with `<` escaped, so crawlers see it in the initial HTML.
- Add language alternates to the sitemap, keeping the hidden contribute
  page out of it.
- Remove the unused Google Fonts dns-prefetch and preconnect hints.
- Raise language switch, scroll down and footer link tap targets to at least
  44 pixels, make the scroll down control a real `button`, wrap footer links
  on small screens, label FAQ accordion inputs, update the Facebook and
  Instagram footer links.

## Hypotheses, not verified

- Core Web Vitals were not measured in this audit. From code alone, likely
  LCP is hero text, since the home has no hero image and no web font, and
  likely CLS risk is low, since the hero is `min-h-svh` and content is server
  rendered. The Umami script loads `afterInteractive` on every page and may
  compete with early interaction on slow phones. Moving it to `lazyOnload`
  could help INP, at the cost of losing very short visits in analytics, so
  that is a product choice, left out of this PR.
- The snippet change is expected to help CTR for near me queries, but that
  can only be read in January Search Console data, one variable at a time.

## Left out on purpose, decisions for the maintainer

1. Social image ratio. A dedicated 1200 by 630 image would crop better on
   most social surfaces than the current 2048 by 1536 file. Needs a design
   choice, so this PR only declares the current image correctly.
2. City landing pages. The home names Rome, Milan, Florence, Turin and
   Naples without linking anywhere. Real city pages could capture local
   queries, but thin generated pages would be a doorway risk. Decide whether
   to build a small number of genuinely useful city pages, or link the cards
   to the map instead.
3. Claims and analytics timing. Copy such as the most complete map, verified
   points and thousands of users is not backed by a source in the repo, and
   the Umami loading strategy trades measurement against mobile performance.
   Both need a maintainer call before changing.
4. Root URL behaviour. `/` collects the most clicks and depends on the
   middleware locale redirect. Changing `localePrefix` or the default locale
   handling would be a bigger SEO migration, so this PR keeps canonical and
   hreflang consistent with the current setup instead.

## Verification

Static checks only in this change set: message JSON parses, both locales
carry the new `descriptionMeta` placeholder, and no long dash characters were
added to copy. Lint and build still need to run before merge, together with a
quick check of the rendered head tags for `/it` and `/en`.
