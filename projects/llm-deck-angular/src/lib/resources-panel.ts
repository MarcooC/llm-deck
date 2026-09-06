import { Component, ViewEncapsulation, input, output } from '@angular/core';
import type { ResourceItem } from './models';

/** Floating foreground panel listing the resources produced by launched actions. */
@Component({
  selector: 'llm-deck-resources-panel',
  encapsulation: ViewEncapsulation.ShadowDom,
  styles: `
    :host { display: block; }

    .resources-panel {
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
    button:focus-visible { outline: 3px solid #da7b2c; outline-offset: 2px; }

    ul {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: .35rem;
    }
    li {
      border-radius: .6rem;
      padding: .5rem .6rem;
      background: rgba(20, 32, 27, .035);
    }
    .resource-label { display: block; font-size: .87rem; font-weight: 600; }
    .resource-description { margin: .2rem 0 0; color: #5b6a62; font-size: .78rem; line-height: 1.4; }
    .empty { margin: 0; color: #7d8c84; font-size: .85rem; }
  `,
  template: `
    <section class="resources-panel" aria-labelledby="resources-title">
      <header class="panel-header">
        <h3 id="resources-title">Risorse</h3>
        <button type="button" class="close" aria-label="Chiudi le risorse" (click)="dismiss.emit()">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </header>
      @if (resources().length) {
        <ul>
          @for (resource of resources(); track resource.id) {
            <li>
              <span class="resource-label">{{ resource.label }}</span>
              @if (resource.description) {
                <p class="resource-description">{{ resource.description }}</p>
              }
            </li>
          }
        </ul>
      } @else {
        <p class="empty">Nessuna risorsa generata finora.</p>
      }
    </section>
  `,
})
export class ResourcesPanelComponent {
  readonly resources = input<readonly ResourceItem[]>([]);
  readonly dismiss = output<void>();
}
