import { Component, ViewEncapsulation, input, output } from '@angular/core';
import { ActionCardComponent } from './action-card';
import type { ActionLaunch, ActionProposal } from './models';

/** Floating foreground panel listing the actions proposed by the backend. */
@Component({
  imports: [ActionCardComponent],
  selector: 'llm-deck-actions-panel',
  encapsulation: ViewEncapsulation.ShadowDom,
  styles: `
    :host { display: block; }

    .actions-panel {
      display: flex;
      flex-direction: column;
      gap: .625rem;
      max-height: 100%;
      overflow-y: auto;
      padding: .875rem;
      border: 1px solid rgba(20, 32, 27, .1);
      border-radius: 1rem;
      background: rgba(255, 255, 255, .9);
      backdrop-filter: blur(16px);
      box-shadow: 0 12px 32px rgba(16, 35, 27, .12);
      box-sizing: border-box;
    }

    .panel-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: .5rem;
    }
    .panel-header h3 {
      margin: 0;
      font-size: .72rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: .08em;
      color: #6d7d74;
    }
    .close {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 1.6rem;
      height: 1.6rem;
      border: 0;
      border-radius: 50%;
      background: transparent;
      color: #46584f;
      cursor: pointer;
    }
    .close:hover { background: rgba(20, 32, 27, .07); }
    .close svg { width: .9rem; height: .9rem; }
    .close:focus-visible { outline: 3px solid #da7b2c; outline-offset: 2px; }

    ul {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: .5rem;
    }
    .empty { margin: 0; color: #7d8c84; font-size: .85rem; }
  `,
  template: `
    <section class="actions-panel" aria-labelledby="actions-title">
      <header class="panel-header">
        <h3 id="actions-title">Azioni suggerite</h3>
        <button type="button" class="close" aria-label="Chiudi le azioni suggerite" (click)="dismiss.emit()">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </header>
      @if (actions().length) {
        <ul>
          @for (action of actions(); track action.id) {
            <li>
              <llm-deck-action-card [action]="action" (actionLaunched)="actionLaunched.emit($event)" />
            </li>
          }
        </ul>
      } @else {
        <p class="empty">Nessuna azione suggerita al momento.</p>
      }
    </section>
  `,
})
export class ActionsPanelComponent {
  readonly actions = input<readonly ActionProposal[]>([]);
  readonly actionLaunched = output<ActionLaunch>();
  readonly dismiss = output<void>();
}
