# Part 14 – JavaScript and TypeScript: Interview multiple-choice questions

### Q417

**Question:** What happens when `f()` runs?

```js
function f() {
  console.log(a, typeof b);
  var a = 1;
  let b = 2;
}
f();
```

- [ ] It logs `undefined undefined`, because `typeof` is safe on any name
- [x] It throws a `ReferenceError`, because `b` is still in the temporal dead zone
- [ ] It logs `1 'number'`, because both declarations are hoisted with their values
- [ ] It logs `undefined 'number'`, because only `var` loses its value when hoisted

**Explanation:** `var a` is hoisted and initialised to `undefined`, but `let b` is hoisted uninitialised, and any access before its declaration line, including `typeof`, throws a `ReferenceError`. The "`typeof` is always safe" rule only holds for names that were never declared at all.

### Q418

**Question:** What does this log?

```js
function close(loan) {
  loan.status = 'Closed';
  loan = { status: 'Reopened' };
}
const l = { status: 'Active' };
close(l);
console.log(l.status);
```

- [ ] `'Active'`, because objects are passed to functions as copies
- [ ] `'Reopened'`, because objects are passed by reference like C# `ref`
- [x] `'Closed'`, because the reference is passed by value
- [ ] It throws, because `l` is `const` and cannot be changed

**Explanation:** JavaScript passes the reference by value: mutating through it changes the caller's object, but reassigning the parameter only rebinds the local variable. `const` protects the binding `l`, not the object it points to.

### Q419

**Question:** What does this log?

```js
console.log([] == false, '0' ? 'yes' : 'no', null == 0);
```

- [ ] `false yes false`
- [ ] `true no false`
- [ ] `true yes true`
- [x] `true yes false`

**Explanation:** `[] == false` coerces both sides to numbers (`''` then `0`), so it is `true`; `'0'` is a non-empty string and therefore truthy; `null` loosely equals only `undefined` (and itself), so `null == 0` is `false`. Truthiness and `==` follow different rules, which is why `[]` is truthy yet `== false`.

### Q420

**Question:** What does this log?

```js
function counter() {
  let n = 0;
  return { inc: () => ++n, get: () => n };
}
const a = counter();
const b = counter();
a.inc(); a.inc(); b.inc();
console.log(a.get(), b.get());
```

- [x] `2 1`
- [ ] `3 3`
- [ ] `0 0`
- [ ] `2 0`

**Explanation:** Each call to `counter` creates a new `n`, shared only by the two functions returned from that call, and closures capture the live binding rather than a snapshot. `0 0` assumes the getter copied `n` at creation; `3 3` assumes all instances share one variable.

### Q421

**Question:** In an ES module, what does this log?

```js
const loan = {
  id: 42,
  regular() { return this?.id; },
  arrow: () => this?.id,
};
const f = loan.regular;
console.log(loan.regular(), loan.arrow(), f());
```

- [ ] `42 42 undefined`
- [x] `42 undefined undefined`
- [ ] `42 undefined 42`
- [ ] `undefined 42 undefined`

**Explanation:** A regular method gets `this` from the call site, so `loan.regular()` sees `loan` while the detached `f()` gets `undefined` (modules are strict). The arrow function has no own `this` and uses the module's top-level `this`, which is `undefined`, not the object literal.

### Q422

**Question:** What does this log?

```js
class Loan { repay() { return 'original'; } }
const a = new Loan();
const b = new Loan();
Loan.prototype.repay = () => 'patched';
console.log(a.repay === b.repay, a.hasOwnProperty('repay'), a.repay());
```

- [ ] `false true original`
- [ ] `true true patched`
- [x] `true false patched`
- [ ] `true false original`

**Explanation:** Class methods live once on `Loan.prototype` and instances find them by walking the prototype chain at call time, so both instances share the method and see the patch. Instances created earlier do not hold a copy of the original method.

### Q423

**Question:** What does this log?

```js
const s = { fee: 0, note: '', rate: null };
console.log(s.fee || 5, s.note ?? 'n/a', s.rate ?? 2, s.term?.months);
```

- [ ] `0 '' 2 undefined`
- [ ] `5 'n/a' 2 undefined`
- [ ] `5 'n/a' null undefined`
- [x] `5 '' 2 undefined`

**Explanation:** `||` falls back on any falsy value, so a fee of `0` becomes `5`, while `??` falls back only on `null` or `undefined`, so `''` is kept and `null` becomes `2`. Optional chaining on the missing `term` short-circuits to `undefined` instead of throwing.

