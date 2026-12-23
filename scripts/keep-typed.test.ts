import { test } from "node:test";
import assert from "node:assert/strict";
import { keepTyped } from "../lib/keep-typed.ts";

/* The two field classes keepTyped() looks for, as far as it uses them. */
class Field extends EventTarget {
  type = "text";
  checked = false;
  #value = "";
  seen: string[] = [];
  get value() { return this.#value; }
  set value(v: string) { this.#value = v; }
  click() { this.checked = !this.checked; this.seen.push(`click ${this.checked}`); }
  dispatchEvent(e: Event) { this.seen.push(`${e.type} ${this.value}`); return true; }
}
class Area extends Field {
  get value() { return super.value; }
  set value(v: string) { super.value = v; }
}
Object.assign(globalThis, { HTMLInputElement: Field, HTMLTextAreaElement: Area });
/** Like React: told of one field, it redraws, and every field it wasn't told of is emptied. */
function redrawing(...fields: Field[]) {
  const told = new Set<Field>();
  for (const f of fields)
    for (const how of ["click", "dispatchEvent"] as const) {
      const real = f[how].bind(f) as (e: Event) => boolean;
      f[how] = ((e: Event) => {
        real(e);
        told.add(f);
        for (const o of fields) if (!told.has(o)) Object.assign(o, { value: "", checked: false });
        return true;
      }) as Field["click"] & Field["dispatchEvent"];
    }
  return fields;
}
const field = (over: Partial<Field>) => Object.assign(new Field(), over);

test("what was typed and ticked is entered again", async () => {
  const name = field({ value: "Pat Example" });
  const empty = field({});
  const phone = field({ value: "(202) 555-0143" });
  const note = Object.assign(new Area(), { type: "textarea", value: "Hello" });
  const box = field({ type: "checkbox", value: "on", checked: true });
  const form = { elements: redrawing(name, empty, phone, note, box) };
  assert.equal(keepTyped(form as unknown as HTMLFormElement), true);
  phone.value += "9"; // a key pressed just before the fields are entered again
  await new Promise((r) => setTimeout(r, 5));
  assert.deepEqual([name.value, name.seen], ["Pat Example", ["input Pat Example"]]);
  assert.deepEqual([phone.value, note.value], ["(202) 555-01439", "Hello"]);
  assert.deepEqual(empty.seen, []);
  assert.deepEqual([box.checked, box.seen], [true, ["click true"]]);
});

test("an untouched form is left as it is", () => {
  assert.equal(keepTyped({ elements: [field({})] } as unknown as HTMLFormElement), false);
});

test("a box unticked just before the fields are entered again stays unticked", async () => {
  const name = field({ value: "Pat Example" });
  const box = field({ type: "checkbox", value: "on", checked: true });
  const form = { elements: redrawing(name, box) };
  keepTyped(form as unknown as HTMLFormElement);
  box.checked = false;
  await new Promise((r) => setTimeout(r, 5));
  assert.deepEqual([name.value, box.checked, box.seen], ["Pat Example", false, []]);
});
