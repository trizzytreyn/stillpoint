# Stillpoint — v1 Prototype Technical & Product Specification

> **Working Title:** Stillpoint *(placeholder — easily renamed in `app.json`)*  
> **Target Stack:** React Native + Expo (TypeScript, Expo Router) + Expo EAS Build (iOS & Android from Linux/Windows)  
> **Core Principle:** 100% offline-first, serverless, privacy-first daily philosophical check-in that feels like a crafted pocket object rather than a web form.

---

## 1. Product Intent & App Store Guideline 4.2 Strategy

Stillpoint delivers a ~90-second daily mental check-in rooted in three philosophical traditions (**Stoicism**, **Zen Buddhism**, and **Taoism**). Rather than acting as a static questionnaire, each session adapts via shallow branching, responds with intentional haptics and motion, and concludes with a tailored reflection plus an optional 30–60 second interactive micro-practice.

**How v1 satisfies Apple App Store Guideline 4.2 (Minimum Functionality):**
- **Interactive micro-practices:** Haptically paced breathwork, interactive dichotomy-of-control sorting, and gesture-based friction release — tangible native utility beyond reading text.
- **Native device integration:** Intentional `expo-haptics` tactile feedback, smooth 60fps `react-native-reanimated` transitions, automatic iOS/Android system dark mode, and configurable local daily reminder notifications (`expo-notifications`).
- **Ongoing daily utility:** Shallow branching ensures sessions adapt to the user's current mental state, while an optional on-device Reflection Log provides continuity for users who choose to enable it.

---

## 2. Core User Flow & Screen Architecture

Navigation uses **Expo Router** with a minimal, calm stack (no heavy tab bar clutter):

1. **Home (`app/index.tsx`)**
   - Subtle date/time-of-day greeting (e.g., *"Tuesday Morning"*).
   - Three tactile tradition cards (**Stoicism**, **Zen Buddhism**, **Taoism**) displaying each tradition's title, one-line ethos, and subtle accent mark.
   - Secondary quiet action: **"Choose for me"** (selects a tradition for the session).
   - Minimal header icons: **Reflection Log** (visible only when opt-in log is enabled) and **Settings** (gear/sliders icon).

2. **Check-In Session (`app/session/[traditionId].tsx`)**
   - Single-card focus with a hairline progress indicator at top and a quiet back/close control.
   - 4–6 cards per session (~90 seconds total), driven entirely by the tradition's JSON graph.
   - Smooth horizontal/fade card transitions (`react-native-reanimated`) and subtle haptic ticks on selection and step advance.
   - Zero required typing; optional ephemeral one-line scratchpad card where appropriate (never persisted).

3. **Reflection & Micro-Practice (`app/session/reflection.tsx`)**
   - Displays the resolved **Reflection** in the chosen tradition's editorial voice:
     - Short title / aphorism
     - 2–4 sentence tailored reflection addressing the user's session state
     - Grounded quote / attribution from the tradition
   - Primary CTA: **Begin 45s Practice** (launches the matched interactive micro-practice inline or in a focused modal state).
   - Secondary CTA: **Finish & Clear** (returns to Home and purges all in-memory session answers; if opt-in Reflection Log is enabled, appends only `{ date, traditionId, reflectionTitle, reflectionBody }`).

4. **Settings (`app/settings.tsx` — modal)**
   - **Daily Reminder:** Toggle on/off + native time picker (`expo-notifications`).
   - **Local Reflection Log:** Toggle on/off (**OFF by default**). Clear privacy note explaining that answers are never saved and only final reflections are kept locally on-device when enabled.
   - **Wipe Local Log:** One-tap destructive action with confirmation (shown when log has entries).
   - **Appearance:** System (default), Light (Paper), Dark (Obsidian).

5. **Reflection Log (`app/log.tsx` — modal/push, opt-in only)**
   - Clean, reverse-chronological list of past saved reflections (date, tradition badge, reflection title & body).
   - Swipe or button to delete an individual entry.

---

