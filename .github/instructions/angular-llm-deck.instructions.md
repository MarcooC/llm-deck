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
- Track actions to perform and resources already managed by the system as first-class state. Keep these models explicit, typed, and auditable.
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

## Accessibility

- The UI must pass all AXE checks.
- Follow WCAG AA minimums, including focus management, color contrast, labels, names, roles, and ARIA attributes.
- Manage focus intentionally for chat submissions, streamed responses, modal flows, action confirmations, and error recovery.
- Ensure status updates from SSE streams use appropriate live-region behavior without overwhelming assistive technologies.
- All interactive controls must be keyboard accessible and have visible focus states.

## Validation

- Add focused tests for typed state transitions, SSE event handling, action tracking, and resource state when changing those areas.
- Run the narrowest relevant Angular validation available, such as tests, linting, typecheck, or build.
- For UI changes, include accessibility checks where tooling is available.
