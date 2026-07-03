# 命星 Design QA

- Source visual truth: `public/assets/visual-reference-mohai-xingmen.png`
- Implementation URL: `http://127.0.0.1:5173/`
- Production URL: `https://bibo050808-maker.github.io/mingxing-immersive/`
- Desktop implementation screenshot: `artifacts/desktop-hero.png`
- Mobile screenshots: `artifacts/mobile-hero.png`, `artifacts/mobile-question.png`, `artifacts/mobile-result-full.png`
- Full-view comparison evidence: `artifacts/desktop-hero-comparison.png`
- Focused comparison evidence: `artifacts/desktop-hero-focus-comparison.png`
- Desktop viewport: 1440 × 1024
- Mobile viewport: 390 × 844
- Compared state: first-screen hero; the full interaction and result states were also exercised in-browser

## Findings

No actionable P0, P1, or P2 findings remain.

- [P3] Cross-platform display-font variation
  - Location: hero title, question headings, result name.
  - Evidence: the implementation uses an installed Song/Source Han/Noto serif fallback stack rather than shipping a large Chinese webfont.
  - Impact: line weight can vary slightly between Windows, macOS, iOS, and Android, while hierarchy and wrapping remain intact.
  - Follow-up: bundle a licensed subset font only if exact cross-platform glyph outlines become a launch requirement.

- [P3] Decorative density intentionally reduced around reading surfaces
  - Location: hero left column and question/result text regions.
  - Evidence: the source contains more floating paper fragments; the implementation keeps the generated star-gate plate clean and uses six real emblem assets plus WebGL particles at low opacity.
  - Impact: the page is slightly calmer than the concept image, improving text contrast and mobile legibility without changing the selected visual direction.

## Fidelity Surfaces

- Fonts and typography: hierarchy, Song-style display treatment, readable body sizes, wrapping, spacing, and mobile scaling verified.
- Spacing and layout: asymmetric left-content/right-gate composition matches the source intent; desktop and 390 px layouts have no horizontal overflow.
- Colors and tokens: near-black ink, antique gold, ivory, and per-result accent colors remain consistent.
- Image quality: the selected generated background and six individually generated transparent emblems are used directly; no placeholder or CSS/SVG illustration substitutes remain.
- Copy and content: source tagline and CTA are preserved; all three questions and six result bodies are complete.
- Icons: all controls use one Phosphor icon family.
- Accessibility: keyboard focus, semantic headings and controls, validation text, mobile back-button labeling, reduced-motion support, and static/WebGL fallback are present.

## Patches Made During QA

- Shifted the star-gate background crop rightward so the open gate remains visible at desktop aspect ratios.
- Increased and raised the hero title to better match the source hierarchy.
- Added all six real destiny emblems as the subdued hero constellation.
- Added an accessible name to the mobile question back control.
- Verified low-effects mode switches from `cinematic` to `reduced`.
- Locked the effects control in static fallback mode so unsupported devices cannot force WebGL back on.
- Rebuilt the hero star field as three continuously flowing parallax layers; motion calms during questions and accelerates during divination.
- Added the skippable `墨海启门` opening sequence with the real star-gate background and six destiny emblems; verified automatic completion, skip behavior, and the 390 × 844 mobile composition.
- Retimed the cinematic opening to approximately 8.2 seconds, including a deliberate three-second celestial hold before the final star-core transition.
- Replaced the passive hold with distinct story beats: meteor sweep, three omen inscriptions, sequential six-star activation, energy-line convergence, celestial assembly, cinnabar seal impact, and an ink-wave transition.
- Verified the complete ritual from nickname through a deterministic result and successful poster rendering status.

## Implementation Checklist

- [x] Desktop hero matches the chosen 墨海星门 composition.
- [x] Mobile hero and question flow remain readable at 390 × 844.
- [x] Three-question journey reaches the correct result.
- [x] Six real emblem assets are integrated.
- [x] Result content, poster actions, restart, sound, and effects controls are functional.
- [x] No browser console errors were observed; one non-blocking Three.js deprecation warning originates from the rendering dependency.

final result: passed