### Q424

**Question:** What does this log?

```js
const loan = { id: 1, borrower: { name: 'Sita' } };
const { id, ...rest } = loan;
const copy = { ...loan, id: 2 };
copy.borrower.name = 'Ram';
console.log(Object.keys(rest), loan.borrower.name);
```

- [x] `['borrower'] 'Ram'`
- [ ] `['borrower'] 'Sita'`
- [ ] `['id', 'borrower'] 'Ram'`
- [ ] `[] 'Sita'`

**Explanation:** Rest collects the properties not already destructured, so `rest` has only `borrower`. Object spread is a shallow copy: `copy.borrower` is the same object as `loan.borrower`, so the rename is visible through the original.

### Q425

**Question:** What does this log?

```js
const amounts = [500, 1000, 50];
const sorted = amounts.sort();
console.log(sorted === amounts, amounts[0]);
```

- [ ] `false 50`
- [x] `true 1000`
- [ ] `false 1000`
- [ ] `true 50`

**Explanation:** `sort` mutates the array in place and returns the same array, and without a comparator it compares values as strings, so `'1000'` sorts before `'50'`. Use `toSorted((a, b) => a - b)` (ES2023) for a numeric, non-mutating sort.

### Q426

**Question:** What does this log?

```js
const loan = { due: new Date('2026-01-15'), fees: new Map([['late', 500]]) };
const a = JSON.parse(JSON.stringify(loan));
const b = structuredClone(loan);
console.log(typeof a.due, a.fees instanceof Map, b.due instanceof Date, b.fees.get('late'));
```

- [ ] `object true true 500`
- [ ] `string false false undefined`
- [x] `string false true 500`
- [ ] It throws a `DataCloneError` when cloning the `Map`

**Explanation:** The JSON round trip turns the `Date` into an ISO string and the `Map` into `{}`, while `structuredClone` deep-copies both `Date` and `Map` correctly. `structuredClone` throws only for values such as functions and DOM nodes, not for `Map`.

### Q427

**Question:** With native ES modules, what does `main.js` log?

```js
// counter.js
export let count = 0;
export function inc() { count++; }

// main.js
import { count, inc } from './counter.js';
inc();
console.log(count);
```

- [ ] `0`, because an import copies the value at load time
- [ ] `undefined`, because the import is hoisted above the export
- [ ] It throws, because imported bindings are read-only
- [x] `1`, because ES module imports are live bindings

**Explanation:** ES module imports are live views of the exporting module's variables, so the change made inside `inc` is visible. The binding is read-only only for the importer (assigning `count = 5` in `main.js` would throw); destructuring `require()` in CommonJS would have copied `0`.

### Q428

**Question:** In a browser, in what order are the letters logged?

```js
setTimeout(() => console.log('A'), 0);
Promise.resolve().then(() => {
  console.log('B');
  setTimeout(() => console.log('C'), 0);
  queueMicrotask(() => console.log('D'));
});
console.log('E');
```

- [x] `E B D A C`
- [ ] `E A B D C`
- [ ] `E B A D C`
- [ ] `B E D A C`

**Explanation:** Synchronous code runs first (`E`), then the microtask queue is drained completely, including the microtask queued from inside a microtask (`B`, `D`), and only then does the loop take the next task. The first timer (`A`) was queued before `C`, so it runs first.

### Q429

**Question:** What does this log?

```js
const p = new Promise((resolve) => {
  console.log(1);
  resolve('x');
  resolve('y');
});
p.then((v) => console.log(v));
console.log(2);
```

- [ ] `2 1 x`
- [ ] `1 x 2`
- [x] `1 2 x`
- [ ] `1 2 y`

**Explanation:** The executor runs synchronously, so `1` is logged immediately; a promise settles only once, so the second `resolve` is ignored. `then` handlers always run later as microtasks, even on an already settled promise, so `2` comes before `x`.

### Q430

**Question:** `fetchLoan()` returns a promise that rejects with `new Error('boom')`. What is logged?

```js
async function load() {
  try {
    return fetchLoan();
  } catch {
    return 'fallback';
  }
}
load().then(console.log, (e) => console.log('rejected:', e.message));
```

- [ ] `fallback`, because the `try` block surrounds the call
- [ ] `undefined`, because the error is swallowed by the `catch`
- [ ] Nothing: the rejection is unhandled and crashes the page
- [x] `rejected: boom`, since the promise is not awaited

