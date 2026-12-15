// Runs async tasks one after another. Every write is a read-modify-write of a whole stored list,
// so two writes running at the same time (a double tap, two screens saving) could overwrite each other.
export function createQueue() {
  let tail: Promise<unknown> = Promise.resolve();
  return function enqueue<T>(task: () => Promise<T>): Promise<T> {
    const run = tail.then(task, task);
    // A failed task must not block the ones after it; the caller still sees its error.
    tail = run.catch(() => undefined);
    return run;
  };
}
