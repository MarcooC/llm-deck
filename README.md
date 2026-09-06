# llm-deck

`llm-deck` is an Angular 22+ user interface for interacting with LLM-powered systems. It is a model- and backend-agnostic deck: users describe their goals, the configured backend works with the relevant LLM systems, and the deck turns the returned information into a clear, immersive work surface.

The interface is inspired by familiar LLM experiences, but extends the conversation with operational context: users can understand their options, inspect available tools and resources, choose a direction, correct mistakes, recover earlier decisions, and review history.

## What the backend provides

The frontend is intentionally independent of a particular provider or LLM. A backend integration can return structured information such as:

- available options and possible paths to follow;
- tools that are available or recommended for an action;
- resources already available to the user or system;
- streamed responses, progress, status updates, and errors.

`llm-deck` is responsible for organizing this information so it is understandable, actionable, and traceable for the user. Streaming integrations can use Server-Sent Events (SSE) for model output and long-running operation updates.

## Main capabilities

- Collect and clarify user objectives through a conversational experience.
- Present choices, consequences, suggested tools, and available resources in an efficient UI.
- Track proposed and completed actions as explicit, auditable state.
- Help users correct errors and revisit decisions made in earlier sessions.
- Preserve accessible, inspectable conversation and action history.

## Technology and design principles

- Angular 22+ and strict TypeScript.
- Provider-neutral frontend contracts for LLM messages, events, actions, resources, and backend status.
- Signal-based UI state with focused services for transport, orchestration, actions, and resources.
- Accessible operational UI that supports keyboard navigation, visible focus, and WCAG AA requirements.
- Continuous, focused testing for state transitions, streaming events, integration contracts, and user-facing behavior.

## Distribution targets

The project will be distributed in two forms:

1. **Angular Custom Element**: embeddable in legacy applications, including JSP-based systems.
2. **Angular component**: consumable directly by modern Angular applications.

Both packages should expose stable, documented integration contracts and remain independent of the host application's backend implementation and global styles.

## Development

Project conventions and implementation guidance are documented in [AGENTS.md](AGENTS.md). In particular, contributions should preserve backend neutrality, keep external data typed and validated, and add focused tests for changed behavior.

### Prerequisites

- Node.js version declared in [.nvmrc](.nvmrc)
- npm 11+

Install dependencies with:

```bash
npm install
```

Run the Angular demo application with:

```bash
npm start
```

### Build and test

```bash
npm test
npm run build
npm run build:library
npm run build:element
```

`build:library` produces the Angular component package in `dist/llm-deck-angular`. `build:element` first builds that package, then produces the browser bundle which registers the `<llm-deck>` Custom Element in `dist/llm-deck-element`.

### Angular integration

Import `LlmDeckComponent` from `llm-deck-angular`, then use the component with its public `goal` input and `goalSubmitted` output:

```ts
import { LlmDeckComponent } from 'llm-deck-angular';
```

```html
<llm-deck [goal]="initialGoal" (goalSubmitted)="onGoalSubmitted($event)" />
```

The Custom Element exposes the same `goal` property and emits the `goalSubmitted` event, allowing host applications to adopt it without an Angular runtime integration.
