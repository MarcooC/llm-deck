import { Component, ViewEncapsulation, input } from '@angular/core';
import type { ConversationEntry } from './models';

/** Open, minimal conversation canvas streaming user and system entries. */
@Component({
  selector: 'llm-deck-conversation-log',
  encapsulation: ViewEncapsulation.ShadowDom,
  styles: `
    :host { display: block; height: 100%; }

    .conversation-log {
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
      height: 100%;
      overflow-y: auto;
      padding: 4rem 1rem 1rem;
      box-sizing: border-box;
      scrollbar-width: thin;
    }
    .stream {
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
      width: 100%;
      max-width: 46rem;
      margin: 0 auto;
    }

    .entry {
      display: flex;
      flex-direction: column;
      gap: .3rem;
    }
    .entry .role {
      font-size: .68rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: .09em;
      color: #8b9a92;
    }
    .entry .text {
      margin: 0;
      line-height: 1.65;
      white-space: pre-wrap;
      overflow-wrap: anywhere;
    }

    .entry.user { align-items: flex-end; }
    .entry.user .text {
      max-width: 85%;
      padding: .7rem 1rem;
      border-radius: 1.15rem 1.15rem .3rem 1.15rem;
      background: #1e5b45;
      color: #fff;
    }
    .entry.system .text { color: #16231f; }

    .empty {
      display: flex;
      flex: 1;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: .4rem;
      text-align: center;
      color: #7d8c84;
    }
    .empty .headline {
      margin: 0;
      font-size: 1.6rem;
      color: #16231f;
    }
    .empty .sub { margin: 0; font-size: .92rem; }
  `,
  template: `
    <div class="conversation-log" role="log" aria-live="polite" aria-relevant="additions">
      @if (entries().length) {
        <div class="stream">
          @for (entry of entries(); track entry.id) {
            <article class="entry" [class.user]="entry.role === 'user'" [class.system]="entry.role === 'system'">
              <span class="role">{{ entry.role === 'user' ? 'Tu' : 'Deck' }}</span>
              <p class="text">{{ entry.text }}</p>
            </article>
          }
        </div>
      } @else {
        <div class="empty">
          <p class="headline">Come posso aiutarti?</p>
          <p class="sub">Descrivi il tuo obiettivo per vedere opzioni, strumenti e risorse.</p>
        </div>
      }
    </div>
  `,
})
export class ConversationLogComponent {
  readonly entries = input<readonly ConversationEntry[]>([]);
}
