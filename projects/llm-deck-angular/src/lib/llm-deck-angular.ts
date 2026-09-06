import { Component, ViewEncapsulation, computed, input, output, signal } from '@angular/core';
import { ActionsPanelComponent } from './actions-panel';
import { ComposerComponent } from './composer';
import { ConversationLogComponent } from './conversation-log';
import { HistoryPanelComponent } from './history-panel';
import { ResourcesPanelComponent } from './resources-panel';
import type {
  ActionHistoryEntry,
  ActionLaunch,
  ActionProposal,
  ConversationEntry,
  ResourceItem,
} from './models';

let entrySequence = 0;

/** Overlays start collapsed on narrow viewports so the conversation stays readable. */
function isNarrowViewport(): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(max-width: 60rem)').matches
    : false;
}

/** Human-readable recap of a launch, used as the confirmation in the conversation. */
function describeLaunch(launch: ActionLaunch): string {
  const summary = Object.entries(launch.values)
    .filter(([, value]) => value !== null && value !== '' && value !== false)
    .map(([name, value]) => `${name}: ${value}`)
    .join(', ');

  return summary
    ? `Azione avviata: ${launch.action.title} (${summary})`
    : `Azione avviata: ${launch.action.title}`;
}

@Component({
  imports: [
    ActionsPanelComponent,
    ComposerComponent,
    ConversationLogComponent,
    HistoryPanelComponent,
    ResourcesPanelComponent,
  ],
  selector: 'llm-deck',
  encapsulation: ViewEncapsulation.ShadowDom,
  styles: `
    :host {
      display: block;
      height: 100%;
      color: #16231f;
      font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
    }

    .deck {
      position: relative;
      display: flex;
      flex-direction: column;
      height: 100%;
      min-height: 32rem;
      overflow: hidden;
      background:
        radial-gradient(1200px 600px at 15% -10%, rgba(30, 91, 69, .07), transparent 60%),
        radial-gradient(900px 500px at 110% 10%, rgba(218, 123, 44, .06), transparent 60%),
        #fbfcfa;
      box-sizing: border-box;
    }

    /* Open canvas: the conversation fills the surface, overlays float above it. */
    .canvas {
      flex: 1;
      min-height: 0;
      padding-bottom: 9.5rem;
      box-sizing: border-box;
    }

    /* Left rail stacks the action history and the resources it produces. */
    .rail-left {
      position: absolute;
      z-index: 2;
      top: 1.25rem;
      left: 1.25rem;
      display: flex;
      flex-direction: column;
      gap: .75rem;
      width: 15rem;
      max-height: calc(100% - 12rem);
      overflow-y: auto;
    }

    .overlay-actions {
      position: absolute;
      z-index: 2;
      top: 1.25rem;
      right: 1.25rem;
      width: 19rem;
      max-height: calc(100% - 12rem);
    }

    .overlay-composer {
      position: absolute;
      z-index: 3;
      left: 50%;
      bottom: 1.5rem;
      transform: translateX(-50%);
      width: min(46rem, calc(100% - 2.5rem));
    }

    .toggles-left {
      position: absolute;
      z-index: 2;
      top: 1.25rem;
      left: 1.25rem;
      display: flex;
      gap: .4rem;
    }
    .toggle-actions {
      position: absolute;
      z-index: 2;
      top: 1.25rem;
      right: 1.25rem;
    }

    .floating-toggle {
      padding: .45rem .8rem;
      border: 1px solid rgba(20, 32, 27, .1);
      border-radius: 999px;
      background: rgba(255, 255, 255, .9);
      backdrop-filter: blur(12px);
      box-shadow: 0 6px 18px rgba(16, 35, 27, .1);
      color: #46584f;
      font: inherit;
      font-size: .82rem;
      font-weight: 600;
      cursor: pointer;
    }
    .floating-toggle:hover { background: #fff; }
    .floating-toggle:focus-visible { outline: 3px solid #da7b2c; outline-offset: 2px; }

    @media (max-width: 60rem) {
      .rail-left, .overlay-actions {
        left: 1rem;
        right: 1rem;
        width: auto;
        max-height: 45%;
      }
      .overlay-actions { top: auto; bottom: 9.5rem; }
    }
  `,
  template: `
    <section class="deck" aria-label="llm-deck">
      <div class="canvas">
        <llm-deck-conversation-log [entries]="conversationEntries()" />
      </div>

      @if (historyVisible() || resourcesVisible()) {
        <div class="rail-left">
          @if (historyVisible()) {
            <llm-deck-history-panel [entries]="history()" (dismiss)="historyVisible.set(false)" />
          }
          @if (resourcesVisible()) {
            <llm-deck-resources-panel [resources]="resources()" (dismiss)="resourcesVisible.set(false)" />
          }
        </div>
      }

      <div class="toggles-left">
        @if (!historyVisible()) {
          <button type="button" class="floating-toggle toggle-history" (click)="historyVisible.set(true)">
            Percorso
          </button>
        }
        @if (!resourcesVisible()) {
          <button type="button" class="floating-toggle toggle-resources" (click)="resourcesVisible.set(true)">
            Risorse
          </button>
        }
      </div>

      @if (actionsVisible()) {
        <div class="overlay-actions">
          <llm-deck-actions-panel
            [actions]="actions()"
            (actionLaunched)="onActionLaunched($event)"
            (dismiss)="actionsVisible.set(false)"
          />
        </div>
      } @else {
        <button type="button" class="floating-toggle toggle-actions" (click)="actionsVisible.set(true)">
          Azioni
        </button>
      }

      <div class="overlay-composer">
        <llm-deck-composer
          [actionsVisible]="actionsVisible()"
          (messageSubmitted)="onMessageSubmitted($event)"
          (toggleActions)="actionsVisible.update(toggle)"
        />
      </div>
    </section>
  `,
})
export class LlmDeckComponent {
  readonly goal = input('');
  readonly resources = input<readonly ResourceItem[]>([]);
  readonly actions = input<readonly ActionProposal[]>([]);
  readonly goalSubmitted = output<string>();
  readonly actionLaunched = output<ActionLaunch>();

