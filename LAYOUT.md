# LAYOUT.md — UI & UX Specification

> **Read Between the Lines** — Daily 3-minute deadpan observational gag & word-play game + 1 relatable daily poll.

---

## 1. Viewport & Responsive Shell

- **Target Baseline**: `390×844` portrait mobile-first, scaling cleanly from `320×568` small phones up to desktop monitors.
- **Outer Canvas**: Seamless full-bleed `#FAF9F6` background across the entire browser window (no boxed desktop drop-shadows or marketing sidebars).
- **Centered Editorial Column**:
  - `w-full max-w-[420px] mx-auto h-[100dvh] flex flex-col`
  - Safe-area padding for iOS notch/Dynamic Island, home indicator, and Capacitor 8 shells:
    - Top: `pt-[max(12px,env(safe-area-inset-top))]`
    - Bottom: `pb-[max(16px,env(safe-area-inset-bottom))]`
    - Horizontal: `px-4` (`16px`)
- **Keyboard-Free Stability**: All gameplay interactions use `>=44px` tap targets inside the card—never triggering the native OS keyboard or shifting `100dvh`.
- **Short-Viewport Fallback (`height < 700px` or expanded Mobile Safari/Chrome toolbars)**:
  - Top bar and segmented step bar remain pinned (`shrink-0`).
  - Active card body scrolls smoothly inside (`overflow-y-auto overscroll-contain`), keeping the primary action button reachable in the bottom thumb zone.
- **Touch & Interaction Hygiene**:
  - Every interactive control enforces `min-h-[44px] min-w-[44px]` (`48px` for primary option rows and CTAs) and `touch-action: manipulation`.
  - Zero hover-only states; `:active` press states (`scale-[0.99]` or subtle ink tint) give crisp tactile feedback on touch and mouse alike.

---

## 2. Above-the-Fold Wireframe (`390×844`)

```text
┌──────────────────────────────────────┐  ▲ env(safe-area-inset-top)
│ Read Between the Lines   🔥3  📅  ⚙  │  Zone 1: Editorial Top Bar (52px)
│ No. 042 · Dec 19                     │
├──────────────────────────────────────┤
│ [━━━━━━] [━━━━━━] [──────] [ Poll ]  │  Zone 2: 4-Step Bar (28px)
│                                      │
│  ┌────────────────────────────────┐  │
│  │ CORPORATE SUBTEXT      Try 1/2 │  │
│  │                                │  │
│  │ “Let’s take this offline so we │  │
│  │  respect everyone’s calendar.” │  │
│  │                                │  │
│  │ ┌────────────────────────────┐ │  │  Zone 3: Single Active Card
│  │ │ A  Schedule a 2-hour sync  │ │  │  (flex-1, calm vertical center,
│  │ └────────────────────────────┘ │  │   1px hairline border, 12px radius)
│  │ ┌────────────────────────────┐ │  │
│  │ │ B  Stop talking right now  │ │  │
│  │ └────────────────────────────┘ │  │
│  │ ┌────────────────────────────┐ │  │
│  │ │ C  Wi-Fi is unstable       │ │  │
│  │ └────────────────────────────┘ │  │
│  │                                │  │
│  │ ── Deadpan Footnote (on lock)  │  │
│  │ [          Next →            ] │  │  >=48px Primary CTA (post-answer)
│  └────────────────────────────────┘  │
│                                      │
└──────────────────────────────────────┘  ▼ env(safe-area-inset-bottom)
```

---

## 3. Navigation & Bottom Sheets

