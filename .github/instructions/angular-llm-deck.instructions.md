---
description: "Use when: building or reviewing the Angular llm-deck app, LLM deck UI, chat experience, SSE backend integration, AI model interaction, action tracking, resource state, TypeScript, templates, services, forms, accessibility, and scalable frontend architecture."
name: "Angular LLM Deck Instructions"
applyTo:
  - "**/*.ts"
  - "**/*.html"
  - "**/*.scss"
  - "**/*.css"
---
# Angular LLM Deck Instructions

## Project Context

- Build this project as an Angular application for an LLM control deck aimed at end users.
- The app should support chat flows, interaction with AI/LLM models, model-agnostic UI patterns, and controlled execution of user-facing actions.
- Backend communication is expected to include Server-Sent Events (SSE) for streaming model output, status updates, and long-running operation progress.
- Track proposed actions, launched actions, and the resources they produce as first-class state. Keep these models explicit, typed, and auditable.
- The interaction model is incremental: the backend proposes actions, the user accepts one, supplies its parameters, and launches it. Model new capabilities as actions with typed parameters instead of bespoke controls.
- Prefer product UI that is clear, accessible, and operationally efficient over marketing-style layouts.

## TypeScript

- Use strict type checking.
- Prefer type inference when the type is obvious.
- Avoid `any`; use `unknown` when the type is uncertain and narrow it before use.
- Model LLM messages, SSE events, actions, resources, and backend contracts with explicit discriminated unions or typed interfaces.
- Keep transformations pure and predictable, especially when deriving UI state from streams or tracked actions.

## Angular

- Always use standalone components over NgModules.
- Do not set `standalone: true` in Angular decorators; it is the default in Angular v20+.
- Do not set `changeDetection: ChangeDetectionStrategy.OnPush` explicitly; OnPush is the default in Angular v22+.
- Use signals for state management.
- Implement lazy loading for feature routes.
- Do not use `@HostBinding` or `@HostListener`; put host bindings in the `host` object of the `@Component` or `@Directive` decorator.
- Use `NgOptimizedImage` for all static images. Do not use it for inline base64 images.

## Components

- Keep components small and focused on a single responsibility.
- Use `input()` and `output()` instead of decorators.
- Use `model()` for two-way bound properties with `[(prop)]` syntax instead of pairing `input()` with `output()`.
- Use `computed()` for derived state.
- Use `linkedSignal()` for state derived from multiple reactive sources that must stay synchronized.
- Prefer inline templates for small components.
- Prefer Signal Forms from `@angular/forms/signals` for new forms. They are stable in Angular v22+ and provide signal-based state, type-safe field access, and schema-based validation.
- When Signal Forms are not appropriate, prefer Reactive Forms over Template-driven forms.
- Do not use `ngClass`; use `class` bindings instead.
- Do not use `ngStyle`; use `style` bindings instead.
- When using external templates or styles, use paths relative to the component TypeScript file.
- Public-facing deck components use `ViewEncapsulation.ShadowDom` so host applications cannot leak styles in. Because shadow styles do not cascade across component boundaries, each component carries the design tokens it needs; keep those values aligned with the UI Design System section.
- Split UI surfaces into small presentational components (canvas, overlay panels, composer) that receive data through `input()` and report intent through `output()`. Keep orchestration and visibility state in the parent deck component.

## Templates

- Keep templates simple and avoid complex logic.
- Use native control flow with `@if`, `@for`, and `@switch` instead of `*ngIf`, `*ngFor`, and `*ngSwitch`.
- Use the async pipe to handle observables in templates.
- Do not assume globals such as `new Date()` are available in templates.
- Ensure streaming chat, pending actions, resource lists, and error states remain readable with keyboard and screen-reader navigation.

## State Management

- Use signals for local component state.
- Use `computed()` for derived state.
- Do not use `mutate` on signals; use `update` or `set`.
- Represent SSE connection state explicitly, including connecting, open, retrying, closed, and failed states.
- Keep chat messages, streamed chunks, actions, resources, and backend status updates separated enough that each can be tested and reasoned about independently.
- Avoid hidden side effects when applying streamed events to state.

