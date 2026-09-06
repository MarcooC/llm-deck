import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LlmDeckComponent } from './llm-deck-angular';

describe('LlmDeckComponent', () => {
  let component: LlmDeckComponent;
  let fixture: ComponentFixture<LlmDeckComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LlmDeckComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(LlmDeckComponent);
    component = fixture.componentInstance;
  });

  it('emits a submitted objective', () => {
    let emittedGoal = '';
    component.goalSubmitted.subscribe((goal) => {
      emittedGoal = goal;
    });
    fixture.detectChanges();

    const form = fixture.nativeElement.shadowRoot.querySelector('form') as HTMLFormElement;
    const textarea = fixture.nativeElement.shadowRoot.querySelector('textarea') as HTMLTextAreaElement;
    textarea.value = 'Compare migration options';
    textarea.dispatchEvent(new Event('input'));
    form.dispatchEvent(new Event('submit', { cancelable: true }));

    expect(emittedGoal).toBe('Compare migration options');
  });
});