**Explanation:** `return fetchLoan()` leaves the `try` block before the promise settles, so the `catch` never sees the rejection and `load()` adopts it. Writing `return await fetchLoan()` makes the rejection throw inside the `try`, and `'fallback'` would be returned.

### Q431

**Question:** You call `Promise.all([a, b, c])`. `b` rejects after 100 ms; `a` and `c` would fulfil after 2 s. What happens?

- [ ] It rejects at about 2 s, after every input settles, like `Task.WhenAll`
- [x] It rejects at about 100 ms; `a` and `c` keep running and are ignored
- [ ] It rejects at about 100 ms, and `a` and `c` are cancelled for you
- [ ] It fulfils at 2 s with `undefined` in the position of `b`

**Explanation:** `Promise.all` fails fast on the first rejection, but promises are not cancellable, so the other operations continue and their results are discarded; use an `AbortController` to stop them. Waiting for all outcomes is `Promise.allSettled`, which never rejects.

### Q432

**Question:** The server answers this request in 50 ms with HTTP 500. What is logged?

```js
try {
  const res = await fetch('/api/loans/42', { signal: AbortSignal.timeout(5000) });
  console.log('got', res.status);
} catch (e) {
  console.log('caught', e.name);
}
```

- [x] `got 500`
- [ ] `caught TypeError`
- [ ] `caught HttpError`
- [ ] `caught AbortError`

**Explanation:** `fetch` rejects only for network failures and aborts; an HTTP error status is a successful fetch with `res.ok === false`. Retry and error logic therefore has to inspect `res.status` itself; the timeout signal would only fire after 5 s, with a `TimeoutError`.

### Q433

**Question:** A search box calls `debounce(search, 300)` on every `input` event. The user types `loan` at one key every 100 ms, then stops. What happens?

- [ ] Four calls, each delayed by 300 ms
- [ ] One call with `'l'`, made at once on the first keystroke
- [x] One call with `'loan'`, 300 ms after the last key
- [ ] Two calls, with `'lo'` and `'loan'`, 300 ms apart

**Explanation:** A debounce resets its timer on every call, so only the last call in a burst survives, after a quiet period. Firing at a steady maximum rate during the burst is throttling; firing on the first event is a leading-edge debounce.

### Q434

**Question:** The markup is `<ul id="list"><li><button><span>x</span></button></li></ul>`. The user clicks the `<span>`. What does this log?

```js
document.querySelector('#list').addEventListener('click', (e) => {
  console.log(e.target.tagName, e.currentTarget.id);
});
```

- [ ] `BUTTON list`
- [ ] `UL list`
- [ ] `LI list`
- [x] `SPAN list`

**Explanation:** `event.target` is the innermost element actually clicked, while `event.currentTarget` is the element the listener is attached to. That is why delegation code uses `e.target.closest('button')` to find the meaningful element instead of trusting `target` directly.

### Q435

**Question:** An attacker finds an XSS hole in a banking SPA. Compared with keeping the JWT in `localStorage`, what does an `HttpOnly`, `Secure`, `SameSite=Strict` session cookie change?

- [x] Script can no longer read the token, but can still call the API as the user
- [ ] XSS becomes harmless, because the attacker has no way left to act as the user
- [ ] Nothing, because both are readable by script once the page is served over HTTPS
- [ ] The cookie also stops the injected script from running, because it enables a CSP

**Explanation:** `HttpOnly` hides the cookie from JavaScript, so the token cannot be stolen and reused elsewhere, but the injected script still runs in the page and the browser attaches the cookie to its requests. Preventing XSS itself (output encoding, CSP) is still required.

### Q436

**Question:** Building 5,000 amortization schedules takes 3 s of pure calculation and freezes the page. A developer moves the loop into an `async` function and awaits it. What is the result?

- [ ] The page stays responsive, because `async` functions run on a background thread
- [x] The page still freezes; the loop needs a Web Worker or to be split into chunks
- [ ] The page stays responsive, because each loop iteration now yields to the event loop
- [ ] The page still freezes, because `fetch` calls inside workers also block the page

**Explanation:** An `async` function runs synchronously until its first `await`, so CPU-bound work still blocks the main thread. A Web Worker runs it on another thread and posts results back; "async is for waiting, workers are for computing".

### Q437

**Question:** `audit()` returns a promise that resolves after a delay, and the two calls resolve in the order they were made. What is logged?

```js
let balance = 100;
async function withdraw(amount) {
  const current = balance;
  await audit(amount);
  balance = current - amount;
}
await Promise.all([withdraw(30), withdraw(50)]);
console.log(balance);
```

