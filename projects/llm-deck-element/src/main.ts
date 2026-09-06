import { createApplication } from '@angular/platform-browser';
import { createCustomElement } from '@angular/elements';
import { appConfig } from './app/app.config';
import { LlmDeckComponent } from 'llm-deck-angular';

createApplication(appConfig)
	.then((application) => {
		const element = createCustomElement(LlmDeckComponent, { injector: application.injector });

		if (!customElements.get('llm-deck')) {
			customElements.define('llm-deck', element);
		}
	})
	.catch((error: unknown) => console.error(error));
