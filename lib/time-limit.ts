/* Browser- and server-safe (no Node imports): the lead form (components/forms/LeadForm.tsx) and lib/lead-forward.ts use it. */

/** `p`, or a rejection (an Error named "TimeoutError") once `ms` have passed. The work in `p` is left to run. */
export function within<T>(p: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const stop = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      const e = new Error(`no answer within ${ms} ms`);
      e.name = "TimeoutError";
      reject(e);
    }, ms);
  });
  return Promise.race([p, stop]).finally(() => clearTimeout(timer));
}
