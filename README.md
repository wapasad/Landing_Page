# Veltrix — Premium Landing Page

A modern, fully responsive, interactive landing page built with **HTML5, CSS3, and Vanilla JavaScript** (no frameworks). Features a complete design system with dark mode, scroll animations, an interactive product showcase, testimonial slider, pricing toggle, FAQ accordion, validated contact form, and more.

## Tech Stack

- **HTML5** — semantic, accessible structure with full SEO meta
- **CSS3** — design tokens (CSS variables), glassmorphism, gradients, responsive grid
- **Vanilla JS (ES6+)** — IntersectionObserver, animated counters, slider, theme toggle

## Folder Structure

```
project/
│
├── index.html      # Markup (all 18 sections + SEO/meta)
├── style.css        # Design system, dark mode, responsive, animations
├── script.js        # All interactions (no frameworks)
├── package.json     # Optional local server config
└── assets/
    ├── images/      # (placeholder for future image assets)
    └── icons/       # (placeholder for future icon assets)
```

## Run Locally

**Option 1 — Just open the file (zero setup):**

Double-click `index.html`, or run:

```bash
open index.html        # macOS
xdg-open index.html    # Linux
start index.html       # Windows
```

**Option 2 — Local dev server (optional):**

```bash
# Using npx (no install needed)
npx serve .

# Or with the included package
npm install
npm start
```

## Features

- Sticky blurred navbar with scroll-aware background + active link spy
- Mobile hamburger menu with slide animation
- Dark mode toggle (persisted in `localStorage`)
- Scroll-reveal animations (fade-up / fade-left / fade-right / scale)
- Animated counters triggered on viewport entry
- Interactive product showcase with tabs (Performance / Analytics / Automation / Security)
- Auto-playing testimonial slider with dots, arrows, pause-on-hover, keyboard nav
- Pricing cards with monthly/yearly toggle
- FAQ accordion (one open at a time)
- Contact form with client-side validation, loading state, and success message
- Scroll progress bar, back-to-top button, custom desktop cursor
- Full responsive design (320px → 1920px) using `clamp()`
- Accessibility: semantic HTML, ARIA labels, keyboard nav, focus states, `prefers-reduced-motion`