## 3. Check-In Engine & Question Formats

### Supported Card Types (`QuestionType`)
1. `single_choice`: 2–4 clean tactile option cards. Tapping selects with `Haptics.impactAsync(Light)` and can auto-advance after a crisp ~220ms beat (or advance via Continue).
2. `scale`: 5-point tactile stepped selector/slider (e.g., *Scattered → Still*, *Heavy → Light*) with `Haptics.selectionAsync()` on each detent.
3. `chips`: Multi-select pill chips (e.g., *"What's pulling at your attention?"*, select 1–3) with `Haptics.selectionAsync()`.
4. `ephemeral_note`: Optional single-line text input (e.g., *"Name one thing you're carrying right now — this vanishes when you finish."*), always skippable with one tap.

### Shallow Branching & Reflection Resolution
- **Graph traversal:** Each question defines a default `nextQuestionId?: string | null` (null = end of check-in). Individual options in `single_choice` (or low/mid/high buckets in `scale`) can override `nextQuestionId` to create 1–2 levels of branching without complex scripting.
- **Tag accumulation:** Each chosen option or scale range emits 1–2 semantic tags (e.g., `overwhelmed`, `anxious`, `control_friction`, `scattered`, `grounded`, `restless`).
- **Deterministic outcome matching:** At session end, the engine tallies emitted tags and selects the highest-scoring `ReflectionOutcome` in that tradition's JSON (with a guaranteed fallback default outcome). Each outcome pairs a tailored reflection with one of the three native micro-practices.

---

## 4. Interactive Micro-Practices (v1)

Every micro-practice runs 30–60 seconds, works 100% offline, and uses haptics + Reanimated:

