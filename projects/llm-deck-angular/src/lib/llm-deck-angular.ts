import { Component, ViewEncapsulation, computed, input, output, signal } from '@angular/core';

@Component({
  imports: [],
  selector: 'llm-deck',
  encapsulation: ViewEncapsulation.ShadowDom,
  styles: `
    :host {
      display: block;
      color: #16231f;
      font-family: Georgia, 'Times New Roman', serif;
    }

    .deck {
      max-width: 46rem;
      border: 1px solid #c7d1c4;
      border-radius: 8px;
      padding: 1.5rem;
      background: #f8fbf5;
    }

    h2 { margin: 0; font-size: 1.5rem; }
    p { line-height: 1.5; }
    label { display: block; margin-top: 1rem; font-weight: 700; }
    textarea {
      box-sizing: border-box;
      width: 100%;
      min-height: 7rem;
      margin-top: .5rem;
      padding: .75rem;
      border: 1px solid #56705d;
      border-radius: 4px;
      color: inherit;
      font: inherit;
      resize: vertical;
    }
    textarea:focus-visible, button:focus-visible { outline: 3px solid #da7b2c; outline-offset: 2px; }
    button {
      margin-top: .75rem;
      border: 0;
      border-radius: 4px;
      padding: .7rem 1rem;
      background: #1e5b45;
      color: #fff;
      font: inherit;
      font-weight: 700;
      cursor: pointer;
    }
    .status { margin: 1rem 0 0; color: #345a45; }
  `,
  template: `
    <section class="deck" aria-labelledby="deck-title">
      <h2 id="deck-title">llm-deck</h2>
      <p>Describe the outcome you want to achieve. The connected backend can then propose options, tools, resources, and next steps.</p>
      <form (submit)="submitGoal($event)">
        <label for="goal">Your objective</label>
        <textarea id="goal" [value]="draftGoal() || goal()" (input)="onGoalInput($event)" placeholder="For example: plan a migration with clear trade-offs"></textarea>
        <button type="submit">Explore options</button>
      </form>
      @if (submittedGoal()) {
        <p class="status" aria-live="polite">Goal submitted: {{ submittedGoal() }}</p>
      }
    </section>
  `,
})
export class LlmDeckComponent {
  readonly goal = input('');
  readonly goalSubmitted = output<string>();

  protected readonly draftGoal = signal('');
  protected readonly submittedGoal = signal('');
  protected readonly currentGoal = computed(() => this.draftGoal().trim() || this.goal().trim());

  protected onGoalInput(event: Event): void {
    const target = event.target;
    if (target instanceof HTMLTextAreaElement) {
      this.draftGoal.set(target.value);
    }
  }

  protected submitGoal(event: SubmitEvent): void {
    event.preventDefault();
    const goal = this.currentGoal();

    if (!goal) {
      return;
    }

    this.submittedGoal.set(goal);
    this.goalSubmitted.emit(goal);
  }
}