## Services

- Design services around a single responsibility.
- Use `providedIn: 'root'` for singleton services.
- Prefer the `@Service` decorator over `@Injectable({ providedIn: 'root' })` for new singleton services in Angular v22+.
- Use the `inject()` function instead of constructor injection.
- Keep SSE transport, LLM session orchestration, action tracking, and resource registries in separate services unless there is a clear local reason to combine them.
- Validate and narrow backend event payloads before updating UI state.

## Action Model

The deck advances through incremental actions. This model is binding for feature work.

- An `ActionProposal` carries an id, a title, an optional description, the backend `tool` that implements it, and its `parameters`.
- `ActionParameter` is a discriminated union on `type`: `text`, `number`, `date`, `boolean`, and `select`. `select` carries backend-proposed `options`; every parameter may be `required` and may carry a `hint` and a default value.
- Collect parameter values inline, inside the action card that owns them. Do not open modals or separate pages to gather them.
- Block the launch while required parameters are empty, and express that with a genuinely `disabled` control, not a silent no-op.
- Launching emits an `ActionLaunch` (`{ action, values }`), appends a confirmation entry to the conversation, and adds a numbered step to the action history.
- The action history is a breadcrumb of `ActionHistoryEntry` items with an incremental `step`, rendered on the left and kept strictly separate from the resources overlay.
- `ActionHistoryStatus` is `launched` or `provisional`. Render `provisional` steps as dashed and badged; approval flows are a future evolution, so keep the state modelled but do not implement approval logic until it is requested.
- Resources represent objects produced by launched actions and may reference their `originActionId`.
- The deck never executes an action itself. It gathers intent and parameters, emits them, and renders whatever the backend returns.

## UI Design System

The deck uses a single, consistent visual language modelled on modern LLM chat products (ChatGPT, Claude, Gemini). Every new or modified UI must follow it.

### Layout model

- Build screens as an **open canvas with floating foreground overlays**, never as a bordered, boxed, or card-gridded page.
- The conversation is the base layer: it fills the surface, scrolls on its own, and has no frame of its own. Center its content in a readable column of `max-width: 46rem`.
- Auxiliary surfaces (action history, resources, proposed actions, inspectors) are absolutely positioned overlays floating above the canvas, anchored to an edge. Proposed actions stay on the right; the action history and the resources stack as two separate overlays on the left.
- The composer is a floating pill anchored to the bottom center via `left: 50%; transform: translateX(-50%)`, sized `min(46rem, calc(100% - 2.5rem))`.
- Reserve bottom padding on the canvas (~`9.5rem`) so streamed content is never hidden behind the floating composer.
- Every overlay is dismissible and re-openable. When dismissed, leave a discreet pill toggle in its place rather than removing the affordance.
- On narrow viewports (`max-width: 60rem`) overlays span the available width, reflow so they do not overlap each other, and start collapsed so the conversation stays readable.

### Surfaces and elevation

- Floating surfaces use a translucent white background (`rgba(255, 255, 255, .9)`), `backdrop-filter: blur(12px–16px)`, a hairline border (`1px solid rgba(20, 32, 27, .1)`), and a soft shadow (`0 12px 32px rgba(16, 35, 27, .12)`).
- Use generous radii: `1rem` for overlay panels, `1.75rem` for the composer pill, `999px` for pills and chips, `50%` for icon buttons.
- The canvas background is `#fbfcfa` with very subtle radial accent gradients. Keep it quiet; contrast comes from the floating surfaces.
- Do not add page-level headings, frames, or chrome around the deck. The host application supplies its own surroundings.

### Controls

