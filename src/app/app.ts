import { Component, signal } from '@angular/core';
import { LlmDeckComponent, type ActionLaunch, type ActionProposal, type ResourceItem } from 'llm-deck-angular';

@Component({
  imports: [LlmDeckComponent],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  protected readonly lastSubmittedGoal = signal('');

  protected readonly resources = signal<readonly ResourceItem[]>([]);

  protected readonly actions = signal<readonly ActionProposal[]>([
    {
      id: 'create-sales-order',
      title: 'Crea ordine di vendita',
      description: 'Genera un nuovo ordine di vendita per un cliente esistente.',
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
            { value: 'delta', label: 'Delta Logistica' },
          ],
        },
        { type: 'date', name: 'consegna', label: 'Data di consegna richiesta' },
        { type: 'text', name: 'riferimento', label: 'Riferimento cliente', hint: 'Codice ordine del cliente, se disponibile' },
        { type: 'boolean', name: 'urgente', label: 'Ordine urgente' },
      ],
    },
    {
      id: 'check-availability',
      title: 'Verifica disponibilità articoli',
      description: 'Controlla le giacenze di magazzino prima di confermare le righe.',
      tool: 'inventory.availability.check',
      parameters: [{ type: 'number', name: 'soglia', label: 'Soglia minima pezzi', required: true }],
    },
    {
      id: 'open-order-management',
      title: 'Apri gestione ordini',
      description: 'Prosegui nel gestionale con i dati aggiornati dalle azioni eseguite.',
      tool: 'erp.orders.open',
    },
  ]);

  protected onGoalSubmitted(goal: string): void {
    this.lastSubmittedGoal.set(goal);
  }

  /** Simulates the backend registering the objects an action produced. */
  protected onActionLaunched(launch: ActionLaunch): void {
    this.resources.update((resources) => [
      ...resources,
      {
        id: `${launch.action.id}-${resources.length}`,
        label: `Esito: ${launch.action.title}`,
        description: 'Oggetto generato dall’azione avviata.',
        originActionId: launch.action.id,
      },
    ]);
  }
}
