# VES Sur Homepage — Production Build Plan

## Executive Summary

**Total Estimated Duration:** 12–16 weeks
**Team:** Staff PMM, Staff Designer, Staff Engineer, PM
**Methodology:** Recursive iteration loops with automated QA gates

---

## Phase Overview

| Phase | Duration | Focus |
|-------|----------|-------|
| Phase 1: Foundation | 2 weeks | Infrastructure, CDN, deferred loading |
| Phase 2: Performance | 2 weeks | Frame-rate guard, optimization |
| Phase 3: Mobile | 3 weeks | Real mobile layouts, touch interactions |
| Phase 4: Media | 3 weeks | Video, audio, photography integration |
| Phase 5: Accessibility | 2 weeks | A11y, reduced motion, fallbacks |
| Phase 6: QA & Polish | 2–4 weeks | Device testing, iteration loops |

---

# Phase 1: Foundation & Infrastructure

**Duration:** 2 weeks

## 1.1 CDN + HTTP/3 + Caching

### Staff Engineer Scope

```
Objective: Zero-visual-change performance wins through infrastructure
```

**Tasks:**
- [ ] Provision CDN (Cloudflare/Fastly/Vercel Edge)
- [ ] Configure HTTP/3 (QUIC) support
- [ ] Implement cache headers strategy:
  - Immutable assets (fonts, vendor JS): `Cache-Control: max-age=31536000, immutable`
  - HTML: `Cache-Control: no-cache` with ETag
  - Images: `Cache-Control: max-age=86400, stale-while-revalidate=604800`
- [ ] Enable Brotli compression
- [ ] Set up cache purge workflow for deploys
- [ ] Configure edge functions for A/B testing capability

**Acceptance Criteria:**
- [ ] Lighthouse Performance score ≥ 90
- [ ] TTFB < 200ms globally (US, EU, APAC)
- [ ] All assets served via HTTP/3
- [ ] Cache hit ratio > 95% on repeat visits

### Staff PMM Scope

**Tasks:**
- [ ] Document performance baseline metrics
- [ ] Define KPIs for launch comparison
- [ ] Prepare performance storytelling for case study

### Staff Designer Scope

**Tasks:**
- [ ] No visual changes required
- [ ] Review loading states appear correctly during cache misses

### PM Checkpoint

```
GATE 1.1: Infrastructure Review
├── Automated: Lighthouse CI score check
├── Automated: WebPageTest comparison (before/after)
├── Manual: CDN dashboard review
└── Sign-off: Engineer + PM
```

---

## 1.2 Deferred 3D Loading

### Staff Engineer Scope

```
Objective: Hero text visible in <1 second, 3D loads progressively
```

**Tasks:**
- [ ] Refactor Three.js initialization to non-blocking
- [ ] Implement intersection observer for 3D scene trigger
- [ ] Create lightweight placeholder (CSS gradient or static image)
- [ ] Add loading progress indicator for 3D scene
- [ ] Implement progressive model loading:
  - Low-poly placeholder first
  - Full model swap on load complete
- [ ] Preconnect to asset origins in `<head>`
- [ ] Add `fetchpriority="high"` to critical assets
- [ ] Lazy load non-critical vendor scripts

**Code Architecture:**
```javascript
// Deferred loading pattern
const init3DScene = async () => {
  const observer = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) {
      import('./assets/fig9.bundle.js').then(module => {
        module.initScene();
      });
      observer.disconnect();
    }
  }, { rootMargin: '200px' });

  observer.observe(document.querySelector('#scene-container'));
};

// First paint: show hero immediately
document.addEventListener('DOMContentLoaded', () => {
  document.body.classList.add('loaded');
  init3DScene();
});
```

**Acceptance Criteria:**
- [ ] First Contentful Paint < 1.0s
- [ ] Largest Contentful Paint < 2.5s
- [ ] Hero text visible before 3D loads
- [ ] No layout shift when 3D appears (CLS < 0.1)
- [ ] Graceful degradation if WebGL fails

