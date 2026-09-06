import { Component, ViewEncapsulation, computed, input, output, signal } from '@angular/core';
import type {
  ActionLaunch,
  ActionParameter,
  ActionParameterValue,
  ActionParameterValues,
  ActionProposal,
} from './models';

/** Default value for a parameter, used to seed the form when it expands. */
function initialValue(parameter: ActionParameter): ActionParameterValue {
  switch (parameter.type) {
    case 'boolean':
      return parameter.defaultValue ?? false;
    case 'number':
      return parameter.defaultValue ?? null;
    default:
      return parameter.defaultValue ?? '';
  }
}

function isMissing(parameter: ActionParameter, value: ActionParameterValue): boolean {
  if (!parameter.required) {
    return false;
  }
  if (parameter.type === 'boolean') {
    return value !== true;
  }
  return value === null || value === '';
}

/** A proposed action that expands into an inline parameter form before launching. */
@Component({
  selector: 'llm-deck-action-card',
  encapsulation: ViewEncapsulation.ShadowDom,
  styles: `
    :host { display: block; }

    .action-card {
      border: 1px solid rgba(20, 32, 27, .1);
      border-radius: .75rem;
      padding: .7rem .8rem;
      background: #fff;
      transition: border-color .18s ease, box-shadow .18s ease;
    }
    .action-card:hover {
      border-color: rgba(30, 91, 69, .3);
      box-shadow: 0 4px 14px rgba(16, 35, 27, .08);
    }
    .action-card.expanded { border-color: rgba(30, 91, 69, .35); }

    h4 { margin: 0; font-size: .92rem; }
    .description { margin: .3rem 0 0; color: #5b6a62; font-size: .82rem; line-height: 1.45; }
    .tool {
      display: inline-block;
      margin-top: .35rem;
      padding: .1rem .45rem;
      border-radius: 999px;
      background: rgba(20, 32, 27, .05);
      color: #6d7d74;
      font-size: .7rem;
      letter-spacing: .03em;
    }

    .actions {
      display: flex;
      gap: .4rem;
      margin-top: .6rem;
    }
    button {
      border-radius: 999px;
      padding: .3rem .75rem;
      font: inherit;
      font-size: .8rem;
      font-weight: 600;
      cursor: pointer;
      transition: background .18s ease, color .18s ease, border-color .18s ease;
    }
    .start {
      border: 1px solid rgba(30, 91, 69, .35);
      background: transparent;
      color: #1e5b45;
    }
    .start:hover { background: rgba(30, 91, 69, .08); }
    .launch {
      border: 0;
      background: #1e5b45;
      color: #fff;
    }
    .launch:hover:not(:disabled) { background: #174936; }
    .launch:disabled {
      background: rgba(20, 32, 27, .1);
      color: #8b9a92;
      cursor: not-allowed;
    }
    .cancel {
      border: 0;
      background: transparent;
      color: #6d7d74;
    }
    .cancel:hover { background: rgba(20, 32, 27, .07); }
    button:focus-visible, input:focus-visible, select:focus-visible {
      outline: 3px solid #da7b2c;
      outline-offset: 2px;
    }

    .params {
      display: flex;
      flex-direction: column;
      gap: .55rem;
      margin-top: .65rem;
      padding-top: .65rem;
      border-top: 1px solid rgba(20, 32, 27, .08);
    }
    .param { display: flex; flex-direction: column; gap: .2rem; }
    .param label {
      color: #46584f;
      font-size: .76rem;
      font-weight: 600;
    }
    .param .optional { color: #8b9a92; font-weight: 400; }
    .param .hint { color: #7d8c84; font-size: .72rem; }
    .param input[type='text'],
    .param input[type='number'],
    .param input[type='date'],
    .param select {
      box-sizing: border-box;
      width: 100%;
      padding: .35rem .5rem;
      border: 1px solid rgba(20, 32, 27, .18);
      border-radius: .5rem;
      background: #fff;
      color: inherit;
      font: inherit;
      font-size: .82rem;
    }
    .param.checkbox {
      flex-direction: row;
      align-items: center;
      gap: .4rem;
    }
    .param.checkbox label { font-weight: 400; font-size: .82rem; }
  `,
  template: `
    <article class="action-card" [class.expanded]="expanded()">
      <h4>{{ action().title }}</h4>
      @if (action().description) {
        <p class="description">{{ action().description }}</p>
      }
      @if (action().tool) {
        <span class="tool">{{ action().tool }}</span>
      }

      @if (expanded()) {
        <div class="params">
          @for (parameter of parameters(); track parameter.name) {
            @if (parameter.type === 'boolean') {
              <div class="param checkbox">
                <input
                  type="checkbox"
                  [id]="fieldId(parameter.name)"
                  [checked]="values()[parameter.name] === true"
                  (change)="onValueChange(parameter, $event)"
                />
                <label [attr.for]="fieldId(parameter.name)">{{ parameter.label }}</label>
              </div>
            } @else {
              <div class="param">
                <label [attr.for]="fieldId(parameter.name)">
                  {{ parameter.label }}
                  @if (!parameter.required) {
                    <span class="optional">(facoltativo)</span>
                  }
                </label>
                @if (parameter.type === 'select') {
                  <select
                    [id]="fieldId(parameter.name)"
                    [attr.aria-describedby]="parameter.hint ? hintId(parameter.name) : null"
                    (change)="onValueChange(parameter, $event)"
                  >
                    <option value="">Seleziona…</option>
                    @for (option of parameter.options; track option.value) {
                      <option [value]="option.value" [selected]="values()[parameter.name] === option.value">
                        {{ option.label }}
                      </option>
                    }
                  </select>
                } @else {
                  <input
                    [type]="parameter.type"
                    [id]="fieldId(parameter.name)"
                    [attr.aria-describedby]="parameter.hint ? hintId(parameter.name) : null"
                    [value]="displayValue(parameter.name)"
                    (input)="onValueChange(parameter, $event)"
                  />
                }
                @if (parameter.hint) {
                  <span class="hint" [id]="hintId(parameter.name)">{{ parameter.hint }}</span>
                }
              </div>
            }
          }
        </div>
      }

      <div class="actions">
        @if (expanded()) {
          <button type="button" class="launch" [disabled]="!canLaunch()" (click)="launch()">
            Conferma e avvia
          </button>
          <button type="button" class="cancel" (click)="collapse()">Annulla</button>
        } @else {
          <button type="button" class="start" (click)="expand()">
            {{ parameters().length ? 'Avvia con parametri' : 'Avvia' }}
          </button>
        }
      </div>
    </article>
  `,
})
export class ActionCardComponent {
  readonly action = input.required<ActionProposal>();
  readonly actionLaunched = output<ActionLaunch>();

