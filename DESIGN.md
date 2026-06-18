# Specter Design Philosophy

## Core Identity
The goal of Specter's design is to feel like the entrance to a premium, professional software product—not a marketing website or landing page. Users should feel they are using a high-end application.
- **Keywords**: Premium, Enterprise, Serious, Legal, Professional, Minimal, Quietly confident.
- **Inspiration**: Linear, Vercel, Notion, Arc Browser, Cursor.

## Color Palette
The design language relies on strict, dark monochrome tones with a single, highly controlled accent color.
- **Background**: `#000000` (Pure Black)
- **Panels/Cards**: `#0A0A0A` to `#111111` (Very Dark Grays)
- **Borders/Separators**: `#1F1F1F`
- **Primary Text**: `#FFFFFF` (Pure White)
- **Secondary Text**: `#A1A1AA` (Muted Zinc)
- **Accent Color**: `#F97316` (Premium Orange) — Used strictly for highlights, active selections, focus rings, and subtle glows. *No bright gradients, no flashy marketing colors.*

## Typography
- **Primary Font**: Inter (`--font-sans`)
- **Headings**: Semibold or Bold, often with tight letter spacing (`tracking-tight`) to feel modern and structural.
- **Body/Labels**: Light to Medium weights. Small, subtle text used for helper text, labels, and legal disclaimers.

## Layout & Structure
- **Viewport**: Enforce single-viewport constraints (`100dvh`, `overflow-hidden`) wherever possible. Avoid scrolling unless absolutely necessary inside constrained panels.
- **Composition**: Centered cards for focused tasks (like onboarding steps) or clean split-screen layouts (like the auth screen).
- **Responsiveness**: Maintain the premium feel on mobile. Split screens collapse into columns (visuals/videos on top, interactive forms fixed at the bottom).

## UI Elements & Microinteractions
- **Components**: Built heavily on `shadcn/ui` and raw Tailwind CSS, adapted to the exact hex codes above.
- **Interactions**:
  - Subtle hover effects (`hover:border-[#F97316]/50`, `hover:scale-[1.02]`, `hover:bg-[#151515]`).
  - Smooth, refined transitions (`transition-all duration-200 ease-out`).
  - Subtle glows using low-opacity gradients (e.g., `bg-[#F97316]/10` or `shadow-[0_0_15px_rgba(249,115,22,0.1)]`).
- **Rule of Thumb**: No exaggerated motion. The interface should feel *expensive* and highly responsive to user input.

## Anti-Patterns (What NOT to do)
- **Do NOT** add marketing fluff (testimonials, feature grids, pricing tables).
- **Do NOT** use generic gradients or flashy animations.
- **Do NOT** use bright, generic default colors (plain red, blue, green).
- **Do NOT** allow layout to scroll on the root or entry screens unless dictated by extreme constraint (e.g. very small mobile viewports with massive forms).