- Primary action (send) is a circular filled button in brand green `#1e5b45`, with `#174936` on hover and a muted disabled state.
- Secondary and toggle actions are circular or pill-shaped ghost buttons with transparent backgrounds and `rgba(20, 32, 27, .07)` hover.
- Place composer actions at the inner edges of the pill: auxiliary toggles leading (left), submit trailing (right).
- Use inline SVG icons with `stroke="currentColor"` and `aria-hidden="true"`, always paired with an `aria-label` on the button.
- Text inputs inside floating surfaces are borderless and transparent; the surrounding surface carries the border and the focus glow via `:focus-within`.

### Typography and color

- Font stack: `system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif`. Do not introduce serif or decorative faces.
- Primary text `#16231f`; secondary text `#5b6a62`; muted labels and placeholders `#6d7d74`–`#7d8c84`.
- Section labels are small uppercase with wide letter-spacing (`.72rem`, `letter-spacing: .08em`).
- Body copy uses `line-height: 1.45`–`1.65`. Message text preserves author formatting with `white-space: pre-wrap`.
- Brand green `#1e5b45` marks user messages and primary actions; amber `#da7b2c` is reserved exclusively for focus outlines.

### Motion and focus

- Transitions are short and subtle: `.18s ease` on `background`, `color`, `border-color`, and `box-shadow`. Avoid entrance animations that delay content.
- Every interactive control keeps a visible `outline: 3px solid #da7b2c; outline-offset: 2px` on `:focus-visible`; never remove focus rings without an equivalent replacement.
- Focus styling on the composer applies to the whole pill, not just the textarea, so the active surface is obvious.

### Action cards and history

- An action card is a quiet surface showing title, description, and its tool as a small monospace chip; it expands in place into its parameter form when accepted.
- Parameter controls are compact and stacked, each with a visible label, `(facoltativo)` appended to optional labels, and hints as small muted text below the control.
- The expanded card ends with a confirming primary button and a plain-text cancel; collapse the form again after a successful launch.
- The history renders as an ordered list with numbered circular markers joined by a vertical connector line, each step showing the action title and a compact `chiave: valore` recap of the parameters used.

### Conversation entries

- User entries align right in a filled brand-green bubble with an asymmetric radius; system entries render as plain text on the canvas.
- Prefix each entry with a small uppercase role label rather than avatars.
- The empty state is a centered, welcoming prompt on the open canvas, not a bordered placeholder.

## Accessibility

- The UI must pass all AXE checks.
- Follow WCAG AA minimums, including focus management, color contrast, labels, names, roles, and ARIA attributes.
- Manage focus intentionally for chat submissions, streamed responses, modal flows, action confirmations, and error recovery.
- Ensure status updates from SSE streams use appropriate live-region behavior without overwhelming assistive technologies.
- All interactive controls must be keyboard accessible and have visible focus states.
- Icon-only controls always carry an `aria-label`, and their SVG is `aria-hidden="true"`.
- Toggles that show or hide overlays expose their state with `aria-pressed`.
- The conversation canvas is a `role="log"` with `aria-live="polite"` and `aria-relevant="additions"` so streamed entries are announced without repeating earlier content.
- Floating panels are non-modal: they must not trap keyboard focus and stay in the natural tab order.
- Translucent surfaces must still meet AA contrast for the text they carry; verify against the lightest possible backdrop.

## Validation

- Add focused tests for typed state transitions, SSE event handling, action tracking, and resource state when changing those areas.
- Action work must be covered end to end: card expansion, required-parameter validation, the emitted `ActionLaunch` values, the resulting history step, and the conversation confirmation.
- Run the narrowest relevant Angular validation available, such as tests, linting, typecheck, or build.
- For UI changes, include accessibility checks where tooling is available.
- Because deck components use Shadow DOM, tests must reach elements through the nested shadow roots (`fixture.nativeElement.shadowRoot.querySelector('llm-deck-composer').shadowRoot`), not through the light DOM.
- Verify UI changes visually at both a wide viewport (~1440px) and a narrow one (~420px) to confirm overlays, the floating composer, and the conversation column behave as specified.
