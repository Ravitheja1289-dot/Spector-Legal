# Specter Design Philosophy & Architecture

This document serves as the absolute source of truth for all UI, UX, and aesthetic decisions for the Specter platform. It must be strictly referenced for all future design iterations to maintain the ultra-premium feel.

## 1. Core Identity & Inspiration
The goal of Specter's design is to feel like an incredibly expensive, high-end, and perfectly engineered application. Users must instantly feel they are using a top-tier enterprise platform. 
- **Keywords**: Premium, Vercel-inspired, Apple-like, Stealthy, Pixel-perfect, Fluid.
- **Inspirations**: 
  - **Vercel**: Pitch-black cards, ultra-thin subtle borders (`#222222`), perfect icon-to-text sizing (`16px` icons with `13/14px` text), and absolute minimalism in dark mode.
  - **Apple**: Pristine white light mode, deep OLED blacks in dark mode, frosted glass elements, and hyper-fluid animations.
  - **Linear**: Stealthy grays for hover states (`#0A0A0A` to `#111111`), sleek typography.

## 2. Color Palette & Theming
The platform heavily leverages standard variables in `globals.css` to seamlessly map colors. 

### Light Mode (Apple Aesthetic)
- **Background**: `#FFFFFF` (Pure White) and `#F5F5F7` (Apple Light Gray).
- **Cards/Panels**: Pure white with subtle, high-end shadows (`shadow-sm`) and extremely fine borders (`border-[#E5E7EB]`).
- **Text**: `#1D1D1F` (Apple Dark Gray) for primary, `#6B7280` for secondary.

### Dark Mode (Vercel Stealth Aesthetic)
- **Background**: `#000000` (Pure Black). Everything anchors on pure black.
- **Cards/Panels**: `bg-card` maps to `#000000` (Pure Black). We **do not** use heavy, washed-out ash grays (`#1D1D1F`) for cards because it muddies the aesthetic.
- **Borders**: `#222222`. Cards are separated from the background purely by this ultra-sleek, barely-there border line.
- **Hover/Subtle Elevation**: `#0A0A0A` or `#111111`. Used for hovering over rows, inner muted containers, and secondary backgrounds.
- **Text**: `#EDEDED` (Soft White) to reduce eye strain, never pure white.

### Contextual Colors
- Use colors strictly for meaning, never for arbitrary decoration.
- **Progress Bars / Status**: 
  - `Green`: Healthy / Under 50%.
  - `Yellow`: Warning / Reaching capacity (50% to 94%).
  - `Red`: Critical / Exhausted (95%+).

## 3. Typography & Sizing Proportions
- **Font**: Inter (`--font-sans`). Use Semibold for headers and Medium for small labels to ensure legibility.
- **Sizing Ratios (Vercel Standard)**: 
  - Standard UI Text: `text-[13px]` or `text-[14px]`.
  - Icon Sizes: `w-4 h-4` (`16px`) to match `13px` text, or `w-[18px] h-[18px]` to match `14px` text. Icons must never overwhelm the text.
- **Spacing**: Use tight, engineered padding (e.g., `py-1.5 px-2.5` for navigation items) rather than bulky spacing.

## 4. UI Elements & Microinteractions
- **Scrollbars**: Must be custom-styled. Translucent white (`rgba(255, 255, 255, 0.15)`) in dark mode, and black in light mode. Never default browser scrollbars.
- **Avatars**: Use sleek gradients (e.g., `bg-gradient-to-br from-indigo-500 to-purple-500`) with crisp white initials. 

## 5. Animations & Performance (Zero-Lag Philosophy)
Animations must feel effortlessly smooth and incredibly expensive. We prioritize hardware-accelerated APIs over laggy DOM transitions.
- **Theme Toggling**: Do **NOT** use global CSS `* { transition: ... }` as it forces the browser to recalculate thousands of nodes simultaneously, causing severe lag.
  - **Solution**: Use the native **View Transitions API** (`document.startViewTransition()`). It takes a GPU snapshot of the screen and performs a perfect, zero-lag crossfade.
- **Segmented Controls / Tabs**: Use `framer-motion` with the `layoutId` prop. This allows a highlighted "pill" to physically slide between active states seamlessly (e.g., in the Light/Dark/System toggle).
- **Page Transitions**: Wrap routes in a `<Template>` component using `framer-motion` or Tailwind's `animate-in fade-in slide-in-from-bottom-2` to softly drift content into place over `500ms`.

## 6. Anti-Patterns (What NEVER to do)
- **NO Heavy Grays in Dark Mode**: Never use `#1D1D1F` or `#27272A` as a primary card background. It destroys the sleek Vercel aesthetic. Stick to `#000000` with `#222222` borders.
- **NO Laggy CSS**: Never apply `transition-all` to universal selectors (`*`).
- **NO Clutter**: Let elements breathe. If a card is on a black background, let it be black and rely on the border. Don't add unnecessary fills.
- **NO Oversized Icons**: Do not use `24px` icons with `14px` text. Always keep the icon relative to the font cap height.