- [ ] `20`, because JavaScript is single-threaded, so races cannot happen
- [ ] `70`, because the first call holds a lock until it has finished
- [x] `50`, because both calls read `balance` before either one resumes
- [ ] It throws, because two async calls cannot write the same variable

**Explanation:** Code between `await`s runs atomically, but each call reads `balance` (100) before suspending, and the later write (`100 - 50`) overwrites the first. JavaScript has no torn writes or locks, yet lost updates still happen at `await` boundaries.

### Q438

**Question:** With `strict` on, what happens with this code?

```ts
interface Repayment { amount: number }
const r = JSON.parse('{"amount":"1500.00"}') as Repayment;
console.log(r.amount.toFixed(2));
```

- [ ] A compile error, because the JSON text does not match `Repayment`
- [ ] It prints `1500.00`, because `as` converts the string to a number
- [ ] The `as` cast throws at runtime, like an `InvalidCastException`
- [x] It compiles, then throws a `TypeError` as `toFixed` is missing

**Explanation:** `as` is a compile-time assertion that emits no code, and the interface is erased, so nothing checks the shape at runtime; `amount` is really a string. Catching this needs runtime validation at the boundary, such as a schema.

### Q439

**Question:** Which statement about these declarations is true?

```ts
interface Loan { id: number }
interface Loan { branch: string }

type A = { id: number } & { id: string };
```

- [x] `Loan` has `id` and `branch`, and `A['id']` is `never`
- [ ] The second `Loan` is a duplicate identifier error
- [ ] `Loan` has both members, and `A['id']` is `number | string`
- [ ] `Loan` keeps only `branch`, because later declarations win

**Explanation:** Interfaces support declaration merging, so the two `Loan` declarations combine. An intersection with conflicting property types does not report an error; it silently makes the property `never`, whereas `extends` with an incompatible override is a compile error.

### Q440

**Question:** What is the type of `x` on the marked line?

```ts
function f(x: string | number | null) {
  if (typeof x === 'object') {
    return x; // here
  }
}
```

- [ ] `never`
- [x] `null`
- [ ] `object`
- [ ] `string | number | null`

**Explanation:** Control-flow analysis narrows using JavaScript's real `typeof` semantics, and `typeof null` is `'object'`, so only the `null` member survives. That is why narrowing an object type needs an extra `x !== null` check.

### Q441

**Question:** Which numbered lines fail to compile?

```ts
function f(a: any, u: unknown) {
  a.amount.toFixed(2);   // 1
  u.amount;              // 2
  const n: number = u;   // 3
  const v: unknown = a;  // 4
}
```

- [ ] Line 1 only
- [ ] Lines 1, 2 and 3
- [x] Lines 2 and 3
- [ ] Lines 2, 3 and 4

**Explanation:** Anything can be assigned to `unknown`, but an `unknown` value cannot be used or assigned to a specific type until you narrow it. `any` disables checking in both directions, so line 1 compiles and can fail at runtime.

### Q442

**Question:** Why does this TypeScript fail to compile when the C# equivalent with a `new()` constraint works?

```ts
function create<T>(): T {
  return new T();
}
```

- [ ] It needs a constraint, written as `T extends new ()` after the name
- [ ] Generic functions may return `T` only when a parameter also uses `T`
- [ ] It does compile, but it fails at runtime whenever `T` is an interface
- [x] `T` is erased, so there is no runtime value; pass a constructor in

**Explanation:** TypeScript generics are not reified: `T` exists only at compile time, so there is nothing to call `new` on. Code that must create or validate a `T` takes a runtime value such as `ctor: new () => T` or a schema.

### Q443

**Question:** Which lines does the compiler report as errors?

```ts
interface Loan { id: number; principal: number; status: 'Active' | 'Closed' }

type A = Omit<Loan, 'principle'>;
type B = Record<Loan['status'], number>;
const b: B = { Active: 3 };
```

- [x] Only the `b` assignment, because the `Closed` key is missing
- [ ] Only `A`, because `'principle'` is not a key of `Loan`
- [ ] Both `A` and the `b` assignment
- [ ] Neither, because `Record` turns every key into an optional key

**Explanation:** `Record<K, V>` requires every key in `K`, so the missing `Closed` is an error. `Omit` does not check that its keys exist, so the typo compiles and silently removes nothing.

### Q444