| Practice ID | Name | Best Paired With | Interaction & Haptics |
|---|---|---|---|
| `breath_pacer` | **Paced Stillness** | Zen, Taoism, Stoicism | Expanding/contracting ink ring (e.g., 4s inhale / 2s hold / 6s exhale, 3–4 cycles) with gentle haptic cues at phase transitions. |
| `control_sort` | **Within / Beyond** | Stoicism | 3–4 short prompts (or user's ephemeral note) presented as cards; user taps/swipes left (*Beyond my control — release*) or right (*Within my control — act*), with distinct light/medium haptic feedback. |
| `release_gesture` | **Letting Go** | Taoism, Zen | User presses and holds a tactile stone/ripple circle for 5–8 seconds while a subtle haptic pulse builds and fades to calm stillness, symbolizing releasing resistance. |

---

## 5. Philosophical Traditions & Editorial Voice (v1)

| Tradition | File | Editorial Voice | Accent (Light / Dark) | Core Themes |
|---|---|---|---|---|
| **Stoicism** | `src/content/stoicism.json` | Crisp, direct, grounded, pragmatic. Short declarative sentences. | `#A65D43` / `#C97E63` (Warm Clay) | Agency, dichotomy of control, obstacle as path, clarity of action. |
| **Zen Buddhism** | `src/content/zen.json` | Spare, spacious, present-tense. Minimalist phrasing with breathing room. | `#556B57` / `#7E9A80` (Ink Moss) | Present awareness, observing thoughts without clinging, breath, beginner's mind. |
| **Taoism** | `src/content/taoism.json` | Fluid, metaphorical, unhurried. Nature imagery (water, wind, valley). | `#4B6977` / `#7396A6` (River Slate) | Effortless action (*wu wei*), yielding to friction, patience, natural rhythm. |

---

## 6. Modular JSON Schema & TypeScript Contract

Adding or editing a philosophy requires only adding/editing a JSON file under `src/content/` and registering it in `src/content/index.ts`. Zero UI changes required.

```ts
export type TraditionId = 'stoicism' | 'zen' | 'taoism' | (string & {});

export type QuestionType = 'single_choice' | 'scale' | 'chips' | 'ephemeral_note';

export type MicroPracticeType = 'breath_pacer' | 'control_sort' | 'release_gesture';

export interface QuestionOption {
  id: string;
  label: string;
  sublabel?: string;
  tags: string[];
  nextQuestionId?: string | null; // Overrides question-level nextQuestionId
}

export interface ScaleConfig {
  minLabel: string;
  maxLabel: string;
  steps: 5; // 1..5 discrete haptic detents
  lowTags: string[];   // steps 1-2
  midTags: string[];   // step 3
  highTags: string[];  // steps 4-5
  lowNextQuestionId?: string | null;
  midNextQuestionId?: string | null;
  highNextQuestionId?: string | null;
}

export interface QuestionNode {
  id: string;
  type: QuestionType;
  prompt: string;
  subtitle?: string;
  options?: QuestionOption[];     // Used by single_choice & chips
  maxSelections?: number;         // Used by chips (default 3)
  scale?: ScaleConfig;            // Used by scale
  placeholder?: string;           // Used by ephemeral_note
  nextQuestionId?: string | null; // Default next node; null ends session
}

export interface MicroPracticeConfig {
  type: MicroPracticeType;
  title: string;
  instruction: string;
  durationSeconds: number;
  // Optional practice-specific copy (e.g., breath cadence or sort prompts)
  items?: string[];
  breathPattern?: { inhale: number; hold: number; exhale: number; cycles: number };
}

export interface ReflectionOutcome {
  id: string;
  matchTags: string[];            // Tags scored against session answers
  title: string;
  body: string;                   // 2-4 concise sentences in tradition's voice
  quote: {
    text: string;
    attribution: string;
  };
  practice: MicroPracticeConfig;
}

export interface TraditionPack {
  id: TraditionId;
  name: string;
  tagline: string;
  accentLight: string;
  accentDark: string;
  entryQuestionId: string;
  questions: Record<string, QuestionNode>;
  outcomes: ReflectionOutcome[];
  fallbackOutcomeId: string;
}
```

A lightweight runtime validator (`src/engine/validatePack.ts`) verifies on load (and in unit tests) that every `entryQuestionId`, `nextQuestionId`, and `fallbackOutcomeId` resolves cleanly and has no cycles.

---

## 7. Visual Design System & Tactile Polish

### Color Palette
- **Light Mode (Default — Warm Tactile Paper):**
  - Background: `#F6F2EA` (warm bone/parchment)
  - Surface / Card: `#FBF9F5` with hairline border `#E5DED2`
  - Primary Ink: `#1E1D1B`
  - Secondary Ink: `#635E56`
- **Dark Mode (Automatic via System — Quiet Obsidian):**
  - Background: `#121211` (warm charcoal)
  - Surface / Card: `#1B1B19` with hairline border `#2C2B28`
  - Primary Ink: `#EFECE6`
  - Secondary Ink: `#9B968D`

### Typography
- **Display / Questions / Reflections:** `Newsreader` (serif — editorial, literary warmth) via `@expo-google-fonts/newsreader`.
- **UI / Controls / Labels:** `Plus Jakarta Sans` (clean, legible humanist sans) via `@expo-google-fonts/plus-jakarta-sans`.
- Generous line height (`1.45–1.55`), generous padding (`24px` screen margins), no cramped forms.

### Haptics Map (`expo-haptics`)
- Card option tap / chip toggle: `selectionAsync()`
- Scale detent change: `selectionAsync()`
- Step advance / card transition: `impactAsync(ImpactFeedbackStyle.Light)`
- Breath pacer phase shift: `impactAsync(ImpactFeedbackStyle.Light)`
- Micro-practice completion: `notificationAsync(NotificationFeedbackType.Success)`

---

## 8. Privacy, Persistence & Local Notifications

- **Ephemeral by default:** Session answers (`answers`, `tags`, `ephemeralNote`) live strictly in React state and are cleared when the user exits or finishes a session.
- **Local storage (`@react-native-async-storage/async-storage`):**
  - `stillpoint:prefs` → `{ themeMode: 'system' | 'light' | 'dark', reminderEnabled: boolean, reminderHour: number, reminderMinute: number, logEnabled: boolean, lastTraditionId?: string }`
  - `stillpoint:log` → `ReflectionLogEntry[]` (written **only** when `logEnabled === true`; stores `{ id, dateISO, traditionId, title, body }` — never raw answers or ephemeral notes).
- **Daily Reminders (`expo-notifications`):**
  - Requests permission only when the user enables the toggle in Settings (never on cold launch).
  - Schedules a single repeating daily local notification (`SchedulableTriggerInputTypes.DAILY`) with calm, non-pushy copy (e.g., *"A quiet minute is waiting."*).

---

## 9. Tech Stack & Project Structure

- **Framework:** Expo (managed workflow, TypeScript strict mode) + Expo Router
- **Animations & Gestures:** `react-native-reanimated`, `react-native-gesture-handler`, `react-native-safe-area-context`
- **Native Capabilities:** `expo-haptics`, `expo-notifications`, `expo-font`, `@react-native-async-storage/async-storage`
- **Build Pipeline:** `eas.json` configured with `development`, `preview` (TestFlight / internal), and `production` profiles for cloud iOS builds from Linux/Windows.

```text
stillpoint/
├── app/
│   ├── _layout.tsx                 # Fonts, ThemeProvider, GestureHandlerRootView, Stack
│   ├── index.tsx                   # Home: tradition cards + "Choose for me"
│   ├── settings.tsx                # Modal: reminders, opt-in log toggle, theme, wipe
│   ├── log.tsx                     # Opt-in local Reflection Log
│   └── session/
│       ├── [traditionId].tsx       # Branching tactile check-in card flow
│       └── reflection.tsx          # Tailored reflection + interactive micro-practice
├── src/
│   ├── content/
│   │   ├── index.ts                # Tradition registry + validated exports
│   │   ├── stoicism.json
│   │   ├── zen.json
│   │   └── taoism.json
│   ├── engine/
│   │   ├── types.ts                # Core TypeScript contracts
│   │   ├── sessionEngine.ts        # Branching traversal & deterministic tag matcher
│   │   └── validatePack.ts         # Schema & graph integrity checker
│   ├── components/
│   │   ├── cards/                  # SingleChoiceCard, ScaleCard, ChipsCard, EphemeralNoteCard
│   │   ├── practices/              # BreathPacer, ControlSort, ReleaseGesture
│   │   └── ui/                     # PaperScreen, HairlineProgress, TraditionCard
│   ├── storage/
│   │   ├── preferences.ts          # Typed AsyncStorage prefs
│   │   ├── reflectionLog.ts        # Opt-in local log CRUD + wipe
│   │   └── notifications.ts        # Local daily reminder scheduling
│   └── theme/
│       ├── tokens.ts               # Light/Dark paper palettes & typography scale
│       └── ThemeContext.tsx
├── app.json
├── eas.json
├── package.json
└── SPEC.md
```

---

## 10. Strict v1 Scope Boundaries

### Included in v1
- 3 complete, thoughtfully authored JSON tradition packs (`stoicism.json`, `zen.json`, `taoism.json`), each with 1–2 level branching and 4–5 distinct outcomes.
- All 4 tactile question card types (`single_choice`, `scale`, `chips`, `ephemeral_note`).
- All 3 interactive micro-practices (`breath_pacer`, `control_sort`, `release_gesture`).
- Warm paper light mode + automatic dark mode, serif/sans typography, Reanimated transitions, and haptics.
- Ephemeral-by-default sessions + opt-in local Reflection Log with one-tap wipe.
- Configurable local daily reminder notifications.
- Unit tests for `sessionEngine` and `validatePack` (guaranteeing every JSON pack is valid, reachable, and cycle-free).

### Explicitly Cut from v1
- Accounts, authentication, cloud sync, analytics, or any network calls.
- Streaks, badges, points, or guilt-inducing gamification.
- Ambient audio or soundscapes.
- In-app JSON editor or user file import.
- Social sharing / export-to-image cards.