  protected readonly resourcesVisible = signal(!isNarrowViewport());
  protected readonly actionsVisible = signal(!isNarrowViewport());
  protected readonly historyVisible = signal(!isNarrowViewport());
  protected readonly toggle = (visible: boolean) => !visible;

  private readonly localEntries = signal<readonly ConversationEntry[]>([]);
  private readonly launchedActions = signal<readonly ActionHistoryEntry[]>([]);

  /** Breadcrumb of actions the user has launched, in chronological order. */
  readonly history = this.launchedActions.asReadonly();

  protected readonly conversationEntries = computed<readonly ConversationEntry[]>(() => {
    const goal = this.goal().trim();
    const prompt: readonly ConversationEntry[] = goal
      ? [{ id: 'goal-prompt', role: 'system', text: goal, sequence: 0 }]
      : [];
    return [...prompt, ...this.localEntries()];
  });

  protected onMessageSubmitted(message: string): void {
    this.appendEntry('user', message);
    this.goalSubmitted.emit(message);
  }

  protected onActionLaunched(launch: ActionLaunch): void {
    this.launchedActions.update((entries) => [
      ...entries,
      {
        id: `history-${entrySequence++}`,
        actionId: launch.action.id,
        title: launch.action.title,
        status: 'launched',
        values: launch.values,
        step: entries.length + 1,
      },
    ]);
    this.appendEntry('system', describeLaunch(launch));
    this.actionLaunched.emit(launch);
  }

  /** Appends a system entry, typically received via an SSE stream. */
  addSystemEntry(text: string): void {
    this.appendEntry('system', text);
  }

  private appendEntry(role: ConversationEntry['role'], text: string): void {
    this.localEntries.update((entries) => [
      ...entries,
      { id: `${role}-${entrySequence++}`, role, text, sequence: entrySequence },
    ]);
  }
}