**Question:** `Payment` is a discriminated union handled by a `switch` on `p.kind` with `default: return assertNever(p);`, where `assertNever(x: never): never` throws. A teammate adds a `{ kind: 'wallet'; walletId: string }` member and nothing else. What happens?

- [ ] It compiles, and the new case is caught only at runtime by `assertNever`
- [x] The `default` branch stops compiling, because `p` is not `never` there
- [ ] It compiles, because a `default` branch accepts any unlisted kind
- [ ] The declaration of `assertNever` itself becomes a compile error

**Explanation:** In the `default` branch `p` is narrowed to the unhandled wallet member, which is not assignable to `never`, so every switch that misses the case breaks the build. The runtime `throw` is still worth keeping for values the server sends before the front end is updated.

### Q445

**Question:** Which lines fail to compile?

```ts
interface Customer { id: number; name: string }

const branch = { id: 7, name: 'Pokhara', city: 'Kaski' };
const c1: Customer = branch;                                    // 1
const c2: Customer = { id: 7, name: 'Pokhara', city: 'Kaski' }; // 2
```

- [ ] Both lines, because `branch` was never declared as a `Customer`
- [ ] Neither line, because extra properties are always allowed
- [x] Line 2 only, as fresh literals get an excess property check
- [ ] Line 1 only, because `branch` has a property `Customer` lacks

**Explanation:** Structural typing accepts any value with the required members, so `branch` is a valid `Customer`. A fresh object literal is additionally checked for excess properties, a lint-like rule, so line 2 fails while line 1 passes.

### Q446

**Question:** What is the type `X`?

```ts
const STATUSES = ['Pending', 'Active', 'Closed'] as const;
type Status = typeof STATUSES[number];
type OnlyStrings<T> = T extends string ? T : never;
type X = OnlyStrings<Status | 42>;
```

- [ ] `string`, because array elements widen to `string`
- [ ] `never`, because the union as a whole is not a string
- [ ] `'Pending' | 'Active' | 'Closed' | 42`
- [x] `'Pending' | 'Active' | 'Closed'`

**Explanation:** `as const` keeps the literal types, so `typeof STATUSES[number]` is the three-member union. A conditional type on a naked type parameter is distributive, so it runs per member and drops `42`; wrapping it as `[T] extends [string]` would give `never`.

### Q447

**Question:** With only `"strict": true` in `tsconfig.json`, what happens?

```ts
const rates: Record<string, number> = { home: 11.5 };
const r = rates['auto'];
console.log(r.toFixed(2));
```

- [x] Compiles, then throws; `noUncheckedIndexedAccess` would flag it
- [ ] `strictNullChecks` flags it, because the `auto` key may be missing
- [ ] It compiles and prints `NaN`, because missing keys read as `0`
- [ ] `noImplicitAny` flags it, because `r` has no type annotation

**Explanation:** `Record<string, number>` claims every key exists, so `r` is typed `number` even under `strict`, and reading `toFixed` of `undefined` throws at runtime. `noUncheckedIndexedAccess`, which is not part of `strict`, types index reads as `number | undefined`.

### Q448

**Question:** Using Zod's default object behaviour, what is `r`?

```ts
import { z } from 'zod';
const LoanSchema = z.object({ id: z.number(), principal: z.string() });
const r = LoanSchema.safeParse({ id: 1, principal: '500.00', branch: 'KTM' });
```

- [ ] `{ success: false, ... }`, because `branch` is not in the schema
- [x] `{ success: true, data }`, with `branch` stripped from `data`
- [ ] `{ success: true, data }`, with `branch` kept in `data`
- [ ] It throws a `ZodError`, because the input has an unknown key

**Explanation:** Zod object schemas strip unknown keys by default, which is usually right for API responses because the server can add fields without breaking the client. `safeParse` never throws for invalid input; it returns `success: false` with `issues`.

### Q449

**Question:** An ASP.NET Core API with default System.Text.Json settings returns `decimal Balance` and `DateTime DueDate` (with `Kind.Unspecified`). The front end uses types generated by `openapi-typescript`. Which statement is true?

- [ ] The generated types make `JSON.parse` keep `Balance` as an exact decimal value
- [ ] System.Text.Json writes `decimal` as a string by default, so precision is safe
- [x] `Balance` arrives as a JSON number and becomes a double; send money as a string
- [ ] The generated types validate responses, so a wrong `DueDate` format throws on arrival

