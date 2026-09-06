# AGENTS.md

## Project Overview

`llm-deck` is an Angular 22+ application that provides an immersive, operational interface between an end user and LLM-powered backend systems. It is model- and backend-agnostic: the frontend gathers the user's goals and renders the structured information returned by the configured backend.

The backend can provide, among other things:

- possible options and paths to pursue;
- tools that are available or should be used;
- resources available to the user or system;
- progress, status updates, and results from LLM-driven operations.

The deck helps users compare available choices, correct mistakes, recover previous decisions, and inspect conversation and action history.

## Product and Architecture Principles

- Keep the UI provider-neutral. Do not couple components to a specific LLM vendor, model, or backend implementation.
- Treat backend payloads as external input: define explicit TypeScript contracts, validate or narrow unknown payloads, and model events, actions, resources, and errors as typed state.
- Keep transport, session orchestration, action tracking, and resource state in separate focused services.
- Support streaming updates, including Server-Sent Events (SSE), with explicit connection and recovery states.
- Preserve an auditable history of relevant user choices, proposed actions, and backend updates.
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

- Make every interactive control keyboard accessible, labelled, and visibly focusable.
- Meet WCAG AA contrast and semantic requirements.
- Announce streaming status and error changes appropriately without overwhelming assistive technologies.
- Manage focus intentionally around chat submission, confirmation flows, errors, and modal interactions.
- Prefer dense, scannable operational layouts that keep options, tools, resources, and history easy to inspect.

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