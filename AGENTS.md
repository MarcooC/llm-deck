# AGENTS.md

## Project Overview

`llm-deck` is an Angular 22+ application that provides an immersive, operational interface between an end user and LLM-powered backend systems. It is model- and backend-agnostic: the frontend gathers the user's goals and renders the structured information returned by the configured backend.

The backend can provide, among other things:

- proposed actions, each backed by a tool and by the parameters that tool accepts;
- tools that are available or should be used;
- resources produced by the actions already launched;
- progress, status updates, and results from LLM-driven operations.

The deck helps users compare available actions, correct mistakes, recover previous decisions, and inspect the conversation and the path of actions taken.

## The Action Model

The deck is built around **incremental actions** the user chooses to pursue, one step at a time.

- The backend proposes actions; each carries its tool and its typed parameters (`text`, `number`, `date`, `boolean`, `select`).
- The user accepts an action, fills its parameters inline in the card, and launches it. Required parameters block the launch.
- Launching emits the action plus its values, confirms it in the conversation, and appends a numbered step to the action history breadcrumb.
- The action history lives on the left and is kept strictly separate from the resources overlay, which lists the objects produced by launched actions.
- History steps carry a `status` of `launched` or `provisional`. `provisional` is reserved for a future flow where a plan is staged and then approved; keep it modelled and rendered, but do not build approval logic until it is requested.
- The deck never executes an action. It gathers intent and parameters, emits them, and renders what the backend returns. A flow may end by handing the user to an existing application screen with data updated by the launched actions.
- When adding new capabilities, express them as actions with typed parameters rather than as bespoke controls.

## Product and Architecture Principles

- Keep the UI provider-neutral. Do not couple components to a specific LLM vendor, model, or backend implementation.
- Treat backend payloads as external input: define explicit TypeScript contracts, validate or narrow unknown payloads, and model events, actions, resources, and errors as typed state.
- Keep transport, session orchestration, action tracking, and resource state in separate focused services.
- Support streaming updates, including Server-Sent Events (SSE), with explicit connection and recovery states.
- Preserve an auditable history of launched actions, proposed actions, and backend updates.
- Design for a clear, accessible, efficient work surface rather than a marketing page.

## Angular Conventions

- Detailed Angular 22+ practices are maintained in `.github/instructions/angular-llm-deck.instructions.md`; follow that file whenever working on application code.
- Target Angular 22+ with strict TypeScript.
- Use standalone components, signals for local state, and `computed()` for derived state.
- Use `input()`, `output()`, and `model()` APIs instead of decorator-based inputs and outputs.
- Prefer Signal Forms for new forms; use Reactive Forms when Signal Forms are not appropriate.
- Use native template control flow (`@if`, `@for`, `@switch`).
- Keep components small, templates simple, and state transformations pure and predictable.
- Use lazy-loaded feature routes where routing is introduced.
- Use `inject()` for dependencies and focused singleton services via `@Service`.

## UI and Accessibility

- Follow the UI Design System documented in `.github/instructions/angular-llm-deck.instructions.md`. It defines the deck's visual language and is binding for all future UI work.
- The deck is an **open canvas with floating foreground overlays**, in the style of modern LLM products: a frameless scrolling conversation, a floating pill composer anchored bottom-center with its actions at the inner edges, proposed action cards floating right, and the action history and resources as two separate overlays floating left.
- Keep surfaces translucent and blurred with hairline borders and soft shadows; avoid boxed, bordered, or marketing-style layouts.
- Every overlay is dismissible and re-openable through a discreet pill toggle, and collapses by default on narrow viewports.
- Make every interactive control keyboard accessible, labelled, and visibly focusable.
- Meet WCAG AA contrast and semantic requirements.
- Announce streaming status and error changes appropriately without overwhelming assistive technologies.
- Manage focus intentionally around chat submission, confirmation flows, errors, and modal interactions.
- Parameter forms belong inline inside the action card that owns them; do not introduce modals or separate pages to collect action parameters.
- Prefer dense, scannable operational layouts that keep actions, tools, resources, and history easy to inspect.

## Deliverables

The application is intended to be exposed through two packages:

1. An Angular Custom Element for embedding in legacy applications, including JSP-based systems.
2. A conventional Angular component for integration into modern Angular applications.

Keep public APIs, inputs, outputs, events, and styles suitable for both delivery modes. Do not assume control over the embedding application's backend or global styles.

## Quality Bar

- Add focused automated tests for every behavior change, especially event parsing, streaming state transitions, action tracking, resource state, and public integration contracts.
- Run the narrowest applicable test, lint, typecheck, or build validation after changes.
- Include accessibility checks for UI changes whenever tooling is available.
- Avoid `any`; use `unknown` for untrusted data and narrow it before use.