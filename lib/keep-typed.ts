/*
 * A form can be filled in seconds before the page's scripts are ready, on a slow phone or a weak signal. A press on
 * the button in that time is posted by the browser itself (components/forms/LeadForm.tsx, app/api/lead/route.ts).
 * This is for whoever is still typing when the scripts start.
 *
 * No imports, so `node --experimental-strip-types` can run the tests.
 */

/** Every field that holds something, with what it holds. */
const filledFields = (form: HTMLFormElement) =>
  Array.from(form.elements)
    .filter((el) => el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement)
    .filter((el) => el.type !== "hidden" && (el.type === "checkbox" ? (el as HTMLInputElement).checked : el.value))
    .map((el) => [el, el.value] as const);

/**
 * Called once when the form is ready. React does not know what was typed before it started and would wipe it, so
 * every filled field is entered again for React to see.
 * Returns whether someone had already begun, so the fill time can be counted from the page's start.
 */
export function keepTyped(form: HTMLFormElement): boolean {
  const before = filledFields(form);
  // Not inside React's own effect, where it would put off the redraw and read the fields after emptying them.
  setTimeout(() => {
    // Read again for a key pressed since, and all before the first event: React redraws after each one, and that
    // wipes the fields it wasn't told about yet. A box counts only as it is now: one just unticked stays unticked.
    for (const [el, value] of new Map([...before.filter(([el]) => el.type !== "checkbox"), ...filledFields(form)])) {
      if (el.type === "checkbox") {
        (el as HTMLInputElement).checked = false;
        el.click();
      } else {
        el.value = "";
        // The prototype's setter, because React watches the element's own.
        Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), "value")!.set!.call(el, value);
        el.dispatchEvent(new Event("input", { bubbles: true }));
      }
    }
  }, 0);
  return before.length > 0;
}