  protected readonly expanded = signal(false);
  protected readonly values = signal<ActionParameterValues>({});

  protected readonly parameters = computed(() => this.action().parameters ?? []);

  protected readonly canLaunch = computed(() => {
    const values = this.values();
    return !this.parameters().some((parameter) => isMissing(parameter, values[parameter.name] ?? null));
  });

  protected fieldId(name: string): string {
    return `param-${this.action().id}-${name}`;
  }

  protected hintId(name: string): string {
    return `hint-${this.action().id}-${name}`;
  }

  protected displayValue(name: string): string {
    const value = this.values()[name];
    return value === null || value === undefined || value === false ? '' : String(value);
  }

  protected expand(): void {
    const seeded: Record<string, ActionParameterValue> = {};
    for (const parameter of this.parameters()) {
      seeded[parameter.name] = initialValue(parameter);
    }
    this.values.set(seeded);
    this.expanded.set(true);
  }

  protected collapse(): void {
    this.expanded.set(false);
    this.values.set({});
  }

  /** Reads the control value and narrows it according to the parameter type. */
  protected onValueChange(parameter: ActionParameter, event: Event): void {
    const target = event.target;

    if (parameter.type === 'boolean') {
      if (target instanceof HTMLInputElement) {
        this.setValue(parameter.name, target.checked);
      }
      return;
    }

    if (parameter.type === 'number') {
      if (target instanceof HTMLInputElement) {
        this.setValue(parameter.name, target.value === '' ? null : Number(target.value));
      }
      return;
    }

    if (target instanceof HTMLInputElement || target instanceof HTMLSelectElement) {
      this.setValue(parameter.name, target.value);
    }
  }

  protected launch(): void {
    if (!this.canLaunch()) {
      return;
    }
    this.actionLaunched.emit({ action: this.action(), values: this.values() });
    this.collapse();
  }

  private setValue(name: string, value: ActionParameterValue): void {
    this.values.update((values) => ({ ...values, [name]: value }));
  }
}