- **Minimal Editorial Top Bar (`52px`, single row + edition subline)**:
  - **Left**: Compact serif wordmark (`Read Between the Lines`) + tabular monospace subline (`No. 042 · Dec 19`, accompanied by a muted `PRACTICE` badge when viewing an Archive issue).
  - **Right**: Three `44×44px` icon buttons (`gap-1`), avoiding any bottom tab bar collision with Mobile Safari's URL bar:
    1. **Streak & Stats**: Current/max streak, games played, and 1st-read vs. 2nd-look accuracy breakdown.
    2. **Archive**: Lists past dates available in `/daily.json`. Selecting a past date loads it in **Practice Mode** (playable anytime without altering today's live streak). Includes a `"Back to Today"` action.
    3. **Help & Settings**: Concise 3-bullet `"How to Play"` rules + **Warm Dark Mode** toggle + **High-Contrast Mode** toggle.
- **Bottom Sheet Pattern**:
  - Slides up (`240ms cubic-bezier(0.22, 1, 0.36, 1)`) over a `bg-black/25` scrim, `max-w-[420px] mx-auto`, `rounded-t-2xl`, `pb-[max(20px,env(safe-area-inset-bottom))]`.
  - Dismissible via `44×44px` close (`✕`) button, backdrop tap, or `Escape`. Respects `prefers-reduced-motion` (switches slide to instant fade).

---

## 4. Core Flow & Screen States

### Steps 1–3: Gag & Word-Play Cards (Up to 2 Tries)
- **Segmented Step Bar**: 4 hairline ticks (`01`, `02`, `03`, `Poll`). Active step fills in primary ink; resolved steps show compact status glyphs (`●` 1st try, `◐` 2nd try, `○` missed).
- **Card Anatomy**:
  - **Meta Row**: Small-caps monospace category tag (e.g., `CORPORATE SUBTEXT`, `DEADPAN WORDPLAY`, `SOCIAL TRANSLATION`) on the left; attempt counter (`Try 1/2` → `Last Try`) on the right.
  - **Prompt**: Editorial serif (`1.25rem` / `20px`, `leading-snug`) for high scannability.
  - **Choices**: 3–4 stacked full-width buttons (`min-h-[48px]`, `px-3.5 py-2.5`, `rounded-lg`), prefixed with monospace index (`A`–`D`).
- **Two-Try Resolution**:
  1. **1st Tap Correct (`2 pts`)**: Option locks with solid editorial accent + `● First Read`. The **Deadpan Footnote** expands cleanly below (`200ms ease-out`) alongside a full-width `min-h-[48px]` `"Next →"` button.
  2. **1st Tap Wrong**: Chosen option dims with subtle strikethrough and reveals a dry 1-line **Nudge** above the choices (e.g., *"Too charitable. Try colder."*). Remaining options stay tappable for Try 2.
  3. **2nd Tap Correct (`1 pt`) or Miss (`0 pts`)**: Marks `◐ Second Look` (if hit) or highlights the true answer with `○ Missed the Subtext` (if missed), reveals the **Deadpan Footnote**, and shows `"Next →"` (`"To the Daily Poll →"` on Step 3).

### Step 4: The Daily Poll ("The Daily Pulse")
- **Placement**: Dedicated closing step immediately following Gag 3, before the final summary card.
- **Interaction & Static-First Tally**:
  - Displays 1 relatable deadpan question + 2–4 `min-h-[48px]` option rows.
  - On tap, combines baseline vote counts from `/daily.json` with `+1` local vote persisted in `localStorage` (zero API keys in frontend code; cleanly replaceable with an optional edge counter endpoint later).
- **Result Animation**:
  - Option buttons morph in place into horizontal split bars; fill width transitions from `0%` to final percentage (`400ms cubic-bezier(0.22, 1, 0.36, 1)`) while tabular numerals count up.
  - User's selection displays a quiet `"Your camp"` pill.
  - After a `150ms` beat, a 1-line deadpan poll verdict fades in below, paired with `"See Today's Clipping →"`.

### Final State: Summary & Share Card ("Today's Clipping")
- **Visual Format**: Styled as an editorial newspaper clipping inside the single card container—hairline rules, issue metadata, 3-round result row, poll camp percentage, and deadpan rank headline:
  - `6/6 pts`: *Certified Subtext Coroner*
  - `4–5/6 pts`: *Fluently Passive-Aggressive*
  - `2–3/6 pts`: *Took the Email at Face Value*
  - `0–1/6 pts`: *Dangerously Sincere*
- **Share Output & Actions**:
  - Primary `min-h-[48px]` `"Copy Result"` CTA (+ native Web Share API `"Share…"` button when `navigator.share` is available on iOS/Android/Capacitor).
  - Plain-text clipboard payload:
    ```text
    Read Between the Lines · No. 042
    ⬛🟨⬛ · 📊 64% camp
    Rank: Fluently Passive-Aggressive
    ```
  - Emoji legend:
    - Standard mode: `⬛` 1st try · `🟨` 2nd try · `⬜` missed
    - High-Contrast mode: `🟦` 1st try · `🟧` 2nd try · `⬜` missed (paired with on-screen `● / ◐ / ○` glyphs so color alone never carries meaning).

---

## 5. Theme Tokens & Typography

| Token | Warm Paper (Default) | Warm Dark (`#161514`) | High-Contrast (Light / Dark) |
| :--- | :--- | :--- | :--- |
| **Canvas** | `#FAF9F6` | `#161514` | `#FFFFFF` / `#000000` |
| **Card Surface** | `#FFFFFF` | `#1F1E1C` | `#FFFFFF` / `#0A0A0A` |
| **Hairline Border** | `#E6E2DA` (`1px`) | `#2E2C29` (`1px`) | `#111111` / `#F5F5F5` (`2px`) |
| **Primary Ink** | `#1C1B19` | `#F2EFE9` | `#000000` / `#FFFFFF` |
| **Muted Ink** | `#6B665E` | `#A09A90` | `#262626` / `#D9D9D9` |
| **1st-Try Hit** | `#2D4A3E` (Forest) | `#5B8C77` | `#005A9C` / `#4DA6FF` |
| **2nd-Try Nudge** | `#9A6B2F` (Ochre) | `#C9934B` | `#B34700` / `#FF944D` |
| **Miss / Stale** | `#8C3B32` (Brick) | `#C4685E` | `#595959` / `#A6A6A6` |

- **Typography Stack**:
  - *Editorial Prompts & Masthead*: Crisp serif (`"Newsreader"`, `"Instrument Serif"`, `Georgia`, `serif`).
  - *Options, Buttons & Footnotes*: Clean sans (`"Inter"`, `system-ui`, `-apple-system`, `sans-serif`).
  - *Folio Counters, Badges & Percentages*: Tabular monospace (`font-variant-numeric: tabular-nums`).
- **Zero Clutter Rule**: No gradients, no banner slots, no confetti explosions, and all transitions capped at `150ms–400ms` ease-out.

---

## 6. `/daily.json` Layout Data Contract

The UI reads `/daily.json` at startup and falls back gracefully to a bundled hardcoded issue (`src/data/fallbackDaily.ts`) if offline or missing:

```json
{
  "current": {
    "id": "2026-12-19",
    "issueNumber": 42,
    "dateLabel": "Dec 19",
    "gags": [
      {
        "id": "g1",
        "category": "CORPORATE SUBTEXT",
        "prompt": "“Per my last email, just circling back so nothing falls through the cracks.”",
        "options": [
          "I am genuinely worried about structural floor gaps.",
          "Scroll up four inches and read what I already wrote.",
          "Let's invite six more stakeholders to brainstorm.",
          "I forgot what we were working on."
        ],
        "correctIndex": 1,
        "nudge": "Too literal. Think colder and slightly more exhausted.",
        "footnote": "In office physics, 'the cracks' refers exclusively to your unread inbox."
      }
    ],
    "poll": {
      "id": "p1",
      "question": "When someone waves at you from 40 feet away, when do you make eye contact?",
      "options": [
        { "label": "Immediately, then suffer 9 seconds of awkward walking", "baseVotes": 612 },
        { "label": "Pretend to inspect a very urgent text until 6 feet out", "baseVotes": 1088 }
      ],
      "verdict": "Most readers chose tactical phone acting over sustained corridor intimacy."
    }
  },
  "archive": []
}
```