**Explanation:** System.Text.Json writes `decimal` as a JSON number, and `JSON.parse` turns it into an IEEE 754 double, so money should travel as a string or integer minor units. Generated types are compile-time only, and the offset-less `DueDate` string is parsed by JavaScript as local time.

### Q450

**Question:** A Vite + TypeScript project contains a type error in one component. What does `vite build` do?

- [ ] It fails with the type error, the same way `dotnet build` would
- [ ] It emits the bundle but leaves out the file that has the error
- [ ] It fails only in production mode, because dev mode skips checks
- [x] It emits the bundle, because types are stripped, not checked

**Explanation:** Vite transpiles TypeScript with esbuild, which strips types file by file without type-checking. CI therefore has to run `tsc --noEmit` (or `tsc -b`) as a separate gate.

### Q451

**Question:** This Vitest test passes even when `getLoan` resolves successfully. Why?

```ts
it('throws on 404', () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 404 })));
  expect(getLoan(42)).rejects.toThrow(/not found/i);
});
```

- [x] The `rejects` check is not awaited, so the test ends before it runs
- [ ] A 404 must be mocked with `mockRejectedValue`, not `mockResolvedValue`
- [ ] `vi.stubGlobal` cannot replace `fetch`; only MSW can intercept requests
- [ ] `toThrow` works only on synchronous functions, never on async results

**Explanation:** `expect(...).rejects` returns a promise; without `await` (or `return`) the test function finishes and passes before the assertion settles. Mocking a resolved `Response` with status 404 is correct, because `fetch` does not reject on HTTP errors.

### Q452

**Question:** Which setup reflects how ESLint and Prettier are usually combined in a team?

- [ ] Run Prettier as an ESLint rule with `eslint-plugin-prettier`, so one tool reports all
- [x] Prettier formats; ESLint finds bugs, `eslint-config-prettier` last; CI runs both
- [ ] Rely on the `husky` pre-commit hook alone, as `lint-staged` checks every staged file
- [ ] Let ESLint's stylistic rules own formatting, and use Prettier only inside the editor

**Explanation:** Prettier owns formatting and ESLint owns correctness, with `eslint-config-prettier` disabling the conflicting style rules. Hooks keep commits fast but can be skipped with `--no-verify`, so CI is the real gate; running Prettier inside ESLint is slower and noisier.

### Q453

**Question:** What is the best first step for migrating a large jQuery-era JavaScript codebase to TypeScript?

- [ ] Rename every `.js` file to `.ts` and add `any` wherever the compiler complains
- [ ] Turn on `strict` everywhere on day one, so every problem is visible at once
- [x] Add a `tsconfig` with `allowJs` and lenient settings, gated by `tsc --noEmit`
- [ ] Rewrite the app in TypeScript on a branch and switch over when it is complete

**Explanation:** With `allowJs`, `.js` and `.ts` files coexist and types are erased, so the app keeps shipping while leaf modules are converted and strict flags are ratcheted one at a time. Mass renaming with `any` hides the bugs, and strict-on-day-one or a big-bang rewrite usually stalls.

### Q454

**Question:** `deepMerge` is a naive recursive merge that copies every key. What does this log?

```js
const config = {};
const body = JSON.parse('{"__proto__": {"isAdmin": true}}');
deepMerge(config, body);
console.log({}.isAdmin);
```

- [ ] `undefined`, because `JSON.parse` drops any `__proto__` key
- [ ] `undefined`, because only `config` received the new property
- [ ] It throws, because `__proto__` is a reserved key in JSON text
- [x] `true`, because the merge wrote onto `Object.prototype`

**Explanation:** `JSON.parse` creates an own property named `__proto__`, and the naive merge then reads `config['__proto__']`, which is `Object.prototype`, and copies `isAdmin` onto it, so every object inherits it. Reject `__proto__`, `constructor` and `prototype` keys, or validate input with a schema.

### Practical

**Question:** In the typed repayments client, an attempt gets HTTP 503 with `Retry-After: 30`, but only 8 s remain of the 20 s overall budget. What should the client do?

- [x] Stop and return the 503 error, as waiting would exceed the budget
- [ ] Sleep for 30 s, because `Retry-After` must always be honoured in full
- [ ] Ignore `Retry-After` and retry after the usual jittered back-off delay
- [ ] Retry at once, because a 503 response means the server has recovered

**Explanation:** `Retry-After` is treated as a floor for the delay, and when that delay would pass the overall deadline the client stops early with its last error instead of sleeping uselessly. Retrying sooner than the server asked adds load to an API that is already struggling.