### Staff Designer Scope

**Tasks:**
- [ ] Design loading placeholder state
- [ ] Design 3D scene entrance animation
- [ ] Specify transition timing and easing
- [ ] Create low-fi fallback visual for slow connections

### Staff PMM Scope

**Tasks:**
- [ ] Document "time to engagement" improvement
- [ ] Capture before/after video for case study

### PM Checkpoint

```
GATE 1.2: Deferred Loading Review
├── Automated: Core Web Vitals CI check
├── Automated: Filmstrip comparison (WebPageTest)
├── Manual: 3G throttled load test
├── Manual: Designer sign-off on loading states
└── Sign-off: Engineer + Designer + PM
```

---

# Phase 2: Performance Optimization

**Duration:** 2 weeks

## 2.1 Frame-Rate Guard

### Staff Engineer Scope

```
Objective: Smooth motion on weak devices without visual degradation
```

**Tasks:**
- [ ] Implement FPS monitoring system
- [ ] Create performance tier detection:
  ```javascript
  const getPerformanceTier = () => {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl');
    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL);

    // Device capability scoring
    const memory = navigator.deviceMemory || 4;
    const cores = navigator.hardwareConcurrency || 4;

    if (memory <= 2 || cores <= 2) return 'low';
    if (memory <= 4 || cores <= 4) return 'medium';
    return 'high';
  };
  ```
- [ ] Implement adaptive quality system:
  - **High:** Full effects, 60fps target
  - **Medium:** Reduced particles, 45fps target
  - **Low:** Simplified shaders, 30fps target
- [ ] Add dynamic resolution scaling for 3D canvas
- [ ] Implement frame budget system (16ms per frame)
- [ ] Add `will-change` hints for animated elements
- [ ] GPU memory management and cleanup
- [ ] Reduce GSAP ticker when tab not visible

**Adaptive Quality Config:**
```javascript
const qualityPresets = {
  high: {
    pixelRatio: Math.min(window.devicePixelRatio, 2),
    particleCount: 1000,
    shadowMapSize: 2048,
    antialias: true
  },
  medium: {
    pixelRatio: 1.5,
    particleCount: 500,
    shadowMapSize: 1024,
    antialias: true
  },
  low: {
    pixelRatio: 1,
    particleCount: 200,
    shadowMapSize: 512,
    antialias: false
  }
};
```

**Acceptance Criteria:**
- [ ] Consistent 30fps minimum on budget Android ($200 device)
- [ ] 60fps on flagship devices
- [ ] No visible quality difference on capable devices
- [ ] Automatic recovery if performance improves
- [ ] No jank during scroll animations

### Staff Designer Scope

**Tasks:**
- [ ] Define minimum acceptable visual fidelity per tier
- [ ] Approve reduced particle/effect states
- [ ] Ensure brand integrity at all quality levels

### Staff PMM Scope

**Tasks:**
- [ ] Document device coverage expansion
- [ ] Identify target device demographics

### PM Checkpoint

```
GATE 2.1: Performance Guard Review
├── Automated: FPS benchmark suite (Puppeteer)
├── Device Lab: Test on 5 device tiers
│   ├── iPhone SE (2020)
│   ├── iPhone 15 Pro
│   ├── Samsung A14 (budget Android)
│   ├── Samsung S24 (flagship Android)
│   └── 2019 MacBook Air
├── Manual: Visual comparison across tiers
└── Sign-off: Engineer + Designer + PM
```

---

## 2.2 Asset Optimization

### Staff Engineer Scope

**Tasks:**
- [ ] Convert images to AVIF with WebP fallback
- [ ] Implement responsive images with `srcset`
- [ ] Compress GLB models with Draco/meshoptimizer
- [ ] Convert to KTX2 textures for GPU compression
- [ ] Implement image sprite sheets for sequences
- [ ] Add blur-up placeholder technique (LQIP)
- [ ] Font subsetting (remove unused glyphs)
- [ ] Tree-shake vendor libraries

