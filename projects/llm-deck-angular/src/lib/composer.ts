import { Component, ViewEncapsulation, computed, input, output, signal } from '@angular/core';

/** Floating, pill-shaped composer with edge-aligned actions, in the style of modern LLM chat UIs. */
@Component({
  selector: 'llm-deck-composer',
  encapsulation: ViewEncapsulation.ShadowDom,
  styles: `
    :host { display: block; width: 100%; }

    .composer {
      display: flex;
      align-items: flex-end;
      gap: .5rem;
      width: 100%;
      padding: .5rem .5rem .5rem .625rem;
      border: 1px solid rgba(20, 32, 27, .12);
      border-radius: 1.75rem;
      background: rgba(255, 255, 255, .92);
      backdrop-filter: blur(16px);
      box-shadow: 0 12px 32px rgba(16, 35, 27, .14), 0 2px 6px rgba(16, 35, 27, .08);
      box-sizing: border-box;
      transition: box-shadow .18s ease, border-color .18s ease;
    }
    .composer:focus-within {
      border-color: rgba(30, 91, 69, .45);
      box-shadow: 0 16px 40px rgba(16, 35, 27, .18), 0 0 0 3px rgba(30, 91, 69, .12);
    }

    textarea {
      flex: 1;
      box-sizing: border-box;
      min-height: 2.5rem;
      max-height: 11rem;
      padding: .6rem .25rem;
      border: 0;
      background: transparent;
      color: inherit;
      font: inherit;
      line-height: 1.45;
      resize: none;
      overflow-y: auto;
    }
    textarea:focus { outline: none; }
    textarea::placeholder { color: #7d8c84; }

    .action {
      flex-shrink: 0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 2.25rem;
      height: 2.25rem;
      border-radius: 50%;
      border: 0;
      font: inherit;
      cursor: pointer;
      transition: background .18s ease, color .18s ease;
    }
    .action svg { width: 1.15rem; height: 1.15rem; }

    .action-leading {
      background: transparent;
      color: #46584f;
    }
    .action-leading:hover { background: rgba(20, 32, 27, .07); }
    .action-leading[aria-pressed='true'] {
      background: rgba(30, 91, 69, .12);
      color: #1e5b45;
    }

    .action-send {
      background: #1e5b45;
      color: #fff;
    }
    .action-send:hover:not(:disabled) { background: #174936; }
    .action-send:disabled {
      background: rgba(20, 32, 27, .1);
      color: #8b9a92;
      cursor: not-allowed;
    }

    .action:focus-visible, textarea:focus-visible {
      outline: 3px solid #da7b2c;
      outline-offset: 2px;
    }

    .hint {
      display: block;
      margin: .4rem auto 0;
      text-align: center;
      font-size: .75rem;
      color: #6d7d74;
    }

    .visually-hidden {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
      border: 0;
    }
  `,
  template: `
    <form class="composer" (submit)="submit($event)">
      <button
        type="button"
        class="action action-leading"
        [attr.aria-pressed]="actionsVisible()"
        aria-label="Mostra o nascondi le azioni suggerite"
        (click)="toggleActions.emit()"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
          <path d="M4 6h16M4 12h16M4 18h10" />
        </svg>
      </button>

      <label for="composer-input" class="visually-hidden">Il tuo messaggio</label>
      <textarea
        id="composer-input"
        rows="1"
        [value]="draft()"
        [style.height]="textareaHeight()"
        (input)="onInput($event)"
        (keydown.enter)="onEnter($event)"
        placeholder="Scrivi un messaggio…"
      ></textarea>

      <button
        type="submit"
        class="action action-send"
        [disabled]="!canSubmit()"
        aria-label="Invia messaggio"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M12 19V5M5 12l7-7 7 7" />
        </svg>
      </button>
    </form>
    <small class="hint">Invio per inviare, Maiusc+Invio per andare a capo.</small>
  `,
})
export class ComposerComponent {
  readonly messageSubmitted = output<string>();
  readonly toggleActions = output<void>();

  /** Reflects whether the options overlay is currently open, for the leading toggle state. */
  readonly actionsVisible = input(false);

  protected readonly draft = signal('');
  protected readonly canSubmit = computed(() => this.draft().trim().length > 0);

  /** Grows the field with its content up to the CSS max-height. */
  protected readonly textareaHeight = computed(() => {
    const lines = this.draft().split('\n').length;
    return `${Math.min(Math.max(lines, 1) * 1.45 + 1.2, 11)}rem`;
  });

  protected onInput(event: Event): void {
    const target = event.target;
    if (target instanceof HTMLTextAreaElement) {
      this.draft.set(target.value);
    }
  }

  protected onEnter(event: Event): void {
    if (!(event instanceof KeyboardEvent) || event.shiftKey) {
      return;
    }
    event.preventDefault();
    this.emitDraft();
  }

  protected submit(event: SubmitEvent): void {
    event.preventDefault();
    this.emitDraft();
  }

  private emitDraft(): void {
    const message = this.draft().trim();
    if (!message) {
      return;
    }
    this.messageSubmitted.emit(message);
    this.draft.set('');
  }
}
