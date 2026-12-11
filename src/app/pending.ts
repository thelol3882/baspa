/**
 * Work that must finish before the page is printed: code highlighting,
 * diagram layout, citation formatting. Components register their promises
 * here and the app waits for all of them before it signals ready.
 */
const pending = new Set<Promise<unknown>>();

export function track<T>(work: Promise<T>): Promise<T> {
  pending.add(work);
  work.then(
    () => pending.delete(work),
    () => pending.delete(work),
  );
  return work;
}

export const hasPending = () => pending.size > 0;

export async function allSettled(): Promise<void> {
  while (pending.size) await Promise.allSettled([...pending]);
}