**Acceptance Criteria:**
- [ ] Total page weight < 3MB on initial load
- [ ] 3D model < 500KB compressed
- [ ] Image sequences use efficient delivery

### PM Checkpoint

```
GATE 2.2: Asset Optimization Review
├── Automated: Bundle size tracking
├── Automated: Image optimization CI
├── Manual: Visual diff (no quality loss)
└── Sign-off: Engineer + PM
```

---

# Phase 3: Mobile Experience

**Duration:** 3 weeks

## 3.1 Mobile Layout Design

### Staff Designer Scope

```
Objective: Native-feeling mobile experience, not scaled desktop
```

**Tasks:**
- [ ] Audit current mobile breakpoints
- [ ] Design mobile-first layouts:
  - [ ] Hero section (thumb-friendly interactions)
  - [ ] Navigation (drawer vs bottom nav)
  - [ ] Work showcase (card swipe vs scroll)
  - [ ] About section
  - [ ] Contact/footer
- [ ] Design touch gesture interactions
- [ ] Define mobile-specific animations (subtler, faster)
- [ ] Create mobile typography scale
- [ ] Design for notch/dynamic island safe areas
- [ ] Design landscape tablet layouts
- [ ] Design thumb zone heat map for CTAs

**Deliverables:**
- [ ] Figma mobile prototype (375px, 390px, 428px)
- [ ] Tablet prototype (768px, 1024px)
- [ ] Interaction specification document
- [ ] Motion timing guidelines (mobile)

### Staff Engineer Scope

**Tasks:**
- [ ] Implement CSS container queries
- [ ] Build touch-optimized interactions:
  ```javascript
  // Touch gesture handling
  const hammer = new Hammer(element);
  hammer.on('swipeleft', () => nextSlide());
  hammer.on('swiperight', () => prevSlide());
  ```
- [ ] Implement mobile-specific scroll behaviors
- [ ] Optimize touch event handlers (passive listeners)
- [ ] Add haptic feedback for key interactions
- [ ] Handle iOS Safari quirks:
  - [ ] 100vh fix
  - [ ] Momentum scroll
  - [ ] Keyboard resize handling
- [ ] Handle Android Chrome quirks:
  - [ ] Address bar show/hide
  - [ ] Overscroll behavior

**Acceptance Criteria:**
- [ ] No horizontal scroll on any mobile viewport
- [ ] All tap targets ≥ 44x44px
- [ ] Touch interactions feel native
- [ ] Smooth 60fps scroll on mobile
- [ ] No content hidden by notch/home indicator

### Staff PMM Scope

**Tasks:**
- [ ] Mobile analytics baseline
- [ ] Define mobile conversion goals
- [ ] Document mobile UX improvements

### PM Checkpoint

```
GATE 3.1: Mobile Layout Review
├── Design Review: Figma prototype sign-off
├── Dev Review: All breakpoints implemented
├── Automated: Responsive screenshot comparison
├── Device Lab: Physical device check
│   ├── iPhone SE (small)
│   ├── iPhone 15 Pro Max (large)
│   ├── iPad Pro
│   ├── Samsung Galaxy S24
│   └── Pixel 8
├── Manual: Touch interaction testing
└── Sign-off: Designer + Engineer + PM
```

---

## 3.2 Mobile Performance

### Staff Engineer Scope

**Tasks:**
- [ ] Implement mobile-specific 3D settings
- [ ] Reduce animation complexity on mobile
- [ ] Lazy load below-fold content aggressively
- [ ] Implement virtual scrolling for long lists
- [ ] Optimize for low-memory devices
- [ ] Add network-aware loading (slow-3G detection)

**Acceptance Criteria:**
- [ ] Mobile Lighthouse score ≥ 85
- [ ] Time to Interactive < 4s on 4G
- [ ] Works on 3G (degraded but functional)

### PM Checkpoint

```
GATE 3.2: Mobile Performance Review
├── Automated: Mobile Lighthouse CI
├── Automated: Real User Monitoring baseline
├── Device Lab: Slow network simulation
└── Sign-off: Engineer + PM
```

