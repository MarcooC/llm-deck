import { Component, ViewEncapsulation, input, output } from '@angular/core';
import type { ActionHistoryEntry } from './models';

/** Floating foreground panel showing launched actions as a breadcrumb trail. */
@Component({
  selector: 'llm-deck-history-panel',
  encapsulation: ViewEncapsulation.ShadowDom,
  styles: `
    :host { display: block; }

    .history-panel {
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

    ol {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
    }

    .step {
      position: relative;
      display: flex;
      gap: .55rem;
      padding-bottom: .7rem;
    }
    .step:last-child { padding-bottom: 0; }

    /* Breadcrumb connector between consecutive steps. */
    .step:not(:last-child)::before {
      content: '';
      position: absolute;
      top: 1.35rem;
      left: .59rem;
      width: 1px;
      height: calc(100% - 1.35rem);
      background: rgba(20, 32, 27, .15);
    }

    .marker {
      flex-shrink: 0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 1.2rem;
      height: 1.2rem;
      margin-top: .1rem;
      border-radius: 50%;
      background: #1e5b45;
      color: #fff;
      font-size: .68rem;
      font-weight: 700;
    }
    .step.provisional .marker {
      background: transparent;
      border: 1px dashed rgba(30, 91, 69, .55);
      color: #1e5b45;
    }

    .body { min-width: 0; }
    .title { display: block; font-size: .85rem; font-weight: 600; }
    .values {
      margin: .15rem 0 0;
      color: #5b6a62;
      font-size: .75rem;
      line-height: 1.4;
      overflow-wrap: anywhere;
    }
    .badge {
      display: inline-block;
      margin-top: .2rem;
      padding: .05rem .4rem;
      border-radius: 999px;
      background: rgba(218, 123, 44, .12);
      color: #8a4a12;
      font-size: .68rem;
      font-weight: 600;
    }
    .empty { margin: 0; color: #7d8c84; font-size: .85rem; }
  `,
  template: `
    <section class="history-panel" aria-labelledby="history-title">
      <header class="panel-header">
        <h3 id="history-title">Percorso azioni</h3>
        <button type="button" class="close" aria-label="Chiudi il percorso azioni" (click)="dismiss.emit()">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </header>
      @if (entries().length) {
        <ol>
          @for (entry of entries(); track entry.id) {
            <li class="step" [class.provisional]="entry.status === 'provisional'">
              <span class="marker" aria-hidden="true">{{ entry.step }}</span>
              <div class="body">
                <span class="title">{{ entry.title }}</span>
                @if (summarize(entry); as summary) {
                  <p class="values">{{ summary }}</p>
                }
                @if (entry.status === 'provisional') {
                  <span class="badge">Da approvare</span>
                }
              </div>
            </li>
          }
        </ol>
      } @else {
        <p class="empty">Nessuna azione avviata finora.</p>
      }
    </section>
  `,
})
export class HistoryPanelComponent {
  readonly entries = input<readonly ActionHistoryEntry[]>([]);
  readonly dismiss = output<void>();

  /** Renders the launch parameters as a compact, readable summary. */
  protected summarize(entry: ActionHistoryEntry): string {
    return Object.entries(entry.values)
      .filter(([, value]) => value !== null && value !== '' && value !== false)
      .map(([name, value]) => `${name}: ${value}`)
      .join(' · ');
  }
}
