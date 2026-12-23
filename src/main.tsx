import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { USE_MOCK } from './api/client';
import { App } from './App';

async function start() {
  if (USE_MOCK) {
    const { worker } = await import('./mocks/browser');
    await worker.start({ onUnhandledFrame: 'bypass', quiet: true });
  }
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

void start();