---

# Phase 4: Media Production

**Duration:** 3 weeks

## 4.1 Video Integration

### Staff Designer Scope

```
Objective: Real video content in all slots, optimized for web
```

**Tasks:**
- [ ] Define video content requirements per section
- [ ] Create shot list / storyboards
- [ ] Art direct video shoots or source footage
- [ ] Define video aspect ratios per breakpoint
- [ ] Design video loading/poster states
- [ ] Specify loop points and transitions

### Staff Engineer Scope

**Tasks:**
- [ ] Implement adaptive video streaming (HLS/DASH)
- [ ] Create video encoding pipeline:
  ```
  Resolutions: 480p, 720p, 1080p
  Codecs: H.264 (fallback), H.265 (Safari), VP9 (Chrome), AV1 (future)
  Bitrates: Adaptive based on connection
  ```
- [ ] Implement video lazy loading
- [ ] Add poster frame generation
- [ ] Handle autoplay restrictions:
  ```javascript
  const playVideo = async (video) => {
    video.muted = true; // Required for autoplay
    try {
      await video.play();
    } catch (e) {
      // Show play button fallback
      showPlayButton(video);
    }
  };
  ```
- [ ] Implement scroll-triggered video playback
- [ ] Add video preloading strategy
- [ ] Handle background video pause on scroll-away

**Acceptance Criteria:**
- [ ] Video starts within 2s on 4G
- [ ] No buffering on broadband
- [ ] Graceful fallback to poster on slow connections
- [ ] Respects data-saver mode

### Staff PMM Scope

**Tasks:**
- [ ] Video content strategy
- [ ] Define video messaging per section
- [ ] Coordinate with video production

### PM Checkpoint

```
GATE 4.1: Video Integration Review
├── Content Review: All videos delivered
├── Technical Review: Encoding quality check
├── Automated: Video load time testing
├── Manual: Playback testing (all browsers)
└── Sign-off: Designer + Engineer + PMM + PM
```

---

## 4.2 Audio Integration

### Staff Designer Scope

**Tasks:**
- [ ] Define audio experience (ambient vs interactive)
- [ ] Commission/source audio assets
- [ ] Design audio toggle UI
- [ ] Specify audio triggers and timing

### Staff Engineer Scope

**Tasks:**
- [ ] Implement Web Audio API integration
- [ ] Create audio sprite system
- [ ] Add spatial audio for 3D scene (optional)
- [ ] Implement audio toggle with persistence
- [ ] Handle audio context restrictions:
  ```javascript
  document.addEventListener('click', () => {
    if (audioContext.state === 'suspended') {
      audioContext.resume();
    }
  }, { once: true });
  ```
- [ ] Implement audio ducking (lower bg during video)
- [ ] Add audio preloading

**Acceptance Criteria:**
- [ ] Audio disabled by default (user opt-in)
- [ ] No audio on reduced-motion preference
- [ ] Clean audio transitions
- [ ] Audio state persists across sessions

---

## 4.3 Photography

### Staff Designer Scope

**Tasks:**
- [ ] Define photography shot list
- [ ] Art direct photo shoots or source imagery
- [ ] Image retouching and color grading
- [ ] Create image crop specifications per breakpoint

### Staff Engineer Scope

**Tasks:**
- [ ] Implement responsive image system
- [ ] Art direction with `<picture>` element
- [ ] Focal point-aware cropping
- [ ] Image CDN integration (Cloudinary/Imgix)

### PM Checkpoint

```
GATE 4.3: Media Production Review
├── Content Review: All media assets delivered
├── Design Review: Quality approval
├── Technical Review: Optimization complete
├── Automated: Media performance testing
└── Sign-off: Designer + Engineer + PMM + PM
```

---

# Phase 5: Accessibility

**Duration:** 2 weeks

## 5.1 Core Accessibility

### Staff Designer Scope

```
Objective: WCAG 2.1 AA compliance without compromising design
```

