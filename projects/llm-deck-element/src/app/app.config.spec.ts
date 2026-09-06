import { appConfig } from './app.config';

describe('Custom Element application configuration', () => {
  it('provides browser application services', () => {
    expect(appConfig.providers).toBeTruthy();
  });
});