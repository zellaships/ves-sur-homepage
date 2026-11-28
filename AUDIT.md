# AUDIT (base: 0616 final type/colour build)
Format: priority, size, files. DONE items carry the commit.

## Done
1. P0 S index.html: six assets/video/*.mp4 returned 404. Clips now attach only if listed in VIDEO_PRESENT (empty), cards keep poster. DONE 6a54cf5
2. P1 S index.html: favicon 404. Empty data icon. DONE 6a54cf5
3. P1 S index.html: no meta description, Open Graph, Twitter, theme-color. Added from existing site copy. DONE 6a54cf5
4. P1 S index.html: no keyboard focus ring. Added :focus-visible violet ring (mouse look unchanged). DONE 6a54cf5

## Done later
- P0 S Review controls (V8/V9/V10, colour note, type label) cleared from the FILTERS pill at 390 and 768 (7664f6b).
- P2 S Menu focus: moves into the drawer on open, trapped while open, returns to the trigger on close (8650dce).
- P2 S #vnote aria-live off so the screen reader does not announce every arrow press (8650dce).

## Re-audit pass 1 (phone first, then keyboard, then reduced motion): new items
53. P1 M 390: floating project cards cover "SUR IS A" and "BUILDER" in the hero. Layout intent, left alone. index.html .c8 / scatter
54. P2 S 390: tagline "Production designer. Scroll ..." sits under the type label and colour note when they are shown.
55. P2 S 390: scrolling to 1.2 screens shows the hero still pinned. Confirm intended pin length on phones.
56. P2 S Switcher buttons under 44px tall on touch.
57. P2 S Colour/type note is the only place that says the arrows exist. No hint on touch.
58. P2 S Keyboard: Tab order starts on wordmark/nav, reaches the 68 hidden pills? .vopts is display:none, fine, verify.
59. P2 S Keyboard: viewer open traps nothing, Escape works.
60. P2 S Keyboard: Left/Right also fire while focus is on a link. Ignored only for INPUT/TEXTAREA.
61. P2 S Up/Down override keyboard page scroll everywhere (Space and PageUp/Down still scroll).
62. P2 S Reduced motion: type cycler and colour change are instant already, fine.
63. P2 S Reduced motion: hero scatter float respects 'reduced', truck and maru letters need a check with a real device.
64. P2 S The Voices recorder dot pulse is the only allowed pulse. Confirm it stops under reduced motion.
65. P2 S Console warning from three.js UniformsUtils, harmless, in vendored bundle.
66. P2 S .gitignore excludes qa/ and _qa png. Final zip excludes them too.
67. P2 S html lang is set. Add translate="no" on the wordmark? Skip, not needed.
68. P2 S No <noscript> message, page is blank without JS.
69. P2 S No error handling if WebGL is unavailable (swiftshader worked, a real no-WebGL device is untested).
70. P2 S Hero star images have no explicit width/height attributes (layout shift on load).
71. P2 S Cards: 85 img tags, many without width/height attributes.
72. P2 S assets/maru-letters.js 476 KB loads on demand by script tag: fine for file://.
73. P2 S Sticky FILTERS pill and switcher share z-index 70 range: verified clear now at 390 and 768, recheck at 320 wide.
74. P2 S 320px wide not tested.
75. P2 S Landscape phone (844x390) not tested.
76. P2 S Zoom 200% not tested.

## Open, for a decision (see QUESTIONS.md)
5. DONE (7664f6b) P0 S Bottom switcher (V8/V9/V10 + colour note) overlaps the FILTERS pill at 390 and 768 wide. index.html .vswitch .vopts .vnote
6. P1 L Truck glb swap: model not in this tree.
7. P1 M Hero stars (img in .badge) are white on every colour, nearly invisible on Cream/White. index.html line ~846
8. P1 S Three hero statement uses h2, no h1. index.html .statement
9. P2 S Console warning "Textures of render targets cannot be cloned" from the composite pass. assets/fig9.bundle.js
10. P1 L assets/fig9.bundle.js is 22 MB, assets/src 16 MB. Compression is banned (no decimation or texture shrink).
11. P2 M 85 img tags, 76 with empty alt (decorative glyphs), none missing the attribute (the one hit is a code comment). index.html
12. P2 S Lazy loading for below-fold card images not added (page load order matters to the scatter layout).
13. P2 M prefers-reduced-motion only stops the marquee and transitions. Scatter, truck and letter physics still run. index.html ~1188, JS 'reduced'
14. P2 S No og:image or canonical URL: no hosted URL or approved image.
15. P2 S Fonts: 19 @font-face rules, none preloaded, no font-display. Unused families (Cubao, Halimun, Nunito, Neue Montreal) may be dead weight. Not deleted.
16. P2 S Trial fonts (Walsheim, Maru, America, Sharp, Soehne) are trial licences. Licence needed before launch.
17. P2 S Type 1 stack: detail and body lines look the same size in places because the site uses its own sizes, not the PDF's 88px/-2% spec.
18. P2 S Sky and Brown colours: wordmark/nav ink picked as H1 (PDF gives none).
19. P2 S Old 68 pills still in the DOM and clickable. Final spec is 8.
20. P2 M V8/V9/V10 switcher still present (V11 to V14 not found in this tree).
21. P2 S Hover states on card tilt have no keyboard equivalent.
22. P2 S Menu drawer: no focus trap. aria-expanded on the Menu button DONE (next commit).
23. P2 S Viewer (video modal): no focus return to the card on close.
24. P2 S Escape closes menu and viewer but not the colour/type note.
25. P2 S Contact form inputs: labels not verified programmatically.
26. P2 S Footer glyph and about glyph use inline invert filter: no alt text (empty).
27. P2 M No loading state while the 22 MB bundle loads (blank black first).
28. P2 M Page weight 25.9 MB over 29 requests.
29. P2 S scene-test.html and archive/ ship in the zip.
30. P2 S Cursor assets 452 KB for custom cursor: no fallback check on touch.
31. P2 S Touch devices: Left/Right/Up/Down controls are keyboard only, no on-screen way to reach the 4 stacks and 8 colours.
32. P2 M 390px: hero scatter cards crop the headline ("SUR IS A" clipped by cards at left and right).
33. P2 S 768px: cards clip at the right edge by design, verify intended.
34. P2 S Colour label text under 11px at 390.
35. P2 S Colour contrast: Orange Pink (efc6d8 on dd7126) about 2.1:1 body. It is Cyrus's choice, flagged only.
36. P2 S Colour contrast: Sky body #cff8f3 on #57a2f3 low. Cyrus's choice, flagged only.
37. P2 S Colour contrast: Brown H1 #141822 on #7a5b3e about 2.9:1. Cyrus's choice, flagged only.
38. P2 S Marquee has no pause control.
39. P2 S Voices recorder dot: only intentional pulse. Confirm reduced-motion stills it.
40. P2 S Document language set (en), fine. Add dir/translate hints not needed.
41. P2 S Structured data (Person / CreativeWork JSON-LD) not added: needs real name, URL, sameAs.
42. P2 S robots.txt, sitemap not applicable until hosted.
43. P2 S Touch targets on V8/V9/V10 and pills under 44px.
44. P2 S Screen-reader names for the pills row buttons are the colour names: fine, but the 8 finals are listed first.
45. P2 S aria-live note on #vnote announces on every arrow press.
46. P2 M Letters physics/maru letters ignore the type stack (known).
47. P2 S Truck outline trim to remove (Cyrus, held earlier). Not identified in the mesh.
48. P2 S Truck underbody lights: held for a decision.
49. P2 S Card style default data-vc 10 vs plain Black: open question.
50. P2 S file:// run not browser-tested by me with a real double-click.
51. P2 S No print stylesheet.
52. P2 S Image formats: assets/img 3.8 MB PNG/JPG, WebP not generated (sandbox has no cwebp check run). Would need fallbacks; not done.