**Tasks:**
- [ ] Audit color contrast ratios (4.5:1 minimum)
- [ ] Design focus states for all interactive elements
- [ ] Create skip navigation pattern
- [ ] Design screen reader-only content strategy
- [ ] Review touch target sizes
- [ ] Design high contrast mode (optional)

### Staff Engineer Scope

**Tasks:**
- [ ] Implement semantic HTML structure
- [ ] Add ARIA labels and roles:
  ```html
  <nav aria-label="Main navigation">
  <main role="main" aria-label="Page content">
  <section aria-labelledby="work-heading">
  ```
- [ ] Implement keyboard navigation
- [ ] Add skip links
- [ ] Implement focus management for modals/drawers
- [ ] Add live regions for dynamic content
- [ ] Screen reader testing and fixes
- [ ] Implement roving tabindex for complex components

**Acceptance Criteria:**
- [ ] Zero WCAG 2.1 AA violations
- [ ] Full keyboard navigation
- [ ] Screen reader announces all content logically
- [ ] Focus visible at all times

### PM Checkpoint

```
GATE 5.1: Accessibility Review
├── Automated: axe-core CI integration
├── Automated: Pa11y testing
├── Manual: Keyboard-only navigation test
├── Manual: Screen reader test (VoiceOver, NVDA)
├── Manual: Color contrast verification
└── Sign-off: Engineer + Designer + PM
```

---

## 5.2 Reduced Motion

### Staff Designer Scope

**Tasks:**
- [ ] Design reduced-motion alternatives for all animations
- [ ] Define what motion is essential vs decorative
- [ ] Create static alternatives for video content
- [ ] Design transition alternatives (fade vs slide)

### Staff Engineer Scope

**Tasks:**
- [ ] Implement `prefers-reduced-motion` detection:
  ```javascript
  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  if (prefersReducedMotion) {
    gsap.globalTimeline.timeScale(0);
    // Use instant transitions
  }
  ```
- [ ] Create motion toggle in UI
- [ ] Disable parallax and scroll animations
- [ ] Replace video with static images
- [ ] Disable 3D scene rotation/animation
- [ ] Persist user preference

**Acceptance Criteria:**
- [ ] Zero motion when reduced-motion enabled
- [ ] Site fully functional without animation
- [ ] User preference persists
- [ ] No vestibular triggers

---

## 5.3 Plain Fallback

### Staff Designer Scope

**Tasks:**
- [ ] Design no-JS fallback experience
- [ ] Design WebGL failure fallback
- [ ] Create print stylesheet

### Staff Engineer Scope

**Tasks:**
- [ ] Implement `<noscript>` fallback content
- [ ] Create WebGL detection and fallback:
  ```javascript
  const hasWebGL = (() => {
    try {
      const canvas = document.createElement('canvas');
      return !!(
        window.WebGLRenderingContext &&
        (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
      );
    } catch (e) {
      return false;
    }
  })();

  if (!hasWebGL) {
    document.body.classList.add('no-webgl');
    // Show static fallback
  }
  ```
- [ ] Implement progressive enhancement
- [ ] Create print styles
- [ ] Test with JS disabled

**Acceptance Criteria:**
- [ ] Site readable with JS disabled
- [ ] Meaningful fallback for WebGL failure
- [ ] All content accessible in plain mode

### PM Checkpoint

```
GATE 5.3: Fallback Review
├── Manual: JS disabled testing
├── Manual: WebGL blocked testing
├── Manual: Print preview check
└── Sign-off: Engineer + Designer + PM
```

---

# Phase 6: QA & Device Testing

**Duration:** 2–4 weeks

## 6.1 Automated Testing Suite

### Staff Engineer Scope

**Tasks:**
- [ ] Set up visual regression testing (Percy/Chromatic)
- [ ] Implement E2E tests (Playwright):
  ```javascript
  test('homepage loads and 3D scene initializes', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.hero-text')).toBeVisible();
    await expect(page.locator('#webgl-canvas')).toBeVisible();
    await page.waitForFunction(() => window.__sceneReady === true);
  });
  ```
