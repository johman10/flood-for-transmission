type Update<State> = (state: State) => State;

// For stores that show a change before Transmission handled it, and also request
// their values again and again
export abstract class OptimisticStore<State> {
  // Always replaced as a whole and never mutated, so deep reactivity is not
  // needed.
  #state: State;
  // Counts the starts and ends of changes. An answer to a request from before
  // the last one can have old values.
  #changeCount = 0;

  constructor(initialState: State) {
    this.#state = $state.raw(initialState);
  }

  protected get state(): State {
    return this.#state;
  }

  // For a change that Transmission already handled
  protected change(update: Update<State>): void {
    this.#changeCount += 1;
    this.#state = update(this.#state);
  }

  // Returns whether the request succeeded, the change is undone when it didn't
  protected async changeOptimistically(
    request: Promise<unknown>,
    update: Update<State>,
    undo: (state: State, previousState: State) => State
  ): Promise<boolean> {
    const previousState = this.#state;
    this.change(update);
    try {
      await request;
      // Only counts the end, the change is already shown
      this.change((state) => state);
      return true;
    } catch {
      this.change((state) => undo(state, previousState));
      return false;
    }
  }

  // For values from Transmission that weren't loaded before
  protected receive(update: Update<State>): void {
    this.#state = update(this.#state);
  }

  // Returns whether the answer is used, it's ignored when something changed since
  // the request
  protected async refresh<Answer>(
    request: Promise<Answer>,
    update: (state: State, answer: Answer) => State
  ): Promise<boolean> {
    const changeCount = this.#changeCount;
    const answer = await request;
    if (changeCount !== this.#changeCount) return false;

    this.receive((state) => update(state, answer));
    return true;
  }
}
