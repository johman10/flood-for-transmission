import type { Alert, AlertType } from '~types/alerts';

const ALERT_DURATION = 5000;

class AlertStore {
  #state = $state<Alert[]>([]);
  #lastId = 0;

  get list(): Alert[] {
    return this.#state;
  }

  remove(id: number): void {
    this.#state = this.#state.filter((alert) => alert.id !== id);
  }

  add(message: string, type: AlertType = 'positive'): void {
    this.#lastId += 1;
    const id = this.#lastId;
    setTimeout(() => {
      this.remove(id);
    }, ALERT_DURATION);
    this.#state = [...this.#state, { id, message, type }];
  }
}

export const alerts = new AlertStore();