- [ ] Performance budget testing:
  ```yaml
  # .performance-budget.yml
  budgets:
    - metric: largest-contentful-paint
      budget: 2500
    - metric: cumulative-layout-shift
      budget: 0.1
    - metric: total-blocking-time
      budget: 300
  ```
- [ ] Cross-browser screenshot testing
- [ ] Accessibility regression testing
- [ ] Broken link checking

**CI Pipeline:**
```yaml
# .github/workflows/qa.yml
jobs:
  qa:
    steps:
      - run: npm run test:e2e
      - run: npm run test:a11y
      - run: npm run test:perf
      - run: npm run test:visual
```

---

## 6.2 Device Lab Testing

### Test Matrix

| Device | OS | Browser | Priority |
|--------|-----|---------|----------|
| iPhone 15 Pro | iOS 17 | Safari | P0 |
| iPhone SE | iOS 17 | Safari | P0 |
| iPhone 12 | iOS 16 | Safari | P1 |
| iPad Pro | iPadOS 17 | Safari | P1 |
| Samsung S24 | Android 14 | Chrome | P0 |
| Samsung A14 | Android 13 | Chrome | P0 |
| Pixel 8 | Android 14 | Chrome | P1 |
| MacBook Air M1 | macOS | Safari | P0 |
| MacBook Air M1 | macOS | Chrome | P0 |
| MacBook Air M1 | macOS | Firefox | P1 |
| Windows Laptop | Win 11 | Chrome | P0 |
| Windows Laptop | Win 11 | Edge | P1 |
| Windows Laptop | Win 11 | Firefox | P1 |

### Test Checklist Per Device

- [ ] Initial load < 3s
- [ ] All animations smooth (no jank)
- [ ] All interactions work
- [ ] No layout issues
- [ ] Text readable
- [ ] Touch/click targets work
- [ ] Scroll behavior correct
- [ ] 3D scene renders correctly
- [ ] Video plays
- [ ] Audio works (if enabled)
- [ ] Reduced motion works
- [ ] Keyboard navigation works

---

## 6.3 Iteration Loops

```
┌─────────────────────────────────────────────────────────┐
│                   ITERATION LOOP                        │
├─────────────────────────────────────────────────────────┤
│                                                         │
│   ┌─────────┐    ┌─────────┐    ┌─────────┐           │
│   │  BUILD  │───▶│  TEST   │───▶│ REVIEW  │           │
│   └─────────┘    └─────────┘    └─────────┘           │
│        ▲                              │                │
│        │         ┌─────────┐          │                │
│        └─────────│   FIX   │◀─────────┘                │
│                  └─────────┘                           │
│                                                         │
│   Loop continues until:                                │
│   ✓ Zero P0 bugs                                       │
│   ✓ Zero P1 bugs                                       │
│   ✓ All automated tests pass                          │
│   ✓ All device tests pass                             │
│   ✓ Designer sign-off                                 │
│   ✓ PMM sign-off                                      │
│   ✓ Engineering sign-off                              │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### Bug Severity Definitions

| Severity | Definition | SLA |
|----------|------------|-----|
| P0 | Site broken, major feature unusable | Fix before next gate |
| P1 | Noticeable issue, workaround exists | Fix within iteration |
| P2 | Minor issue, cosmetic | Fix if time permits |
| P3 | Enhancement, nice-to-have | Backlog |

---

## 6.4 Final QA Gate

```
GATE 6.4: Launch Readiness Review
├── Automated Tests
│   ├── [ ] E2E suite: 100% pass
│   ├── [ ] Visual regression: 0 unreviewed changes
│   ├── [ ] Accessibility: 0 violations
│   ├── [ ] Performance: All budgets met
│   └── [ ] Lighthouse: ≥90 all categories
│
├── Device Testing
│   ├── [ ] All P0 devices tested
│   ├── [ ] All P1 devices tested
│   └── [ ] Zero P0/P1 bugs remaining
│
├── Stakeholder Sign-off
│   ├── [ ] Designer: Visual quality approved
│   ├── [ ] PMM: Content and messaging approved
│   ├── [ ] Engineer: Technical quality approved
│   └── [ ] PM: Scope complete
│
├── Pre-Launch Checklist
│   ├── [ ] Analytics configured
│   ├── [ ] Error tracking configured (Sentry)
│   ├── [ ] CDN cache warmed
│   ├── [ ] DNS configured
│   ├── [ ] SSL certificate valid
│   ├── [ ] Redirects configured
│   ├── [ ] robots.txt configured
│   ├── [ ] sitemap.xml generated
│   ├── [ ] Open Graph tags configured
│   ├── [ ] Favicon set configured
│   └── [ ] 404 page designed and built
│
└── LAUNCH APPROVED: [ ] Yes / [ ] No
```

---

# Timeline Summary

```
Week 1-2:   Phase 1 — Foundation & Infrastructure
            ├── CDN setup
            └── Deferred 3D loading

