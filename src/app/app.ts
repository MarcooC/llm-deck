import { Component, signal } from '@angular/core';
import { LlmDeckComponent } from 'llm-deck-angular';

@Component({
  imports: [LlmDeckComponent],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  protected readonly lastSubmittedGoal = signal('');

  protected onGoalSubmitted(goal: string): void {
    this.lastSubmittedGoal.set(goal);
  }
}
