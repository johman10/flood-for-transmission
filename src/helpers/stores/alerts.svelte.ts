import type { Alert, AlertType } from '~types/alerts';

const ALERT_DURATION = 5000;

class AlertStore {
  #state = $state<Alert[]>([]);

  get list(): Alert[] {
    return this.#state;
  }

  remove(id: string): void {
    this.#state = this.#state.filter((alert) => alert.id !== id);
  }

  add(message: string, type: AlertType = 'positive'): void {
    const id = self.crypto.randomUUID();
    setTimeout(() => {
      this.remove(id);
    }, ALERT_DURATION);
    this.#state = [...this.#state, { id, message, type }];
  }
}

export const alerts = new AlertStore();