Week 3-4:   Phase 2 — Performance
            ├── Frame-rate guard
            └── Asset optimization

Week 5-7:   Phase 3 — Mobile
            ├── Mobile layout design & build
            └── Mobile performance

Week 8-10:  Phase 4 — Media Production
            ├── Video integration
            ├── Audio integration
            └── Photography

Week 11-12: Phase 5 — Accessibility
            ├── Core a11y
            ├── Reduced motion
            └── Plain fallback

Week 13-16: Phase 6 — QA & Polish
            ├── Automated testing
            ├── Device lab testing
            └── Iteration loops until launch-ready
```

---

# Resource Allocation

| Role | Allocation | Responsibilities |
|------|------------|------------------|
| Staff Engineer | 100% | Implementation, performance, testing |
| Staff Designer | 50% | Design systems, mobile layouts, QA |
| Staff PMM | 25% | Content strategy, messaging, analytics |
| PM | 50% | Coordination, gates, stakeholder mgmt |

---

# Risk Register

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| 3D performance on low-end devices | High | High | Early device testing, aggressive fallbacks |
| Safari WebGL bugs | Medium | High | Dedicated Safari testing, known issue tracking |
| Video encoding complexity | Medium | Medium | Use managed service (Mux/Cloudinary) |
| Scope creep | High | Medium | Strict gate sign-offs, change request process |
| Content delivery delays | Medium | High | Placeholder content, parallel workstreams |

---

# Success Metrics

| Metric | Target | Measurement |
|--------|--------|-------------|
| Lighthouse Performance | ≥ 90 | Automated CI |
| Lighthouse Accessibility | 100 | Automated CI |
| Core Web Vitals | All green | Real User Monitoring |
| Device coverage | 95% of traffic | Analytics |
| Time to Interactive | < 3s | WebPageTest |
| Bounce rate reduction | 20% vs baseline | Analytics |
| Session duration increase | 30% vs baseline | Analytics |

---

# Appendix: Recursive Loop Protocol

Each phase follows this recursive improvement protocol:

```
function recursiveImprovement(phase) {
  while (!meetsAcceptanceCriteria(phase)) {

    // 1. Build
    implement(phase.tasks);

    // 2. Automated Check
    runAutomatedTests();
    if (hasBlockingFailures()) {
      fix(failures);
      continue;
    }

    // 3. Manual Review
    conductManualReview();
    if (hasIssues()) {
      prioritize(issues);
      fix(p0Issues);
      fix(p1Issues);
      continue;
    }

    // 4. Stakeholder Review
    getStakeholderFeedback();
    if (hasRevisions()) {
      implement(revisions);
      continue;
    }

    // 5. Gate Check
    if (passesGate(phase)) {
      signOff(phase);
      return SUCCESS;
    }
  }
}
```

Each loop iteration is timeboxed to 2-3 days maximum. If a phase requires more than 3 iterations, escalate to PM for scope review.

---

*Document Version: 1.0*
*Created: 2026-11-28*
*Last Updated: 2026-11-28*
