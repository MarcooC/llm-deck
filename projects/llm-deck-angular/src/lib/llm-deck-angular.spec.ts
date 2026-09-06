import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LlmDeckComponent } from './llm-deck-angular';
import type { ActionProposal } from './models';

const createOrder: ActionProposal = {
  id: 'create-sales-order',
  title: 'Crea ordine di vendita',
  tool: 'sales.order.create',
  parameters: [
    {
      type: 'select',
      name: 'cliente',
      label: 'Cliente',
      required: true,
      options: [
        { value: 'acme', label: 'ACME S.p.A.' },
        { value: 'brixia', label: 'Brixia Srl' },
      ],
    },
    { type: 'text', name: 'riferimento', label: 'Riferimento cliente' },
  ],
};

const openOrders: ActionProposal = { id: 'open-orders', title: 'Apri gestione ordini' };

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

  function deckRoot(): ShadowRoot {
    return fixture.nativeElement.shadowRoot as ShadowRoot;
  }

  function nestedRoot(selector: string): ShadowRoot {
    const host = deckRoot().querySelector(selector) as HTMLElement;
    return host.shadowRoot as ShadowRoot;
  }

  function actionCardRoot(index = 0): ShadowRoot {
    const cards = nestedRoot('llm-deck-actions-panel').querySelectorAll('llm-deck-action-card');
    return (cards[index] as HTMLElement).shadowRoot as ShadowRoot;
  }

  it('emits a submitted objective and adds it to the conversation log', () => {
    let emittedGoal = '';
    component.goalSubmitted.subscribe((goal) => {
      emittedGoal = goal;
    });
    fixture.detectChanges();

    const composerRoot = nestedRoot('llm-deck-composer');
    const form = composerRoot.querySelector('form') as HTMLFormElement;
    const textarea = composerRoot.querySelector('textarea') as HTMLTextAreaElement;
    textarea.value = 'Crea un ordine per ACME';
    textarea.dispatchEvent(new Event('input'));
    form.dispatchEvent(new Event('submit', { cancelable: true }));
    fixture.detectChanges();

    expect(emittedGoal).toBe('Crea un ordine per ACME');
    const entry = nestedRoot('llm-deck-conversation-log').querySelector('.entry.user') as HTMLElement;
    expect(entry.textContent).toContain('Crea un ordine per ACME');
  });

  it('shows the initial goal as the first conversation entry', () => {
    fixture.componentRef.setInput('goal', 'Vorrei creare un ordine');
    fixture.detectChanges();

    const entries = nestedRoot('llm-deck-conversation-log').querySelectorAll('.entry');
    expect(entries[0].textContent).toContain('Vorrei creare un ordine');
  });

  it('appends system entries streamed from the backend', () => {
    fixture.detectChanges();

    component.addSystemEntry('Ho trovato uno strumento adatto');
    fixture.detectChanges();

    const entry = nestedRoot('llm-deck-conversation-log').querySelector('.entry.system') as HTMLElement;
    expect(entry.textContent).toContain('Ho trovato uno strumento adatto');
  });

  it('launches a parameterless action directly', () => {
    let launched: unknown;
    component.actionLaunched.subscribe((launch) => {
      launched = launch;
    });
    fixture.componentRef.setInput('actions', [openOrders]);
    fixture.detectChanges();

    const start = actionCardRoot().querySelector('.start') as HTMLButtonElement;
    expect(start.textContent).toContain('Avvia');
    start.click();
    fixture.detectChanges();

    (actionCardRoot().querySelector('.launch') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(launched).toEqual({ action: openOrders, values: {} });
  });

  it('keeps the launch disabled until required parameters are filled', () => {
    fixture.componentRef.setInput('actions', [createOrder]);
    fixture.detectChanges();

    (actionCardRoot().querySelector('.start') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect((actionCardRoot().querySelector('.launch') as HTMLButtonElement).disabled).toBe(true);

    const select = actionCardRoot().querySelector('select') as HTMLSelectElement;
    select.value = 'acme';
    select.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    expect((actionCardRoot().querySelector('.launch') as HTMLButtonElement).disabled).toBe(false);
  });

  it('emits the collected parameters when an action is launched', () => {
    let launched: { values: Record<string, unknown> } | undefined;
    component.actionLaunched.subscribe((launch) => {
      launched = launch;
    });
    fixture.componentRef.setInput('actions', [createOrder]);
    fixture.detectChanges();

    (actionCardRoot().querySelector('.start') as HTMLButtonElement).click();
    fixture.detectChanges();

    const select = actionCardRoot().querySelector('select') as HTMLSelectElement;
    select.value = 'brixia';
    select.dispatchEvent(new Event('change'));

    const text = actionCardRoot().querySelector("input[type='text']") as HTMLInputElement;
    text.value = 'PO-4471';
    text.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    (actionCardRoot().querySelector('.launch') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(launched?.values).toEqual({ cliente: 'brixia', riferimento: 'PO-4471' });
  });

  it('records launched actions as a numbered breadcrumb in the history', () => {
    fixture.componentRef.setInput('actions', [openOrders]);
    fixture.detectChanges();

    (actionCardRoot().querySelector('.start') as HTMLButtonElement).click();
    fixture.detectChanges();
    (actionCardRoot().querySelector('.launch') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(component.history()).toEqual([
      {
        id: expect.any(String),
        actionId: 'open-orders',
        title: 'Apri gestione ordini',
        status: 'launched',
        values: {},
        step: 1,
      },
    ]);

    const step = nestedRoot('llm-deck-history-panel').querySelector('.step') as HTMLElement;
    expect(step.textContent).toContain('Apri gestione ordini');
    expect(step.querySelector('.marker')?.textContent).toContain('1');
  });

  it('confirms the launched action in the conversation', () => {
    fixture.componentRef.setInput('actions', [createOrder]);
    fixture.detectChanges();

    (actionCardRoot().querySelector('.start') as HTMLButtonElement).click();
    fixture.detectChanges();

    const select = actionCardRoot().querySelector('select') as HTMLSelectElement;
    select.value = 'acme';
    select.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    (actionCardRoot().querySelector('.launch') as HTMLButtonElement).click();
    fixture.detectChanges();

    const entry = nestedRoot('llm-deck-conversation-log').querySelector('.entry.system') as HTMLElement;
    expect(entry.textContent).toContain('Crea ordine di vendita');
    expect(entry.textContent).toContain('cliente: acme');
  });

  it('collapses the parameter form after a launch', () => {
    fixture.componentRef.setInput('actions', [openOrders]);
    fixture.detectChanges();

    (actionCardRoot().querySelector('.start') as HTMLButtonElement).click();
    fixture.detectChanges();
    (actionCardRoot().querySelector('.launch') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(actionCardRoot().querySelector('.launch')).toBeNull();
    expect(actionCardRoot().querySelector('.start')).not.toBeNull();
  });

  it('hides the actions overlay and offers a toggle to bring it back', () => {
    fixture.detectChanges();

    (nestedRoot('llm-deck-actions-panel').querySelector('.close') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(deckRoot().querySelector('llm-deck-actions-panel')).toBeNull();

    (deckRoot().querySelector('.toggle-actions') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(deckRoot().querySelector('llm-deck-actions-panel')).not.toBeNull();
  });

  it('toggles the actions overlay from the composer leading action', () => {
    fixture.detectChanges();

    const leading = nestedRoot('llm-deck-composer').querySelector('.action-leading') as HTMLButtonElement;
    expect(leading.getAttribute('aria-pressed')).toBe('true');

    leading.click();
    fixture.detectChanges();

    expect(deckRoot().querySelector('llm-deck-actions-panel')).toBeNull();
  });

  it('dismisses history and resources independently', () => {
    fixture.detectChanges();

    (nestedRoot('llm-deck-history-panel').querySelector('.close') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(deckRoot().querySelector('llm-deck-history-panel')).toBeNull();
    expect(deckRoot().querySelector('llm-deck-resources-panel')).not.toBeNull();
    expect(deckRoot().querySelector('.toggle-history')).not.toBeNull();

    (nestedRoot('llm-deck-resources-panel').querySelector('.close') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(deckRoot().querySelector('llm-deck-resources-panel')).toBeNull();
    expect(deckRoot().querySelector('.toggle-resources')).not.toBeNull();
  });
});
