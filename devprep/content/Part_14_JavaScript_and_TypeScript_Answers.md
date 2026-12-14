# Part 14 – JavaScript and TypeScript
## Senior .NET Developer Interview Answers

Answers follow questions 417–454 and the practical scenario in the original interview preparation guide. They are written for a .NET developer who has used JavaScript and jQuery and now needs modern JavaScript (ES2015+) and TypeScript at senior level, and they compare with C# where that helps. Part 7 covers jQuery and browser performance troubleshooting and Part 12 covers React; those answers are cross-referenced rather than repeated. Version notes (for example "ES2022+" or "TypeScript 5.0+") show when a feature appeared.

### Topics covered
- Language fundamentals: scope and hoisting, types and equality, closures, `this`, prototypes, modern syntax, arrays, copying, modules
- Asynchronous JavaScript: the event loop, Promises, `async`/`await`, cancellation, debouncing, DOM events, storage, Web Workers, and comparison with C# `Task`
- TypeScript: the type system, narrowing, `unknown` and `never`, generics, utility, mapped and conditional types, `tsconfig`, runtime validation, and API contracts with ASP.NET Core
- Tooling and quality: bundlers, testing, linting and formatting, migrating to TypeScript, and security


## 34. JavaScript fundamentals

### 417. var, let, const, hoisting, and the temporal dead zone
`var` is function-scoped and hoisted with the value `undefined`; `let` and `const` are block-scoped and hoisted but unusable until their declaration runs (the temporal dead zone). `const` prevents reassigning the binding, not mutating the object.

In modern code, use **`const`** by default, **`let`** when the variable must be reassigned, and never `var`. **Hoisting** means the engine creates every binding in a scope before executing any of its code. For `var` the binding is initialised to `undefined` immediately; for `let`, `const` and `class` it stays uninitialised until the declaration line, and touching it in that window throws a `ReferenceError`. That window is the **temporal dead zone (TDZ)**.

| | `var` | `let` | `const` |
|---|---|---|---|
| Scope | Function | Block | Block |
| Hoisted value | `undefined` | Uninitialised (TDZ) | Uninitialised (TDZ) |
| Redeclare in same scope | Allowed | SyntaxError | SyntaxError |
| Reassign | Yes | Yes | No (TypeError) |
| Top-level creates `window` property | Yes (classic scripts) | No | No |

```js
console.log(rate);      // undefined  (var hoisted with undefined)
var rate = 0.12;

console.log(term);      // ReferenceError: Cannot access 'term' before initialization
let term = 36;

const loan = { id: 42, balance: 500000 };
loan.balance = 450000;  // fine: the object is mutable
loan = {};              // TypeError: Assignment to constant variable
```

Function declarations are hoisted completely (name and body), so they can be called above their definition. Function expressions assigned to `const` follow the TDZ rule, which is why calling `const calc = () => ...` too early fails.

**The classic loop bug** shows why block scope matters:

```js
for (var i = 0; i < 3; i++) setTimeout(() => console.log(i)); // 3 3 3
for (let j = 0; j < 3; j++) setTimeout(() => console.log(j)); // 0 1 2
```

With `let`, each iteration gets a fresh binding that the callback closes over (Q420); with `var` there is one shared `i`.

**Pitfalls**
- Believing `const` makes objects immutable. Use `Object.freeze` (shallow) or readonly types in TypeScript for that.
- Shadowing an outer variable inside a block and then reading it before its `let` line, which throws instead of reading the outer value.

**Interview tip:** Compare with C#: `let`/`const` behave like C# locals (block-scoped, must be assigned before use), but the C# compiler catches use-before-assignment at compile time, while JavaScript's TDZ fails at runtime.


### 418. Data types, copying, and comparison
JavaScript has seven primitive types (`string`, `number`, `bigint`, `boolean`, `undefined`, `null`, `symbol`) and one reference type, `object`. Primitives are compared and copied by value; objects, arrays and functions are copied and compared by reference.

**Primitives** are immutable values: string methods return new strings, and there is no way to change `5` in place. Everything else is an **object**, including arrays, functions, dates, maps and class instances. Assigning an object copies the reference, so two variables point at the same instance, like reference types in C#. Unlike C#, JavaScript has no user-defined value types (no `struct`) and no operator overloading, so `===` on objects always means identity.

```js
let a = 100;
let b = a;
b = 200;
console.log(a);                 // 100  (primitive copied by value)

const loan = { id: 42, balance: 1000 };
const alias = loan;
alias.balance = 0;
console.log(loan.balance);      // 0    (same object)

console.log({ id: 1 } === { id: 1 });   // false (different references)
console.log([1, 2] === [1, 2]);         // false
console.log('NPR' === 'NPR');           // true  (strings compare by value)
```

**Type quirks worth knowing**
- `typeof null === 'object'` is a historical bug; check `value === null` explicitly.
- `typeof` on a function returns `'function'`, and `Array.isArray` is the reliable array check.
- **`number`** is an IEEE 754 double: `0.1 + 0.2 === 0.30000000000000004`, and integers are exact only up to `Number.MAX_SAFE_INTEGER` (2^53 - 1).
- **`bigint`** (ES2020) holds arbitrary-size integers (`10n`) but cannot be mixed with `number` in arithmetic.
- `NaN !== NaN`; use `Number.isNaN` or `Object.is(NaN, NaN)` (true).

There is no `decimal` type. For money, store amounts as **integer minor units** (paisa or cents) or as strings from the API, and format with `Intl.NumberFormat`. A loan balance of `12345.67` sent as a JSON number can lose precision in calculations, so many teams serialise C# `decimal` as a string and handle arithmetic on the server.

**Comparing objects by value** needs your own logic: compare the fields that define identity (`a.id === b.id`), or use a library deep-equal for tests. `JSON.stringify(a) === JSON.stringify(b)` is fragile because key order matters.

**Pitfalls**
- Passing an object to a function and mutating it, expecting the caller's copy to be untouched. Arguments are passed by value, but for objects that value is a reference.
- Using objects as `Map` keys and looking them up with a structurally equal but different object.

**Interview tip:** Say "JavaScript is pass-by-value, where the value of an object is a reference", which is exactly how C# passes reference types without `ref`. See Q426 for copying.


### 419. == vs ===, coercion, truthy and falsy
`===` (strict equality) compares type and value with no conversion, while `==` (loose equality) first coerces the operands to a common type using complex rules. Use `===` everywhere; the one common accepted exception is `x == null`, which matches both `null` and `undefined`.

**Type coercion** is JavaScript's implicit conversion of a value to another type. With `==`, comparing a string and a number converts the string to a number, booleans become numbers, and objects are converted to primitives via `valueOf`/`toString`. The rules are specified but surprising, which is why most style guides (and ESLint's `eqeqeq` rule) forbid `==`.

```js
console.log(0 == '');           // true
console.log('0' == false);      // true
console.log('' == false);       // true
console.log(null == undefined); // true
console.log(null == 0);         // false
console.log([] == false);       // true  ([] -> '' -> 0)
console.log(NaN == NaN);        // false

console.log(0 === '');          // false
console.log('5' + 1);           // '51'  (+ with a string concatenates)
console.log('5' - 1);           // 4     (- forces numeric conversion)
```

**Falsy values** are exactly: `false`, `0`, `-0`, `0n`, `''`, `null`, `undefined` and `NaN` (plus the legacy `document.all`). Everything else is **truthy**, including `'0'`, `'false'`, `[]` and `{}`.

| Expression | Result | Why |
|---|---|---|
| `if ([])` | runs | Empty arrays are objects, so truthy |
| `if ('0')` | runs | Non-empty string |
| `if (balance)` with `balance = 0` | skipped | `0` is falsy |
| `Boolean(NaN)` | `false` | `NaN` is falsy |

The truthiness trap appears in real code: `const fee = input.fee || 500` replaces a legitimate fee of `0` with `500`. Use **nullish coalescing** (`??`, Q423) when only `null`/`undefined` should trigger the default.

**Pitfalls**
- Form values are always strings: `'10' > '9'` is `false` because strings compare lexicographically. Convert with `Number(value)` and check `Number.isNaN`.
- `parseInt('08abc')` returns `8` silently; `Number('08abc')` returns `NaN`, which is usually the safer behaviour for validation.
- `Object.is` differs from `===` only for `NaN` (equal) and `+0`/`-0` (not equal).

**Interview tip:** C# refuses to compile `0 == ""`. In JavaScript the bug only shows at runtime, so strict equality plus TypeScript (which flags comparisons between unrelated types) recovers most of that safety.


### 420. Closures
A closure is a function together with the variables from the scope where it was created; the function keeps access to them even after that outer function has returned. Closures give JavaScript private state, factories, and callbacks that remember context.

Every function in JavaScript captures its **lexical environment**: the variables in scope where it was *defined*, not where it is called. The captured variables are live bindings, not snapshots, so if they change, the closure sees the new value. This is the same mechanism as C# lambdas capturing locals (the compiler generates a display class); JavaScript just uses it far more, because before classes and modules it was the main way to hide state.

**Practical example: private state and configuration**

```js
function createEmiCalculator(annualRatePercent) {
  const monthlyRate = annualRatePercent / 12 / 100;   // captured, private
  let calls = 0;                                       // captured, mutable

  return {
    emi(principal, months) {
      calls++;
      const f = (1 + monthlyRate) ** months;
      return Math.round((principal * monthlyRate * f) / (f - 1));
    },
    get callCount() { return calls; },
  };
}

const homeLoan = createEmiCalculator(11.5);
console.log(homeLoan.emi(1_000_000, 120)); // 14060
console.log(homeLoan.callCount);           // 1
console.log(homeLoan.monthlyRate);         // undefined (not reachable from outside)
```

Other everyday closures: event handlers that remember a loan id, `debounce` keeping its timer (Q433), React hooks reading props and state, and module-level variables in ES modules (Q427).

**Common pitfalls**
- **Loop variable capture with `var`**: all callbacks share one binding and print the final value. Use `let`, which creates a new binding per iteration (Q417).
- **Stale closures**: a callback created earlier keeps reading old values. In React, an interval set up once reads the initial state forever (Part 12 covers hook dependencies).
- **Memory retention**: a long-lived closure (an event listener, a timer, a cache) keeps everything it references alive, such as a large loan list or a detached DOM node. Remove listeners and clear timers (Part 7, Q254).

```js
for (var i = 1; i <= 3; i++) {
  document.querySelector(`#pay-${i}`).addEventListener('click', () => pay(i));
}
// every button calls pay(4); change var to let
```

**Interview tip:** Define it, show a factory or counter, then name one pitfall with its fix. Mentioning that private class fields (`#balance`, ES2022+) now cover many "private state" uses shows current knowledge.


### 421. this, call, apply, bind, and arrow functions
In a regular function, `this` is decided at call time by how the function is called (method call, plain call, `new`, or `call`/`apply`/`bind`); arrow functions have no own `this` and use the `this` of the scope where they were written.

C# developers expect `this` to be fixed to the instance, but in JavaScript a regular function's **`this` binding** depends on the **call site**. The rules, in order of precedence:

| Call form | `this` is |
|---|---|
| `new Loan()` | The newly created object |
| `fn.call(obj, a, b)` / `fn.apply(obj, [a, b])` / `fn.bind(obj)` | `obj` (explicit binding) |
| `loan.getBalance()` | `loan` (the object before the dot) |
| `getBalance()` plain call | `undefined` in strict mode and modules; `globalThis` in sloppy scripts |
| Arrow function | Inherited lexically; `call`/`bind` cannot change it |

```js
class LoanAccount {
  constructor(balance) { this.balance = balance; }
  describe() { return `Balance: ${this.balance}`; }
}

const acc = new LoanAccount(5000);
console.log(acc.describe());          // Balance: 5000

const fn = acc.describe;              // method detached from its object
console.log(fn());                    // TypeError: Cannot read properties of undefined (class bodies are strict)

const bound = acc.describe.bind(acc);
console.log(bound());                 // Balance: 5000

function addFee(fee, currency) { return `${this.balance + fee} ${currency}`; }
console.log(addFee.call(acc, 250, 'NPR'));    // 5250 NPR  (arguments listed)
console.log(addFee.apply(acc, [250, 'NPR'])); // 5250 NPR  (arguments as array)
```

`call` and `apply` invoke immediately and differ only in how arguments are passed; `bind` returns a new function with `this` (and optionally leading arguments) permanently fixed. With spread syntax (Q424), `apply` is rarely needed: `fn.call(obj, ...args)`.

**Arrow functions** solve the "lost `this` in a callback" problem because they close over the surrounding `this`:

```js
class ScheduleView {
  loanId = 42;
  start() {
    setTimeout(() => console.log(this.loanId), 100);          // 42
    setTimeout(function () { console.log(this?.loanId); }, 100); // undefined
  }
}
```

**Pitfalls**
- Passing `obj.method` as a callback (`button.addEventListener('click', view.refresh)`) loses `this`. Use an arrow wrapper, `bind` once in the constructor, or a class field arrow (`refresh = () => {...}`).
- Using an arrow function as an object method or prototype method when you need `this` to be the object; it will be the outer scope instead.
- In DOM listeners declared with `function`, `this` is the element (`event.currentTarget`); converting them to arrows silently changes that.

**Interview tip:** Summarise as "regular functions: `this` is who called me; arrows: `this` is where I was written." Then show the detached-method bug and its fix.


### 422. Prototypes and classes
Every JavaScript object has a hidden link, `[[Prototype]]`, to another object; property lookups that miss on the object walk up this prototype chain. ES6 `class` syntax is a cleaner way to set up the same prototype chain, not a separate class-based inheritance model.

**Prototypal inheritance** means objects inherit directly from other objects. When you read `loan.toString()`, the engine checks `loan`, then `Object.getPrototypeOf(loan)`, and so on until `Object.prototype` and finally `null`. Methods defined in a class body live once on `Class.prototype` and are shared by all instances, while fields assigned in the constructor live on each instance. Writing a property always creates it on the object itself, which **shadows** the inherited one.

```js
class Loan {
  #balance;                                  // private field, ES2022+
  constructor(id, balance) { this.id = id; this.#balance = balance; }
  get balance() { return this.#balance; }
  repay(amount) { this.#balance -= amount; }
  static fromDto(dto) { return new Loan(dto.id, dto.balance); }
}

class GoldLoan extends Loan {
  constructor(id, balance, grams) { super(id, balance); this.grams = grams; }
  describe() { return `Gold loan ${this.id}: ${this.grams} g`; }
}

const g = new GoldLoan(7, 200000, 50);
console.log(Object.getPrototypeOf(g) === GoldLoan.prototype);              // true
console.log(Object.getPrototypeOf(GoldLoan.prototype) === Loan.prototype); // true
console.log(g.hasOwnProperty('repay'));     // false (found on Loan.prototype)
console.log(typeof Loan);                   // 'function'
```

The class above is roughly equivalent to the pre-ES6 pattern: a constructor function plus methods attached to `Loan.prototype`, and `Object.create(Loan.prototype)` to link `GoldLoan.prototype`. Classes add real differences, though: they must be called with `new`, their bodies are always strict mode, they are in the TDZ until declared (Q417), and they support `#private` fields, `static` blocks and `super`.

| Concept | C# | JavaScript |
|---|---|---|
| Inheritance | Class-based, fixed at compile time | Object-to-object links, changeable at runtime |
| Private members | `private` enforced by compiler | `#field` enforced by runtime (ES2022+); TS `private` is compile-time only |
| Interfaces | Nominal, runtime-visible | None at runtime; TypeScript interfaces are erased (Q445) |
| Overloading | Supported | Not supported; one method per name |

**Pitfalls**
- Mutating built-in prototypes (`Array.prototype.sum = ...`) can collide with future standards and other libraries.
- Using `Object.setPrototypeOf` on hot objects deoptimises them in engines; set the prototype at creation with `Object.create` or `class`.
- `instanceof` fails across iframes or duplicated package copies because the prototype objects differ.

**Senior answer:** Prefer shallow hierarchies and composition. In front-end code, plain objects plus functions (and TypeScript types) are often clearer than deep class trees; reach for classes when you need encapsulated mutable state.


### 423. null vs undefined, optional chaining, nullish coalescing
`undefined` means a value was never assigned (missing property, absent argument, function with no return), while `null` is an explicit "no value" set by code. Optional chaining `?.` short-circuits when a value is `null`/`undefined`, and `??` supplies a default only for those two values.

JavaScript has two "empty" values where C# has one. The engine produces **`undefined`** on its own; developers and APIs produce **`null`** deliberately. JSON has `null` but no `undefined`, so `JSON.stringify` drops properties whose value is `undefined`, and an ASP.NET Core API returning a nullable `DateTime?` sends `null`. A pragmatic convention is to treat both as "absent" and check them together with `value == null` or `value ?? fallback`.

```js
let rate;                          // undefined
const loan = { id: 42, guarantor: null };
console.log(loan.collateral);      // undefined (missing property)
console.log(typeof null);          // 'object'  (historical bug)
console.log(null == undefined);    // true
console.log(null === undefined);   // false
console.log(JSON.stringify({ a: undefined, b: null })); // {"b":null}
```

**Optional chaining** (ES2020) stops evaluation and returns `undefined` when the left side is `null` or `undefined`, similar to C#'s `?.`:

```js
const city = loan.borrower?.address?.city;        // undefined, no TypeError
const first = loan.schedule?.[0]?.dueDate;        // safe index access
loan.onApproved?.();                              // call only if defined
```

**Nullish coalescing** `??` (ES2020) is like C#'s `??`. It differs from `||` because `||` falls back on any falsy value (Q419):

```js
const input = { fee: 0, note: '' };
console.log(input.fee || 500);    // 500  (wrong: 0 is a valid fee)
console.log(input.fee ?? 500);    // 0
console.log(input.note ?? 'n/a'); // ''
input.penaltyRate ??= 2;          // logical assignment, ES2021: assign only if null/undefined
```

**Pitfalls**
- Sprinkling `?.` everywhere hides bugs: if `loan` must exist, let it fail loudly rather than render an empty screen.
- Default parameters apply only for `undefined`: `fn(null)` does not trigger `function fn(term = 12)`.
- `??` cannot be mixed with `||` or `&&` without parentheses (SyntaxError).

**Interview tip:** In TypeScript with `strictNullChecks` (Q447), `string | null | undefined` makes both cases visible, much like C# nullable reference types, but enforced only at compile time.


### 424. Destructuring, spread, and rest
Destructuring unpacks array items or object properties into variables; spread (`...`) expands an iterable or object into individual elements or properties; rest uses the same `...` syntax to gather the remaining items into a new array or object.

The same three dots mean opposite things depending on position: on the **right side** or in a call they spread values out, and in a **pattern or parameter list** they collect values in. Both are ES2015 for arrays and ES2018 for object properties.

**Destructuring**

```js
const loan = { id: 42, principal: 500000, borrower: { name: 'Sita', phone: null } };

const { id, principal: amount, tenureMonths = 12 } = loan;   // rename and default
const { borrower: { name } } = loan;                          // nested
console.log(id, amount, tenureMonths, name);                  // 42 500000 12 'Sita'

const [first, , third = 0] = [1500, 1600];                    // skip and default
console.log(first, third);                                    // 1500 0

let a = 1, b = 2;
[a, b] = [b, a];                                               // swap

function formatLoan({ id, principal, currency = 'NPR' }) {    // parameter destructuring
  return `${id}: ${currency} ${principal}`;
}
```

**Spread**

```js
const updated = { ...loan, principal: 450000 };       // copy, then override
const merged = [...scheduleA, ...scheduleB];
const maxEmi = Math.max(...emis);                     // array to arguments
const uniqueIds = [...new Set(ids)];
```

**Rest**

```js
const { borrower, ...summary } = loan;                // summary = { id, principal }
const [next, ...remaining] = installments;

function logEvent(type, ...details) {                 // like C# params object[]
  console.log(type, details.length);
}
```

Object spread creates a **shallow copy**: `updated.borrower === loan.borrower` is `true`, so mutating the nested borrower affects both (Q426). Later properties win, so put defaults first and overrides last: `{ ...defaults, ...userSettings }`. This pattern is how immutable updates are written in React and Redux.

**Pitfalls**
- Destructuring `null` or `undefined` throws: `const { id } = undefined` is a TypeError. Default the source: `({ id } = loan ?? {})`.
- A parameter default only applies for `undefined`, not `null`.
- Spreading very large arrays into a function call (`Math.max(...hugeArray)`) can exceed the engine's argument limit; use `reduce` instead.
- Object spread copies only own enumerable properties, so getters are evaluated and class instances lose their prototype (the copy is a plain object).

**Interview tip:** Relate to C#: rest parameters resemble `params`, destructuring resembles tuple and positional record deconstruction, and `{ ...loan, principal: x }` resembles a record `with` expression, except it is shallow and untyped unless you use TypeScript.


### 425. Array methods and mutation
`map` transforms each item, `filter` keeps matching items, `reduce` folds the array into one value, `find` returns the first match, and `some`/`every` test whether any or all items match; none of these mutate the array. Mutating methods include `push`, `pop`, `splice`, `sort`, `reverse` and `fill`.

These methods are JavaScript's equivalent of LINQ, with one important difference: they are **eager**, so each call runs immediately and allocates a new array, whereas LINQ chains are deferred until enumerated. (ES2025 iterator helpers such as `Iterator.prototype.map` add lazy pipelines in current engines.)

| Method | Returns | LINQ equivalent | Mutates? |
|---|---|---|---|
| `map(fn)` | New array, same length | `Select` | No |
| `filter(fn)` | New array of matches | `Where` | No |
| `reduce(fn, seed)` | Single accumulated value | `Aggregate` / `Sum` | No |
| `find(fn)` / `findIndex(fn)` | First match or `undefined` / `-1` | `FirstOrDefault` | No |
| `some(fn)` / `every(fn)` | Boolean, short-circuits | `Any` / `All` | No |
| `flatMap(fn)` | Mapped and flattened one level | `SelectMany` | No |

```js
const installments = [
  { no: 1, amount: 15000, paid: true },
  { no: 2, amount: 15000, paid: false },
  { no: 3, amount: 15000, paid: false },
];

const outstanding = installments
  .filter(i => !i.paid)
  .reduce((sum, i) => sum + i.amount, 0);            // 30000
const nextDue = installments.find(i => !i.paid);     // { no: 2, ... }
const anyPaid = installments.some(i => i.paid);      // true
const allPaid = installments.every(i => i.paid);     // false
const labels = installments.map(i => `#${i.no}`);    // ['#1', '#2', '#3']
```

**Mutating methods** change the array in place: `push`, `pop`, `shift`, `unshift`, `splice`, **`sort`**, **`reverse`**, `fill` and `copyWithin`. The trap is that `sort` and `reverse` look like queries but reorder the original, which can corrupt React state or a shared cached list. **ES2023** added non-mutating versions: `toSorted`, `toReversed`, `toSpliced` and `with(index, value)`.

```js
const amounts = [500, 1000, 50];
console.log(amounts.sort());                    // [1000, 50, 500] (string comparison!) and amounts changed
const sorted = amounts.toSorted((a, b) => a - b); // [50, 500, 1000], original untouched
console.log(amounts.at(-1));                    // last item (ES2022)
```

**Pitfalls**
- `sort()` without a comparator compares as strings; always pass `(a, b) => a - b` for numbers.
- `reduce` without an initial value throws on an empty array; always pass a seed.
- `forEach` cannot be stopped early and ignores returned promises; use `for...of` for `await` inside loops or early `break`.
- Long chains over very large arrays allocate intermediates; a single `for` loop or `reduce` is faster when profiling shows it matters.
- `map(parseInt)` passes the index as radix: `['1','2','3'].map(parseInt)` gives `[1, NaN, NaN]`.

**Interview tip:** Name the mutating methods explicitly and mention `toSorted`/`with`; it shows you know why immutability matters for UI frameworks.


### 426. Shallow vs deep copy
A shallow copy duplicates only the top-level properties, so nested objects are still shared with the original; a deep copy recursively duplicates everything. Use spread for shallow copies and `structuredClone` for deep copies of plain data.

Because objects are held by reference (Q418), "copying" a loan with nested borrower and schedule data can leave hidden links. A **shallow copy** (`{ ...obj }`, `Object.assign({}, obj)`, `[...arr]`, `arr.slice()`, `Array.from`) creates a new outer container but copies nested references as-is. A **deep copy** gives a fully independent graph. `structuredClone` (available in all modern browsers and Node 17+) is the built-in deep-copy function.

```js
const loan = {
  id: 42,
  disbursedOn: new Date('2026-01-15'),
  schedule: [{ no: 1, amount: 15000 }],
};

const shallow = { ...loan };
shallow.schedule[0].amount = 0;
console.log(loan.schedule[0].amount);        // 0  (nested array shared)

const deep = structuredClone(loan);
deep.schedule[0].amount = 99;
console.log(loan.schedule[0].amount);        // 0  (unchanged)
console.log(deep.disbursedOn instanceof Date); // true
```

| Technique | Depth | Keeps `Date`, `Map`, `Set`, cycles | Functions, class prototypes |
|---|---|---|---|
| Spread / `Object.assign` | Shallow | References shared | Copies function references; prototype lost |
| `JSON.parse(JSON.stringify(x))` | Deep | No: `Date` becomes string, `Map` becomes `{}`, cycles throw | Dropped |
| `structuredClone(x)` | Deep | Yes | Functions throw `DataCloneError`; instances become plain objects |
| Lodash `cloneDeep` | Deep | Yes | Keeps prototypes; extra dependency |

The common misconception is that **`JSON.parse(JSON.stringify())`** is a safe deep copy. It silently turns dates into strings, drops `undefined` and functions, converts `NaN` to `null`, loses `Map`/`Set`, and throws on circular references and `BigInt`.

**Copying safely in practice**
- For state updates, you rarely need a full deep copy. Copy only the path you change: `{ ...loan, schedule: loan.schedule.map(i => i.no === 1 ? { ...i, paid: true } : i) }`. Unchanged branches stay shared, which is cheap and lets React skip re-rendering them.
- For deeply nested updates, a library such as **Immer** lets you write mutations on a draft and produces an immutable copy.
- `Object.freeze` is shallow too; it prevents accidental mutation only at the top level.

**Pitfalls**
- Using `structuredClone` on class instances and expecting methods to work afterwards.
- Deep-copying large API responses on every render; it costs CPU and breaks reference-equality optimisations.

**Interview tip:** Compare with C#'s `MemberwiseClone` (shallow) and record `with` expressions (also shallow). The answer interviewers want: know which one you need, and name `structuredClone` and its limits.


### 427. ES modules vs CommonJS
ES modules (ESM) are the standard JavaScript module system, using `import`/`export` with static, analysable dependencies and asynchronous loading; CommonJS is Node's original system, using `require()` and `module.exports`, loaded synchronously at runtime. New code should use ESM.

**CommonJS (CJS)** was created for Node before JavaScript had modules. `require` is an ordinary function call that runs the file synchronously and returns whatever `module.exports` holds, so it can appear inside `if` blocks or take computed paths. **ES modules** (ES2015, native in browsers and Node 12+) are declared with **static `import`/`export`** statements at the top level. Because the dependency graph is known before any code runs, bundlers can perform **tree shaking** (remove unused exports), and browsers can load modules in parallel.

```js
// CommonJS: loan-math.cjs
const round = (n) => Math.round(n * 100) / 100;
module.exports = { round };
// consumer
const { round } = require('./loan-math.cjs');

// ES module: loan-math.js
export const round = (n) => Math.round(n * 100) / 100;
export default function emi(p, r, n) { /* ... */ }
// consumer
import emi, { round } from './loan-math.js';
const { exportToPdf } = await import('./pdf-export.js');   // dynamic import, lazy-loaded chunk
```

| Aspect | CommonJS | ES modules |
|---|---|---|
| Syntax | `require`, `module.exports` | `import`, `export` |
| Loading | Synchronous, at runtime | Asynchronous; graph resolved before execution |
| Exports | A copied value object | **Live bindings** (importers see updated values) |
| Top-level `await` | Not allowed | Allowed (ES2022) |
| `this` at top level | `module.exports` | `undefined`; always strict mode |
| `__dirname`, `__filename` | Available | Use `import.meta.dirname` / `import.meta.filename` (Node 20.11+) |
| Tree shaking | Limited | Yes |

**How Node decides:** `.mjs` is ESM, `.cjs` is CommonJS, and `.js` follows the nearest `package.json` `"type"` field (`"module"` or the default `"commonjs"`). ESM can `import` CommonJS packages. CommonJS loading ESM historically required `await import()`; **Node 22.12+** (and 20.19+) allows `require()` of synchronous ES modules (those without top-level `await`) by default.

In the browser, ESM is loaded with `<script type="module">`, which is deferred by default and runs in strict mode. That differs from the old pattern of global `<script>` tags where every file shared `window`, the root of many "function is undefined" bugs (Part 7, Q251).

**Pitfalls**
- Relative ESM imports in Node need the file extension (`./loan-math.js`); bundlers and TypeScript's `moduleResolution: "bundler"` are more lenient (Q447).
- Publishing a library in both formats ("dual package") can load two copies and break `instanceof` or singletons.
- Circular imports behave differently: ESM live bindings may be in the TDZ, while CJS returns a partially filled `exports` object.

**Interview tip:** Mention that TypeScript compiles `import` syntax to either format depending on `module` settings, and that dynamic `import()` is what powers route-level code splitting (Part 12, Q352).


## 35. Asynchronous JavaScript and the browser

### 428. The event loop
JavaScript runs your code on one thread with one call stack. When the stack is empty, the event loop takes one task (timer, click, network callback) from the task queue, runs it, then drains every queued microtask (promise callbacks) before the next task or a repaint.

**The parts**
- **Call stack**: the functions currently executing. Synchronous code runs to completion; nothing interrupts it.
- **Web APIs / host**: `setTimeout`, `fetch`, DOM events and I/O are handled by the browser or Node outside the stack. When they finish, they queue a callback.
- **Task queue** (macrotasks): `setTimeout`/`setInterval` callbacks, UI events, `MessageChannel`, I/O callbacks. The loop runs **one task per turn**.
- **Microtask queue**: `.then`/`.catch`/`.finally` callbacks, continuations after `await`, `queueMicrotask`, `MutationObserver`. It is drained **completely** after each task, including microtasks queued by microtasks.
- **Rendering**: the browser may update style, layout and paint between tasks, after the microtask queue is empty (and `requestAnimationFrame` callbacks run just before paint).

```js
console.log('1 start');
setTimeout(() => console.log('5 timeout'), 0);
Promise.resolve()
  .then(() => console.log('3 microtask 1'))
  .then(() => console.log('4 microtask 2'));
queueMicrotask(() => console.log('3b queueMicrotask'));
console.log('2 end');

// 1 start
// 2 end
// 3 microtask 1
// 3b queueMicrotask
// 4 microtask 2
// 5 timeout
```

The ordering follows directly from the rules: synchronous code first, then the whole **microtask queue**, then the next **task**. A `setTimeout(fn, 0)` is a request to run "no sooner than" 0 ms after the current task and all microtasks finish, and browsers clamp nested timers to at least 4 ms.

**Why it matters in practice**
- A long synchronous loop (building a 360-row amortization schedule for thousands of loans, parsing a large JSON payload) blocks clicks, typing and painting. This is the usual cause of "the AJAX call finished but the page is still frozen" (Part 7, Q246). Split the work into chunks with `setTimeout` or `scheduler.yield()` (Chromium and Firefox; feature-detect and fall back to `setTimeout`), or move it to a Web Worker (Q436).
- A microtask that keeps queuing microtasks starves rendering entirely, because the loop never gets back to the task queue.
- Showing a spinner and then doing heavy synchronous work in the same task never shows the spinner: the browser cannot paint until the task ends.

**Node.js differences**
- Node's loop has phases (timers, poll for I/O, check for `setImmediate`, close callbacks). `process.nextTick` callbacks run before promise microtasks.
- `setTimeout(fn, 0)` vs `setImmediate(fn)` order is not guaranteed from the main module, but inside an I/O callback `setImmediate` runs first.

**Pitfalls**
- Believing `async` code runs on another thread. It does not: only the waiting happens elsewhere; every callback runs on the same thread (Q437).
- Using `setTimeout(fn, 0)` to "wait for" a promise. The promise continuation already runs earlier as a microtask.

**Interview tip:** Draw the stack, the two queues and the render step, then walk through the snippet above. Saying "one task, then all microtasks, then maybe render" answers most follow-ups.


### 429. Promises
A Promise is an object representing the eventual result of an asynchronous operation. It starts `pending` and settles exactly once, to `fulfilled` with a value or `rejected` with a reason; `then` always returns a new promise, which is what makes chaining work.

**States**
- **pending**: not settled yet.
- **fulfilled**: has a value; `then` handlers run.
- **rejected**: has a reason (usually an `Error`); `catch` handlers run.
- **settled** means fulfilled or rejected. Once settled, the state never changes; calling `resolve` or `reject` again is ignored.
- A promise is **resolved** when its fate is locked in, which includes following another promise. "Resolved" is not the same as "fulfilled": resolving with a promise that later rejects ends in rejection.

The executor passed to `new Promise((resolve, reject) => ...)` runs **synchronously**, immediately. Handlers attached with `then` always run **asynchronously** as microtasks (Q428), even if the promise is already settled, so code after `.then(...)` runs first.

**How chaining works**
Each `then(onFulfilled, onRejected)` returns a **new** promise whose outcome depends on the handler:
- return a plain value: the next promise fulfils with it;
- return a promise (or any thenable): the next promise adopts its outcome, so the chain waits for it;
- throw: the next promise rejects, and control skips to the nearest `catch`.

```js
function loadSchedule(loanId) {
  return fetch(`/api/loans/${loanId}`)
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`); // fetch does not reject on 404/500
      return res.json();                                  // returns a promise, chain waits
    })
    .then((loan) => fetch(`/api/loans/${loan.id}/schedule`))
    .then((res) => res.json())
    .catch((err) => {
      console.error('Could not load schedule', err);
      return [];                                          // recovers: chain fulfils with []
    })
    .finally(() => hideSpinner());                        // runs either way, passes result through
}
```

**Pitfalls**
- **Forgetting to return** inside `then`. `.then(loan => { fetch(...) })` returns `undefined`, so the next step runs before the fetch completes and its errors are lost.
- **Nesting** `then` inside `then` (the "promise pyramid"). Return the inner promise and keep the chain flat, or use `async`/`await` (Q430).
- **Swallowing errors**: a `catch` that only logs converts a rejection into fulfilment with `undefined`. Rethrow if callers must know.
- **Unhandled rejections**: a rejected promise with no handler triggers `unhandledrejection` in browsers and, by default since Node 15, terminates the Node process.
- **The explicit-construction anti-pattern**: wrapping an existing promise in `new Promise`. Only use the constructor to adapt callback APIs, such as `new Promise(r => setTimeout(r, ms))`.

**C# comparison:** A promise is close to `Task<T>`, and `then` is like `ContinueWith`, but there is no `.Result` or `.Wait()`; you can only attach continuations (Q437).

**Interview tip:** Explain the three handler outcomes (value, promise, throw). Every chaining question, including "what does this print", follows from them.


### 430. async/await and error handling
An `async` function always returns a Promise; inside it, `await` pauses only that function until the awaited promise settles, and the rest resumes later as a microtask. Errors become rejections, so you handle them with ordinary `try`/`catch`/`finally` around the `await`.

`async`/`await` is syntax over promises (ES2017). A `return x` fulfils the returned promise with `x`; a `throw` rejects it. An `await` on a rejected promise throws at that line. Crucially, `await` does **not block the thread**: the function suspends, the call stack unwinds, and the event loop keeps handling clicks and rendering until the promise settles.

```js
async function saveRepayment(loanId, payment) {
  setBusy(true);
  try {
    const res = await fetch(`/api/loans/${loanId}/repayments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payment),
    });
    if (!res.ok) {
      const problem = await res.json().catch(() => null); // ProblemDetails from ASP.NET Core
      throw new ApiError(res.status, problem?.title ?? 'Request failed');
    }
    return await res.json(); // "return await" so a json() failure is caught below
  } catch (err) {
    if (err.name === 'AbortError') return null; // user cancelled, not an error
    reportError(err);
    throw err;                                  // let the caller decide what to show
  } finally {
    setBusy(false);
  }
}
```

**Error-handling rules**
- `try`/`catch` only catches rejections of promises you **await** inside the `try`. `return promise` without `await` leaves the `try` before the promise settles, so `return await` is correct inside `try` blocks.
- A call without `await` (a **floating promise**) runs, but its rejection escapes every `catch`. Enable `@typescript-eslint/no-floating-promises`.
- `fetch` rejects only on network failure or abort, never on HTTP 4xx/5xx. Check `res.ok`.
- Register global handlers as a safety net: `window.addEventListener('unhandledrejection', ...)` in browsers, `process.on('unhandledRejection', ...)` in Node.

**Sequential vs concurrent**
```js
// Sequential: ~ time(a) + time(b)
const loan = await getLoan(id);
const customer = await getCustomer(customerId);

// Concurrent: ~ max(time(a), time(b)), both requests start immediately
const [loan2, schedule] = await Promise.all([getLoan(id), getSchedule(id)]);
```
`await` inside `for...of` runs one request at a time, which is right when order matters or the server must not be flooded. `array.forEach(async x => ...)` is almost always a bug: `forEach` ignores the returned promises, so nothing waits and errors go unhandled. Use `for...of` or `Promise.all(array.map(...))` (Q431).

**Other facts**
- Top-level `await` works in ES modules (ES2022), not in classic scripts or CommonJS.
- `await` on a non-promise value still yields once to the microtask queue.
- `for await...of` consumes async iterables such as streamed response bodies, similar to C#'s `await foreach` over `IAsyncEnumerable<T>`.

**Pitfalls:** Assuming an `async` function runs on another thread (it runs synchronously until the first `await`), and wrapping every line in its own `try`/`catch` instead of catching at the boundary that can do something useful.

**Interview tip:** Mention the `forEach(async ...)` bug and `return await` inside `try`; they show you have debugged real async code, not just read about it.


### 431. Promise.all, allSettled, race, and any
All four take an iterable of promises and return one promise. `Promise.all` waits for every promise and fails fast on the first rejection; `allSettled` waits for all and never rejects; `race` settles with whichever settles first; `any` fulfils with the first success and rejects only if all fail.

| Combinator | Fulfils when | Rejects when | Result | Since |
|---|---|---|---|---|
| `Promise.all` | all fulfil | **first** rejection | array of values, input order | ES2015 |
| `Promise.allSettled` | all settle | never | array of `{status, value}` / `{status, reason}` | ES2020 |
| `Promise.race` | first to settle fulfils | first to settle rejects | that single outcome | ES2015 |
| `Promise.any` | first fulfilment | **all** reject | first value, or `AggregateError` | ES2021 |

Use `Promise.all` when the result is useless unless every part succeeds; use `Promise.allSettled` when partial success is acceptable and you want to report each failure. The important detail is that a rejection in `Promise.all` does **not cancel** the other operations: they keep running and their results are discarded, so pair it with an `AbortController` if the remaining work is expensive.

```js
// Loan detail page: all three are required
const [loan, schedule, collateral] = await Promise.all([
  api(`/api/loans/${id}`),
  api(`/api/loans/${id}/schedule`),
  api(`/api/loans/${id}/collateral`),
]);

// Month-end batch: send statements, report failures individually
const results = await Promise.allSettled(loanIds.map((id) => sendStatement(id)));
const failed = results
  .map((r, i) => ({ r, id: loanIds[i] }))
  .filter(({ r }) => r.status === 'rejected');
console.log(`${failed.length} of ${loanIds.length} statements failed`);

// race: classic timeout (prefer AbortSignal.timeout, Q432)
const rate = await Promise.race([
  fetchExchangeRate('USD', 'NPR'),
  new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), 3000)),
]);

// any: first healthy mirror wins; failures are ignored unless all fail
try {
  const rates = await Promise.any([fetchFrom(primary), fetchFrom(secondary)]);
} catch (e) {
  console.error(e.errors); // AggregateError.errors holds every reason
}
```

**Edge cases**
- An empty array: `all` and `allSettled` fulfil with `[]`; `any` rejects with `AggregateError`; `race` stays pending forever.
- Non-promise values are treated as already-fulfilled promises.
- `race` with a timer does not stop the slow request, and the timer keeps running. Clear the timer and abort the request.

**Production considerations**
- `Promise.all(hugeArray.map(callApi))` fires every request at once. For 5,000 loans, limit concurrency with a small pool (for example `p-limit`) or batch on the server.
- After `all` rejects, later rejections from the other promises are already handled by `all`, so they do not produce unhandled-rejection warnings.

**C# comparison:** `all` is like `Task.WhenAll`, but `WhenAll` waits for all tasks before faulting; `race` resembles `Task.WhenAny`, which returns the completed task rather than its result; `any` has no direct BCL equivalent (Part 1, Q25).

**Interview tip:** Say which one you would pick for a dashboard with independent widgets (`allSettled`, so one failing widget does not blank the page) versus a form that needs all lookups (`all`).


### 432. Cancelling fetch, timeouts, and retries
Cancel a `fetch` by passing an `AbortController`'s `signal` and calling `abort()`; add a timeout with `AbortSignal.timeout(ms)`. Retry only transient failures (network errors, 408, 429, 5xx) on idempotent requests, using exponential backoff with jitter and a retry cap.

**Cancellation**
- `fetch(url, { signal })` rejects with a `DOMException` named **`AbortError`** when `controller.abort()` is called. The browser closes the connection, and ASP.NET Core sees `HttpContext.RequestAborted` fire, so a well-written endpoint stops its EF query too.
- `AbortSignal.timeout(ms)` creates a signal that aborts with a **`TimeoutError`** (widely supported since 2022; Node 17.3+).
- `AbortSignal.any([a, b])` combines a user-cancel signal with a timeout (newer: Chrome 116, Firefox 124, Safari 17.4, Node 20.3+).
- `fetch` has **no built-in timeout**: without one, a hung server can leave a spinner forever.

The key distinction is that `fetch` only rejects for **network failures** and aborts; an HTTP 500 is a successful fetch with `res.ok === false`. Your retry logic therefore has to inspect the **status code** itself, and it must not retry an `AbortError` caused by the user navigating away.

```ts
const sleep = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const t = setTimeout(resolve, ms);
    signal?.addEventListener('abort', () => { clearTimeout(t); reject(signal.reason); }, { once: true });
  });

const RETRYABLE = new Set([408, 429, 500, 502, 503, 504]);

export async function getJson<T>(url: string, userSignal?: AbortSignal, maxAttempts = 3): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    const signal = userSignal
      ? AbortSignal.any([userSignal, AbortSignal.timeout(8000)])
      : AbortSignal.timeout(8000);
    try {
      const res = await fetch(url, { signal });
      if (res.ok) return (await res.json()) as T;
      if (!RETRYABLE.has(res.status) || attempt >= maxAttempts) {
        throw new Error(`HTTP ${res.status} for ${url}`);
      }
      const retryAfter = Number(res.headers.get('Retry-After')) * 1000; // seconds form only
      await sleep(retryAfter || backoff(attempt), userSignal);
    } catch (err) {
      if (userSignal?.aborted) throw err;                     // user cancelled: stop now
      const transient = err instanceof TypeError ||           // network failure
        (err as Error).name === 'TimeoutError';
      if (!transient || attempt >= maxAttempts) throw err;
      await sleep(backoff(attempt), userSignal);
    }
  }
}

// 500 ms, 1 s, 2 s ... capped at 10 s, with "full jitter" to avoid synchronized retries
const backoff = (attempt: number) => Math.random() * Math.min(10_000, 500 * 2 ** (attempt - 1));

```

**Retry rules**
- Retry **idempotent** operations (GET, PUT, DELETE). Retrying a POST that creates a repayment can post it twice; send an `Idempotency-Key` header the server deduplicates on (Part 5, Q167).
- Honour `Retry-After` on 429 and 503.
- Cap attempts; never retry 400, 401, 403, 404 or 422, which will fail again.

**Pitfalls**
- Showing an error toast for an `AbortError` when the user simply changed page.
- Retrying in both the browser and an API gateway, multiplying attempts.

**Production considerations:** In React, abort in the effect cleanup (Part 12, Q348) or let TanStack Query handle retries; see Part 5, Q174 and Q175 for the server side.

**Interview tip:** Mention that `fetch` does not reject on HTTP errors and that only idempotent requests are retried. Those two points separate a senior answer from a copied snippet.


### 433. Debouncing and throttling
Both limit how often a function runs for rapid events. Debouncing waits until events stop for a set delay and runs once, which suits search-as-you-type; throttling runs at most once per interval while events continue, which suits scroll, resize and mouse-move handlers.

| | Debounce | Throttle |
|---|---|---|
| Fires | after a quiet period | at a steady maximum rate |
| During a continuous burst | never (until it ends) | regularly, e.g. every 200 ms |
| Typical use | search box, autosave, validation on input | scroll position, infinite scroll, resize, drag, analytics |
| Risk | feels laggy if the delay is too long | last event may be missed without a trailing call |

A **debounce** resets its timer on every call, so only the last call in a burst survives. A **throttle** remembers when it last ran and ignores calls until the interval has passed; a good implementation also makes a **trailing call** so the final state (the final scroll position) is not lost.

```js
function debounce(fn, delay = 300) {
  let timer;
  const debounced = (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
  debounced.cancel = () => clearTimeout(timer);
  return debounced;
}

function throttle(fn, interval = 200) {
  let last = 0, timer;
  return (...args) => {
    const remaining = interval - (Date.now() - last);
    clearTimeout(timer);
    if (remaining <= 0) {
      last = Date.now();
      fn(...args);
    } else {
      timer = setTimeout(() => { last = Date.now(); fn(...args); }, remaining); // trailing call
    }
  };
}

// Borrower search: one request after the user pauses typing
const search = debounce((term) => loadBorrowers(term), 300);
input.addEventListener('input', (e) => search(e.target.value.trim()));

// Loan list: check for "load more" at most 5 times a second while scrolling
window.addEventListener('scroll', throttle(checkInfiniteScroll, 200), { passive: true });
```

**Choosing**
- **Debounce** when only the final value matters: search, filter, autosave of a loan application draft, resize that triggers an expensive re-layout once.
- **Throttle** when intermediate updates matter: progress indicators, sticky headers, tracking scroll depth, rate-limiting a button that sends telemetry.
- For visual updates tied to scrolling, `requestAnimationFrame` is a natural throttle (once per frame); `IntersectionObserver` often removes the need for scroll handlers altogether.
- Leading-edge debounce (fire immediately, ignore the rest) prevents double-submit of a payment, but disabling the button until the request completes is clearer (Part 7, Q248).

**Pitfalls**
- Debouncing does not fix race conditions: a slow earlier request can still return after a newer one. Abort the previous request too (Q432, Part 12, Q348).
- Creating a new debounced function on every React render, which resets the timer each time. Create it once with `useMemo`/`useRef`, cancel it on unmount, or use `useDeferredValue` (Part 12, Q353).
- Losing `this` when wrapping methods; the arrow-function versions above pass arguments but not `this`.

**Interview tip:** Give the search-box and scroll examples, then mention lodash's `debounce`/`throttle` (with `leading`, `trailing` and `maxWait` options) as the production choice rather than hand-rolled code.


### 434. Event bubbling, capturing, and delegation
A DOM event travels in three phases: capturing from `window` down to the target, the target itself, then bubbling back up to `window`. Delegation uses bubbling: one listener on a stable ancestor handles events from many current and future children by inspecting `event.target`.

**Phases**
1. **Capture**: `window` → `document` → `html` → ... → parent of the target. Listeners registered with `{ capture: true }` run here.
2. **Target**: listeners on the element itself.
3. **Bubble**: back up the tree. Listeners registered normally (the default) run here.

```js
table.addEventListener('click', () => console.log('table capture'), { capture: true });
table.addEventListener('click', () => console.log('table bubble'));
button.addEventListener('click', () => console.log('button'));

// Clicking the button prints:
// table capture
// button
// table bubble
```

Inside a handler, **`event.target`** is the element that was actually clicked (perhaps an icon inside the button) and **`event.currentTarget`** is the element the listener is attached to. Delegation code relies on `target.closest(selector)` to walk from the clicked node up to the meaningful element, and checks that the match is still inside the container.

```js
// One listener for every row, including rows added later by AJAX paging
document.querySelector('#repayments').addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-action]');
  if (!btn || !e.currentTarget.contains(btn)) return;

  const row = btn.closest('tr');
  const loanId = row.dataset.loanId;
  if (btn.dataset.action === 'waive-fee') waiveFee(loanId);
  if (btn.dataset.action === 'view') openLoan(loanId);
});
```

**Why delegate**
- Rows inserted later (pagination, filtering) work without re-binding, which is exactly jQuery's `$(table).on('click', 'button', ...)` (Part 7, Q249).
- One listener instead of thousands uses less memory and avoids leaks from listeners left on removed nodes (Part 7, Q254).

**Controlling propagation**
- `stopPropagation()` stops the event moving to further elements; `stopImmediatePropagation()` also skips the remaining listeners on the same element.
- `preventDefault()` is unrelated: it cancels the default action (form submit, link navigation) but the event still propagates.
- Listener options: `once`, `passive: true` (promises not to call `preventDefault`, letting scroll stay smooth), and `signal` (remove listeners with an `AbortController`, handy for cleanup).

**Pitfalls**
- Some events do not bubble: `focus`, `blur`, `mouseenter`, `mouseleave`, `load`, `scroll` on elements. Delegate `focusin`/`focusout` instead, or listen in the capture phase.
- Calling `stopPropagation()` in a component breaks delegated listeners higher up, including analytics and "click outside to close" logic.
- Delegating on `document` for everything makes handlers hard to find and runs logic for every click on the page; choose the nearest stable container.
- React 17+ attaches its listeners to the root container instead of `document`, so `e.stopPropagation()` in a React handler also stops native listeners on `document`, a behaviour change from React 16.

**Interview tip:** Explain `target` versus `currentTarget` and `closest()`, then connect delegation to the jQuery `.on()` pattern you already know.


### 435. Browser storage and its security
Cookies are small, sent with every request and can be `HttpOnly`; `localStorage` and `sessionStorage` are synchronous per-origin string stores readable by any script; IndexedDB is a large asynchronous database. Anything JavaScript can read, an XSS attack can steal, so tokens and sensitive data need care.

| | Cookies | `localStorage` | `sessionStorage` | IndexedDB |
|---|---|---|---|---|
| Size | ~4 KB each | ~5 MB per origin | ~5 MB per origin | large (quota-based, often GBs) |
| Lifetime | session or `Expires`/`Max-Age` | until cleared | until the tab closes | until cleared or evicted |
| Scope | domain/path, shared across tabs | origin, all tabs | origin **and** tab | origin, all tabs |
| Sent to server | automatically, every request | no | no | no |
| JS access | yes, unless `HttpOnly` | yes, synchronous | yes, synchronous | yes, asynchronous |
| Data | strings | strings | strings | structured data, `Blob`s |

**Security implications**
- **Cookies**: the only store script cannot read when marked **`HttpOnly`**, so they are the safest place for a session or refresh token. Because the browser sends them automatically, they enable **CSRF**; mitigate with `SameSite=Lax`/`Strict` plus anti-forgery tokens (Part 8, Q278). Always set `Secure`, and prefer the `__Host-` prefix to lock the cookie to one host.
- **`localStorage`**: any script on the page, including a compromised npm package or an injected `<script>`, can read it and send it away. Storing a JWT here turns any XSS (Part 8, Q277) into account takeover. It also persists on shared branch-office PCs after the user walks away.
- **`sessionStorage`**: same XSS exposure, smaller window. Useful for per-tab UI state such as a half-completed loan application wizard.
- **IndexedDB**: same XSS exposure; good for offline caches, large reference data or drafts. Data is not encrypted at rest by the browser in any way you control.

The common senior recommendation for an SPA calling ASP.NET Core is the **BFF pattern**: the server keeps tokens and the browser holds only an `HttpOnly`, `Secure`, `SameSite` session cookie. If you must hold an access token in the browser, keep it **in memory** with a short lifetime and keep the refresh token in an `HttpOnly` cookie with rotation (Part 8, Q283; Part 12, Q362).

```js
// Fine: non-sensitive preferences
localStorage.setItem('loanGrid.pageSize', '50');

// Fine: per-tab draft, cleared when the tab closes
sessionStorage.setItem('applicationDraft', JSON.stringify({ step: 2, amount: 500000 }));

// Not fine: readable by any injected script
localStorage.setItem('accessToken', token);
```

```csharp
// ASP.NET Core: the session cookie the BFF issues
builder.Services.ConfigureApplicationCookie(o =>
{
    o.Cookie.HttpOnly = true;
    o.Cookie.SecurePolicy = CookieSecurePolicy.Always;
    o.Cookie.SameSite = SameSiteMode.Strict;
});
```

**Pitfalls**
- Believing `HttpOnly` stops XSS. It stops token theft, but an attacker's script can still call your API as the user from the page. The real fix is preventing XSS (CSP, output encoding).
- Storing account numbers, national IDs or balances in any browser store "for speed". Assume it can be read on that device.
- Treating stored values as trusted input. Users can edit all of them in DevTools; validate on the server.

**Interview tip:** Answer "where do you store the JWT?" with the trade-off: `localStorage` is easy but XSS-exposed; `HttpOnly` cookies resist XSS but need CSRF protection; a BFF avoids tokens in the browser altogether.


### 436. Web Workers
A Web Worker runs JavaScript on a separate background thread with its own event loop and no DOM access, communicating with the page through `postMessage`. Use one for CPU-heavy work, such as large calculations, parsing or compression, that would otherwise freeze the UI.

The main thread does everything visible: running your code, handling input, layout and paint (Q428). A 2-second calculation there means 2 seconds of a frozen page. A worker moves that computation to another OS thread, so the page stays responsive. Workers do **not** speed up network calls; `fetch` is already non-blocking.

**Types**
- **Dedicated worker**: owned by one page; the usual choice.
- **Shared worker**: shared by several tabs of the same origin (limited support on mobile browsers).
- **Service worker**: a different tool: a proxy between the page and the network for offline caching, push notifications and background sync. It is not for heavy computation.

```js
// main.js (module worker; bundlers such as Vite understand this pattern)
const worker = new Worker(new URL('./amortization.worker.js', import.meta.url), { type: 'module' });

worker.onmessage = (e) => renderScenarioGrid(e.data);       // runs on the main thread
worker.onerror = (e) => showError('Calculation failed', e.message);

worker.postMessage({ principal: 2_500_000, years: 20, rates: [9.5, 10, 10.5, 11, 11.5] });
```

```js
// amortization.worker.js: thousands of schedule rows, no DOM access
self.onmessage = ({ data }) => {
  const results = data.rates.map((rate) => {
    const r = rate / 1200, n = data.years * 12;
    const emi = (data.principal * r) / (1 - (1 + r) ** -n);
    return { rate, emi: Math.round(emi * 100) / 100, schedule: buildSchedule(data.principal, r, n, emi) };
  });
  self.postMessage(results);
};
```

**How data moves**
- `postMessage` copies data with the **structured clone** algorithm: plain objects, arrays, `Map`, `Date` and typed arrays survive; functions, DOM nodes and class prototypes do not.
- Large binary data can be **transferred** instead of copied: `postMessage(buf, [buf])` moves ownership of an `ArrayBuffer` in constant time and the sender's copy becomes empty.
- `SharedArrayBuffer` with `Atomics` gives true shared memory, but only on cross-origin-isolated pages (COOP and COEP headers).

**Good uses:** scenario calculations over many rates or terms, parsing a large CSV bank statement before upload, generating a PDF or Excel export client-side, image compression of scanned documents, syntax highlighting, search indexing.

**Trade-offs:**
- Starting a worker and cloning large messages has a cost; for work under ~50 ms it is not worth it. Reuse one worker or a small pool.
- No `window`, `document` or `localStorage`; workers do have `fetch`, timers, IndexedDB and `WebSocket`.
- The message-passing API is awkward; libraries such as Comlink wrap it in promise-based calls.
- Before reaching for a worker, check whether the work belongs on the server (money calculations for official schedules should come from the API anyway) or can be chunked with `scheduler.yield()` (where supported) or `setTimeout`.

**C# comparison:** A worker is closer to a separate process with message passing than to `Task.Run`: there is no shared object graph and no locks, so there are no data races on ordinary objects (Q437).

**Interview tip:** State the rule: "async is for waiting, workers are for computing." It shows you understand why `async` alone never fixes a frozen page.


### 437. JavaScript async vs C# Task
Both use `async`/`await` over a promise-like type, but JavaScript runs every continuation on one thread through the event loop, while C# continuations run on thread-pool threads or a captured `SynchronizationContext`. JavaScript cannot block on a Promise, so the classic `.Result` deadlock cannot happen.

| | JavaScript | C# |
|---|---|---|
| Threads | one main thread per page/process; workers for parallelism | thread pool; true parallelism by default |
| Awaitable type | `Promise<T>` | `Task<T>`, `ValueTask<T>` |
| Continuation runs on | the same thread, as a microtask | the captured context, or any pool thread (`ConfigureAwait(false)`) |
| Blocking wait | impossible (no `.Result`/`.Wait()`) | `.Result`, `.Wait()`: deadlock or starvation risk |
| CPU-bound work | Web Worker / `worker_threads` | `Task.Run`, `Parallel.ForEach` |
| Cancellation | `AbortController` / `AbortSignal` | `CancellationTokenSource` / `CancellationToken` |
| Await on completed value | always yields to the microtask queue | continues synchronously |
| Fire-and-forget errors | `unhandledrejection`; Node 15+ crashes | `UnobservedTaskException`; process survives (.NET 4.5+) |

**Single thread vs thread pool**
In C#, after an `await` your method may resume on a different thread, so shared state needs `lock`, `SemaphoreSlim` or concurrent collections (Part 1, Q33). In JavaScript, code between two `await`s runs **atomically** with respect to other JavaScript: no locks, no `Interlocked`. Races still exist, but at the `await` boundaries, such as two out-of-order responses (Part 12, Q348), not as torn memory writes.

**No deadlock**
The C# deadlock needs a thread blocking on `.Result` while holding a single-threaded **`SynchronizationContext`** (Part 1, Q26). JavaScript has no synchronous way to wait for a promise, so code is "async all the way" by force. The JS failure mode is different: a long **synchronous** loop freezes the page (Q428).

**Promise vs Task**
- Both are "hot": a `fetch` starts immediately, as does a `Task` returned from an async method.
- `Task` exposes state (`IsFaulted`, `Status`); a promise's state cannot be inspected synchronously.
- `Task.WhenAll` waits for every task before faulting; `Promise.all` rejects on the first failure (Q431). Neither cancels the rest.

**Cancellation**
Both models are **cooperative**: passing a `CancellationToken` or an `AbortSignal` only works if the callee checks it. `controller.abort()` mirrors `cts.Cancel()`, `signal.throwIfAborted()` mirrors `ThrowIfCancellationRequested()`, and `AbortSignal.timeout(ms)` mirrors `CancelAfter`. When a browser aborts `fetch`, ASP.NET Core's `RequestAborted` token fires on the server (Part 1, Q29; Q432).

```ts
async function loadStatement(loanId: number, signal: AbortSignal) {
  const res = await fetch(`/api/loans/${loanId}/statement`, { signal });
  signal.throwIfAborted();          // like token.ThrowIfCancellationRequested()
  return res.json();
}
```

```csharp
public async Task<Statement> GetStatement(int loanId, CancellationToken ct)
    => await _db.Statements.FirstAsync(s => s.LoanId == loanId, ct); // bound to RequestAborted
```

**Unobserved rejections**
A C# `async void` method or an un-awaited `Task` is the analogue of a **floating promise**. In .NET 4.5+ an unobserved task exception is reported through `TaskScheduler.UnobservedTaskException` (when the task is finalized) and otherwise ignored. In Node 15+ an unhandled rejection **terminates the process** by default; browsers log it and raise `unhandledrejection`. Lint for it with `@typescript-eslint/no-floating-promises`.

**Interview tip:** The sentence to say is "`async` in JavaScript is concurrency without parallelism." Then explain the consequences: no locks needed, no deadlock, but CPU work must go to a worker.


## 36. TypeScript

### 438. What TypeScript adds and types at runtime
TypeScript is a superset of JavaScript that adds a static type system checked at compile time. The compiler then erases every annotation and emits plain JavaScript, so at runtime there are no types left to check: a wrong API response is not caught unless you validate it.

What TypeScript adds:
- **Static types and inference**: annotations, interfaces, unions, generics; most local types are inferred.
- **Tooling**: reliable rename, go-to-definition, autocomplete and refactoring across a large front end, which is what jQuery-era code never had.
- **Early errors**: typos, `undefined` access (with `strictNullChecks`), wrong argument shapes and missing cases in a `switch`.
- **Down-levelling** of modern syntax for older targets, although bundlers such as Vite usually do that with esbuild.

```ts
interface Repayment { dueDate: string; amount: number; paid: boolean }

function totalDue(rows: Repayment[]): number {
  return rows.filter(r => !r.paid).reduce((sum, r) => sum + r.amount, 0);
}

// Compiled output: the interface and annotations are simply gone
// function totalDue(rows) {
//   return rows.filter(r => !r.paid).reduce((sum, r) => sum + r.amount, 0);
// }

const data = (await (await fetch('/api/loans/42/repayments')).json()) as Repayment[];
// 'as' is a compile-time assertion only: if the API sends amount as "1500.00", nothing fails here
```

Because of **type erasure**, a `Repayment` interface has no runtime representation: you cannot write `x instanceof Repayment` or reflect over its properties the way you would with `typeof(Repayment).GetProperties()` in C#. Runtime checks must use JavaScript values such as `typeof`, `in`, classes, or a schema library (Q448).

A few TypeScript features do emit code: `enum` (an object), `namespace`, parameter properties in constructors and legacy decorators. Node can now run `.ts` files directly by stripping types (introduced behind `--experimental-strip-types` in Node 22.6, on by default in Node 23.6+ and 22.18+), and TypeScript 5.8 added `erasableSyntaxOnly` to forbid those code-emitting features so the file stays strip-safe.

| | C# | TypeScript |
|---|---|---|
| Checking | Compiler and CLR | Compiler only |
| Types at runtime | Yes (reflection, `is`) | No, erased |
| Invalid cast | `InvalidCastException` | Silently wrong value |

**Pitfalls**
- Believing that "TypeScript types are checked at runtime". They are not; `as`, `any` and `JSON.parse` bypass them.
- `tsc` reporting errors does not stop emit by default; set `noEmitOnError` or run `tsc --noEmit` in CI as a gate.

**Interview tip:** Say "TypeScript is a design-time contract, not a runtime guard", then mention validating at trust boundaries.


### 439. interface vs type
Both describe object shapes and are mostly interchangeable. An `interface` can only describe object types, can be reopened through declaration merging and uses `extends`; a `type` alias can name any type, including unions, tuples, mapped and conditional types, and composes with `&`.

```ts
interface Loan { id: number; principal: number }
interface Loan { branchCode: string }            // declaration merging: Loan now has 3 members

interface SecuredLoan extends Loan { collateralId: number }

type LoanStatus = 'Pending' | 'Active' | 'Closed';  // only a type alias can do this
type Pair = [Loan, LoanStatus];                    // tuple
type ReadonlyLoan = Readonly<Loan>;                // mapped/utility type
type SecuredLoan2 = Loan & { collateralId: number }; // intersection
```

| Feature | `interface` | `type` |
|---|---|---|
| Object shapes | Yes | Yes |
| Unions, tuples, primitives, mapped/conditional types | No | Yes |
| Declaration merging | Yes | No (duplicate identifier error) |
| Inheritance | `extends` (conflicts reported as errors) | `&` (conflicts become `never` silently) |
| `implements` in a class | Yes | Yes, if it is an object type |

The practical difference that bites is **declaration merging**: it is how libraries let you augment global types such as `Window` or Express's `Request`, but it also means two files that accidentally declare the same `interface` name in the global scope are merged rather than reported. With `extends`, an incompatible property override is a compile error, while an **intersection** of `{ id: number }` and `{ id: string }` quietly produces `id: never`.

```ts
declare global {
  interface Window { appConfig: { apiBaseUrl: string } }  // augmenting a built-in
}
```

**Trade-offs:** The TypeScript team's performance guidance favours `interface ... extends` over large intersections because interface relationships are cached and error messages name the interface. Type aliases are required for unions and anything computed.

**Senior answer:** "I use `interface` for object contracts that might be extended or implemented, and `type` for unions, discriminated unions, function types and derived types. The main thing is consistency within a codebase, usually enforced with the ESLint rule `consistent-type-definitions`." Coming from C#, note that a TypeScript interface is structural (Q445): a plain object literal satisfies it without any `implements`.

**Pitfalls**
- Expecting an interface to exist at runtime for `instanceof`; it is erased like every other type.
- Using `interface` for a type that should be closed: anyone can merge new members into it.


### 440. Union and intersection types and narrowing
A union `A | B` means a value is one of several types, so you may only use members common to all until you narrow it. An intersection `A & B` means the value has all members of both. Narrowing uses `typeof`, `instanceof`, `in`, equality checks and user-defined type guards.

```ts
type Amount = number | string;                 // union: either
type Audited = { createdBy: string; createdAt: string };
type LoanDto = { id: number; principal: number } & Audited;  // intersection: both

function toPaisa(a: Amount): number {
  if (typeof a === 'string') {
    return Math.round(Number(a) * 100);        // a: string here
  }
  return Math.round(a * 100);                  // a: number here
}
```

The compiler performs **control-flow analysis**: after a check such as `typeof a === 'string'` or `if (!loan) return;` it narrows the variable's type for the rest of that branch. This is the TypeScript equivalent of C# pattern matching (`if (x is string s)`), except that it works on the same variable without a new binding.

Narrowing tools:
- **`typeof`** for primitives (`'string'`, `'number'`, `'bigint'`, `'object'` which includes `null`).
- **`instanceof`** for classes such as `Error` or `Date`.
- **`in`** for checking a property: `if ('collateralId' in loan)`.
- **Equality and truthiness**: `if (loan != null)` removes both `null` and `undefined`.
- **Discriminant property**: `switch (state.status)` (Q444).
- **User-defined type guards** with a `x is T` return type, and **assertion functions** with `asserts x is T`.

```ts
interface SecuredLoan { id: number; collateralId: number }

function isSecured(l: unknown): l is SecuredLoan {
  return typeof l === 'object' && l !== null && 'collateralId' in l
    && typeof (l as { collateralId: unknown }).collateralId === 'number';
}

function assertDefined<T>(v: T, msg: string): asserts v is NonNullable<T> {
  if (v == null) throw new Error(msg);
}

const rows = [1, null, 3].filter(x => x !== null); // TS 5.5+: inferred as number[]
```

TypeScript 5.5 added **inferred type predicates**, so simple arrow functions like the `filter` above narrow automatically; before 5.5 the result was `(number | null)[]`.

**Pitfalls**
- A type guard is only as honest as its body. `return true` with `l is SecuredLoan` lies to the compiler.
- `typeof null === 'object'`, so always check `!== null` too.
- Intersections of conflicting primitives collapse to `never`: `string & number` cannot be satisfied.
- Narrowing is lost inside callbacks for `let` variables that could be reassigned; copy into a `const` first.

**Interview tip:** Mention that narrowing is purely static; the checks you write are ordinary JavaScript that also runs at runtime, which is why type guards are useful at API boundaries.


### 441. any, unknown, and never
`any` switches type checking off in both directions; `unknown` is the safe top type, accepting any value but allowing nothing until you narrow it; `never` is the bottom type with no values, used for impossible branches, functions that always throw and exhaustive checks.

| Type | Assign anything to it? | Use it without checks? | Typical use |
|---|---|---|---|
| `any` | Yes | Yes (unsafe) | Escape hatch during migration |
| `unknown` | Yes | No, must narrow | `JSON.parse` output, `catch` variables, untrusted input |
| `never` | No (only `never`) | Assignable to everything | Unreachable code, exhaustive switches, throwing functions |

```ts
const a: any = JSON.parse('{"amount":"1500"}');
a.amount.toFixed(2);          // compiles, throws TypeError at runtime: toFixed is not a function

const u: unknown = JSON.parse('{"amount":"1500"}');
// u.amount;                  // error: 'u' is of type 'unknown'
if (typeof u === 'object' && u !== null && 'amount' in u && typeof u.amount === 'number') {
  u.amount.toFixed(2);        // OK after narrowing
}

function fail(message: string): never {
  throw new Error(message);
}
```

The real danger of **`any`** is that it spreads: a property read from an `any` value is also `any`, and passing it into typed code silently disables checks downstream. **`unknown`** is the honest type for data whose shape you have not verified yet, and it forces you to narrow or validate (Q448). It is close to `object` in C#, except that C# lets you cast and fail at runtime while TypeScript makes you prove the shape first.

**`never`** appears in three places:
- A function that never returns normally (always throws or loops forever).
- A variable in a branch the compiler has proved impossible, which is the basis of exhaustive checks (Q444).
- The result of impossible types: `string & number`, or `Exclude<'a', 'a'>`.

```ts
try {
  await saveRepayment();
} catch (err) {                     // 'unknown' under strict (useUnknownInCatchVariables, TS 4.4+)
  const msg = err instanceof Error ? err.message : String(err);
  console.error(msg);
}
```

**Pitfalls**
- `JSON.parse` and `Response.json()` return `any` in the standard library typings, so the unsafe value enters silently. Annotate the result as `unknown` explicitly.
- `as any as Loan` double casts are a code smell; reviewers should ask why validation was skipped.
- `noImplicitAny` only stops implicit `any`; explicit `any` still needs a lint rule (`@typescript-eslint/no-explicit-any`).

**Senior answer:** "Default to `unknown` at boundaries, ban explicit `any` with a lint rule except in documented escape hatches, and use `never` to make the compiler tell me when a new case is not handled."


### 442. Generics in TypeScript vs C#
TypeScript generics parameterise functions, classes and types over a type `T`, with constraints written as `T extends Shape` and types usually inferred from arguments. Unlike C#'s reified generics, they are erased at compile time, so `T` does not exist at runtime and cannot be inspected or instantiated.

```ts
// Constraint with keyof: K must be a property name of T
function sumBy<T, K extends keyof T>(rows: T[], key: K): number {
  return rows.reduce((s, r) => s + Number(r[key]), 0);
}
sumBy(repayments, 'amount');      // OK
// sumBy(repayments, 'amout');    // error: '"amout"' is not assignable to keyof Repayment

// Generic API helper with a default type parameter
async function getJson<T = unknown>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json() as Promise<T>;   // still an unchecked assertion (Q448)
}

interface PagedResult<T> { items: T[]; total: number; page: number }
const page = await getJson<PagedResult<Loan>>('/api/loans?page=1');
```

The key difference is **reification**. In C#, `List<Loan>` and `List<Customer>` are distinct runtime types, so you can write `typeof(T)`, `new T()` with a `new()` constraint, or `default(T)`. In TypeScript, the generic `T` is erased, so a function that needs to create or validate a `T` must receive a runtime value such as a constructor or a schema as a parameter.

| | C# | TypeScript |
|---|---|---|
| Runtime existence | Reified (`typeof(T)`) | Erased |
| Constraints | `where T : class, IEntity, new()` | `T extends { id: number }`, `K extends keyof T` |
| Constraint matching | Nominal (must implement) | Structural (must have the members) |
| Variance | Declared `in`/`out` on interfaces and delegates (Part 1, Q14) | Inferred structurally; optional `in`/`out` annotations (TS 4.7+) |
| Higher-level tricks | Limited | `keyof`, mapped and conditional types (Q446) |

```ts
// Passing a runtime value because T is erased
function create<T>(ctor: new () => T): T { return new ctor(); }

// TS 5.0+ const type parameter: keeps literal types
function statuses<const T extends readonly string[]>(xs: T) { return xs; }
const s = statuses(['Pending', 'Active']);   // readonly ["Pending", "Active"], not string[]
```

**Pitfalls**
- A generic whose `T` appears only in the return type (`getJson<T>`) is a disguised cast; the caller chooses `T` and nothing checks it. Prefer `getJson(url, schema)` that infers `T` from a schema.
- Over-generic signatures with many type parameters hurt readability and error messages; if `T` is used once, you probably do not need it.
- `T extends object` excludes primitives but still allows arrays and functions.

**Interview tip:** Mention that because TypeScript is structural, a constraint like `T extends { id: number }` accepts any object with a numeric `id`, with no interface implementation needed, unlike `where T : IEntity` in C# (Part 1, Q15).


### 443. Utility types
Utility types are built-in generic types that derive new types from existing ones: `Partial<T>` makes all properties optional, `Pick<T, K>` keeps selected keys, `Omit<T, K>` removes keys, `Record<K, V>` builds an object type from keys to values, and `ReturnType<F>` extracts a function's return type.

```ts
interface Loan {
  id: number;
  customerId: number;
  principal: number;
  annualRate: number;
  status: 'Pending' | 'Active' | 'Closed';
  createdAt: string;
}

type LoanPatch      = Partial<Pick<Loan, 'principal' | 'annualRate'>>; // PATCH body
type CreateLoanDto  = Omit<Loan, 'id' | 'status' | 'createdAt'>;       // server sets these
type LoanSummary    = Pick<Loan, 'id' | 'status'>;
type CountByStatus  = Record<Loan['status'], number>;                  // must have all 3 keys

const counts: CountByStatus = { Pending: 2, Active: 10, Closed: 4 };

function buildSchedule(principal: number, months: number) {
  return { months, emi: 0, rows: [] as { due: string; amount: number }[] };
}
type Schedule = ReturnType<typeof buildSchedule>;    // derived, never drifts
type ScheduleArgs = Parameters<typeof buildSchedule>; // [principal: number, months: number]
```

| Utility | Result |
|---|---|
| `Partial<T>` / `Required<T>` | All properties optional / required |
| `Readonly<T>` | All properties `readonly` (shallow, compile-time only) |
| `Pick<T, K>` / `Omit<T, K>` | Keep / remove keys |
| `Record<K, V>` | Object with keys `K` and values `V` |
| `Exclude<U, X>` / `Extract<U, X>` | Remove / keep union members |
| `NonNullable<T>` | Remove `null` and `undefined` |
| `ReturnType<F>` / `Parameters<F>` | Function result / argument tuple |
| `Awaited<T>` (TS 4.5+) | Unwrap a `Promise` type |
| `NoInfer<T>` (TS 5.4+) | Stop a position from driving inference |

Utility types exist so that a single source type, ideally one generated from the API contract (Q449), drives all its variants. Deriving `CreateLoanDto` with **`Omit`** means renaming `principal` updates every form and request type at once, much like projecting a DTO in C#, but without writing a second class. All of these are built from **mapped and conditional types** (Q446), so you can write your own.

**Pitfalls**
- `Omit<T, K>` does not check that `K` is a real key: `Omit<Loan, 'principle'>` compiles and removes nothing. Some teams define a strict variant with `K extends keyof T`.
- `Omit` and `Pick` are not distributive over unions; on a discriminated union they flatten it and lose the narrowing.
- `Readonly<T>` is shallow and compile-time only; it does not freeze anything at runtime (use `Object.freeze` for that).
- `Record<string, Loan>` claims every key exists; reading `map['x']` is typed `Loan`, not `Loan | undefined`, unless `noUncheckedIndexedAccess` is on (Q447).

**Interview tip:** Show `ReturnType<typeof fn>` and `Awaited<ReturnType<typeof fetchLoan>>` as ways to type data from code you do not control.


### 444. Discriminated unions and exhaustive checks
A discriminated union is a union of object types that share a literal-typed property such as `kind` or `status`. Checking that property narrows the value to one member, and assigning the leftover value to `never` in the default branch makes the compiler flag any case you forgot.

```ts
type Payment =
  | { kind: 'cash'; amount: number; receivedBy: string }
  | { kind: 'cheque'; amount: number; chequeNo: string; bank: string }
  | { kind: 'transfer'; amount: number; reference: string };

function describe(p: Payment): string {
  switch (p.kind) {
    case 'cash':     return `Cash received by ${p.receivedBy}`;
    case 'cheque':   return `Cheque ${p.chequeNo} on ${p.bank}`;   // chequeNo only exists here
    case 'transfer': return `Transfer ref ${p.reference}`;
    default:         return assertNever(p);
  }
}

function assertNever(x: never): never {
  throw new Error(`Unhandled payment kind: ${JSON.stringify(x)}`);
}
```

If someone later adds `| { kind: 'wallet'; amount: number; walletId: string }`, `describe` stops compiling: in the `default` branch `p` is now the wallet type, not `never`. The **exhaustive check** turns "remember to update every switch" into a compile error, which is the main reason to model states this way. An alternative inline form is `default: p satisfies never;` (TS 4.9+) without a helper function.

Why use them:
- **Impossible states become unrepresentable**: `{ status: 'error'; error: string } | { status: 'success'; data: Loan }` means `data` cannot be read while there is an error (used for React state in Part 12, Q357).
- **Commands and events** (Redux actions, WebSocket messages, workflow steps such as `Applied`, `Approved`, `Disbursed`) get per-case payloads.
- **Result types** instead of exceptions: `{ ok: true; value: T } | { ok: false; error: string }`.

C# gets close with a sealed record hierarchy and `switch` expressions, but the C# compiler only warns about non-exhaustive switches and cannot prove a closed set of subclasses. TypeScript's version is closed by construction because the union lists every member.

```ts
// Exhaustiveness via a Record: missing keys are errors too
const label: Record<Payment['kind'], string> = { cash: 'Cash', cheque: 'Cheque', transfer: 'Bank transfer' };
```

**Pitfalls**
- The discriminant must be a **literal type**. If the server's `kind` is typed as `string`, narrowing does not work.
- Destructuring the discriminant into a separate variable worked poorly before TS 4.6; switch on `p.kind` directly.
- The `never` check is compile-time only. Keep the runtime `throw` in `assertNever`, because the server can still send `kind: 'wallet'` before the front end is updated; better still, validate it (Q448).
- Enable the ESLint rule `@typescript-eslint/switch-exhaustiveness-check` to catch switches with no `default`.

**Senior answer:** "I model every multi-state thing as a discriminated union and keep a runtime `assertNever` so unknown server values fail loudly instead of rendering blanks."


### 445. Structural vs nominal typing
TypeScript uses structural typing: a value is compatible with a type if it has the required members, whatever its declared name. C# uses nominal typing: a `Loan` is only an `ILoan` if its class explicitly implements that interface, even when the members match exactly.

```ts
interface Customer { id: number; name: string }
interface Branch   { id: number; name: string }

const branch: Branch = { id: 7, name: 'Pokhara' };
const c: Customer = branch;         // compiles: same shape, so same type as far as TS cares

class LoanService { getLoan(id: number) { return { id, principal: 0 }; } }
const fake: LoanService = { getLoan: id => ({ id, principal: 500000 }) }; // no class or 'implements' needed
```

```csharp
// C#: identical members are not enough
record CustomerId(int Value);
record LoanId(int Value);
LoanId id = new CustomerId(5);      // compile error: different named types
```

**Structural typing** fits JavaScript, where objects are created as literals and duck typing is normal. It makes test doubles trivial: any object with the right methods is a valid mock, with no interface extraction needed. **Nominal typing** prevents mixing up values that share a shape, which matters in financial code where swapping a `customerId` and a `loanId`, both `number`, is a real bug.

When you need nominal behaviour in TypeScript, use **branded types**:

```ts
type Brand<T, B extends string> = T & { readonly __brand: B };
type LoanId = Brand<number, 'LoanId'>;
type CustomerId = Brand<number, 'CustomerId'>;

const asLoanId = (n: number) => n as LoanId;   // the only place the cast happens

function getLoan(id: LoanId) { /* ... */ }
const cust = 5 as CustomerId;
// getLoan(cust);        // error: CustomerId is not assignable to LoanId
// getLoan(42);          // error: number is not assignable to LoanId
getLoan(asLoanId(42));   // OK
```

Related rules:
- **Excess property checks**: a *fresh* object literal with unknown properties is an error (`const c: Customer = { id: 1, name: 'A', extra: 1 }`), but the same object stored in a variable first is accepted. This is a lint-like check, not true exactness.
- **Classes with `private` or `#private` members** behave nominally: two classes with the same private field are not compatible.
- **Function parameters** are compared structurally too, and methods are checked bivariantly even under `strictFunctionTypes`.

**Pitfalls**
- Expecting `instanceof` to work with interfaces, or that a value typed `Customer` really came from the customer API.
- Brands exist only at compile time. A branded ID read from JSON must be validated and branded at the boundary (Zod has `.brand()`).

**Interview tip:** Frame it as a trade-off: structural typing gives flexibility and easy mocking; nominal typing gives safety for look-alike values, which TypeScript recovers with brands where it matters.


### 446. Mapped types, conditional types, keyof, and typeof
`keyof T` produces the union of a type's property names and `typeof value` lifts a runtime value's type into type space. Mapped types such as `{ [K in keyof T]: ... }` transform each property, and conditional types `T extends U ? X : Y` pick a type based on a test, optionally capturing parts with `infer`.

```ts
interface Loan { id: number; principal: number; status: 'Active' | 'Closed'; closedOn?: string }

type LoanKey = keyof Loan;                       // "id" | "principal" | "status" | "closedOn"

const defaultFilters = { branch: 'KTM', minAmount: 0, onlyOverdue: false };
type Filters = typeof defaultFilters;             // { branch: string; minAmount: number; onlyOverdue: boolean }

const STATUSES = ['Pending', 'Active', 'Closed'] as const;
type Status = typeof STATUSES[number];            // "Pending" | "Active" | "Closed"
```

The two `typeof` operators are different: in an expression, `typeof x` is the JavaScript runtime operator returning `'string'`, `'object'` and so on; in a type position, it is TypeScript's compile-time query. Combined with **`as const`**, `typeof` lets one runtime array be the single source of truth for both a dropdown and a union type.

**Mapped types** iterate over keys. Modifiers `?`, `readonly`, and their removal with `-?` / `-readonly` change each property, and key remapping with `as` (TS 4.1+) renames keys, often with template literal types:

```ts
type Nullable<T> = { [K in keyof T]: T[K] | null };
type Mutable<T>  = { -readonly [K in keyof T]: T[K] };

// Form state: every field becomes { value, error }
type FormState<T> = { [K in keyof T]: { value: T[K]; error?: string } };

// Key remapping: getters for each property
type Getters<T> = { [K in keyof T & string as `get${Capitalize<K>}`]: () => T[K] };
type LoanGetters = Getters<Pick<Loan, 'id' | 'status'>>;  // { getId: () => number; getStatus: () => ... }
```

**Conditional types** choose types, and `infer` extracts parts:

```ts
type ElementOf<T> = T extends readonly (infer E)[] ? E : never;
type R = ElementOf<Loan[]>;                       // Loan

type UnwrapApi<T> = T extends Promise<{ data: infer D }> ? D : never;

// Distributive: applied to each member of a union separately
type OnlyStrings<T> = T extends string ? T : never;
type X = OnlyStrings<'a' | 1 | 'b'>;              // "a" | "b"
```

A conditional type whose checked type is a naked type parameter is **distributive**: it runs once per union member, which is how `Exclude` and `Extract` work. Wrap both sides in brackets (`[T] extends [U]`) to disable that.

| Operator | Input | Output |
|---|---|---|
| `keyof T` | Type | Union of its keys |
| `typeof v` (type position) | Value | Its static type |
| `T[K]` | Type and key | Indexed access, the property type |
| `{ [K in U]: ... }` | Union of keys | New object type |
| `T extends U ? X : Y` | Types | One branch |

**Pitfalls**
- `keyof` on a type with an index signature returns `string | number`, not the declared keys.
- Deeply recursive conditional types slow the compiler and produce unreadable errors; keep library-level type gymnastics out of application code.
- None of this exists at runtime; `keyof Loan` cannot be iterated. If you need a list of keys, declare an `as const` array and derive the type from it.

**Interview tip:** Explain that built-in `Partial` is just `{ [K in keyof T]?: T[K] }` and `ReturnType` is a conditional type with `infer`; showing that you could write them yourself demonstrates real understanding.


### 447. Important tsconfig settings
Turn on `strict`, which enables `noImplicitAny`, `strictNullChecks` and related checks, then pick `module` and `moduleResolution` that match how code actually runs: `bundler` for Vite-style apps, `NodeNext` for Node. Add `noUncheckedIndexedAccess`, `verbatimModuleSyntax` and `skipLibCheck`.

```jsonc
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2023", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "bundler",          // TS 5.0+; use "NodeNext" for Node services
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true,     // optional, stricter
    "noImplicitOverride": true,
    "noFallthroughCasesInSwitch": true,
    "verbatimModuleSyntax": true,           // TS 5.0+
    "isolatedModules": true,
    "noEmit": true,                         // Vite/esbuild transpile; tsc only type-checks
    "skipLibCheck": true,
    "jsx": "react-jsx",
    "paths": { "@/*": ["./src/*"] }
  },
  "include": ["src"]
}
```

**`strict`** is a family flag, and new strict checks are added to it over time:
- **`noImplicitAny`**: a parameter or variable with no inferable type is an error instead of silently becoming `any`.
- **`strictNullChecks`**: `null` and `undefined` are separate types, so `loan.closedOn.length` is an error when `closedOn?: string`. This is the most valuable flag, the equivalent of C# nullable reference types but enforced as errors, not warnings.
- `strictFunctionTypes`, `strictBindCallApply`, `strictPropertyInitialization`, `noImplicitThis`, `alwaysStrict`, and `useUnknownInCatchVariables` (TS 4.4+).

Extra flags that are not part of `strict` but catch real bugs: **`noUncheckedIndexedAccess`** makes `rows[0]` and `map[key]` include `undefined`; `exactOptionalPropertyTypes` distinguishes a missing property from one explicitly set to `undefined`.

**Module resolution** decides how `import` paths are found, and it must match the runtime or bundler. `bundler` allows extensionless imports and `package.json` `exports`, like Vite does. `NodeNext` follows Node's real rules: ESM files need `.js` extensions in relative imports and the `type` field in `package.json` matters (Q427). With **`verbatimModuleSyntax`**, type-only imports must say `import type`, so the transpiler can drop them safely file by file.

| Setting | Why it matters |
|---|---|
| `target` / `lib` | Which syntax is emitted and which built-in APIs are typed |
| `noEmit` + `isolatedModules` | Bundler transpiles each file alone; `tsc --noEmit` is the CI type check |
| `skipLibCheck` | Skips checking `.d.ts` in `node_modules`; faster, rarely hides real bugs |
| `paths` | Aliases for the type checker only; the bundler needs the same alias |

**Pitfalls**
- `paths` does not rewrite imports in emitted JavaScript; without a matching Vite or Node alias, the build passes and runtime fails.
- Vite does not type-check during `vite build`; run `tsc --noEmit` (or `tsc -b`) in CI.
- Turning on `strict` in a large legacy codebase at once yields thousands of errors; enable flags one at a time, or per folder, as part of an incremental migration (Q453).

**Interview tip:** Name `strictNullChecks` and `noUncheckedIndexedAccess` as the two flags that prevent most "cannot read properties of undefined" errors in production.


### 448. Runtime validation of external data
Treat every API response, `localStorage` value and message as `unknown` and parse it against a runtime schema at the boundary, using a library such as Zod or Valibot. The schema checks the shape and also produces the TypeScript type, so validation and types cannot drift apart.

`await res.json() as Loan` is a compile-time assertion only (Q438). If the API renames `principal` to `principalAmount`, the UI renders `NaN` or blank cells far from the cause. A **schema** turns that into one clear error at the boundary, which is the "parse, don't validate" idea: after parsing, the rest of the code can trust the typed value.

```ts
import { z } from 'zod';   // Zod 4 syntax

export const RepaymentSchema = z.object({
  installmentNo: z.number().int().positive(),
  dueDate: z.iso.date(),                          // "2026-01-15"
  amount: z.string().regex(/^\d+\.\d{2}$/),       // decimal sent as string (Q449)
  status: z.enum(['Due', 'Paid', 'Overdue']),
});
export const RepaymentListSchema = z.array(RepaymentSchema);
export type Repayment = z.infer<typeof RepaymentSchema>;   // type derived from the schema

export async function getRepayments(loanId: number, signal?: AbortSignal): Promise<Repayment[]> {
  const res = await fetch(`/api/loans/${loanId}/repayments`, { signal });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const body: unknown = await res.json();
  const parsed = RepaymentListSchema.safeParse(body);
  if (!parsed.success) {
    console.error('Contract violation', z.prettifyError(parsed.error));
    throw new Error('Unexpected response from repayments API');
  }
  return parsed.data;
}
```

A generic helper avoids repeating that pattern: `fetchJson(url, schema)` infers its return type from the schema, which replaces the unsafe `getJson<T>()` cast from Q442.

| Library | Notes |
|---|---|
| **Zod** | Most widely used; Zod 4 (2025) is faster and has a smaller `zod/mini` build |
| **Valibot** | Function-based, tree-shakable; much smaller bundles: `v.parse(v.object({...}), data)`, type via `v.InferOutput` |
| Hand-written type guards | Fine for one or two small shapes (Q440), tedious beyond that |

Zod, Valibot and ArkType implement the **Standard Schema** interface, so libraries such as form resolvers and tRPC accept any of them.

Where to validate:
- **API responses** you do not fully control, or that come from another team's deployment cadence.
- **Form input** before submitting (the same schema can drive React Hook Form), while the server still validates authoritatively (Part 5, Q172).
- **`localStorage`/`sessionStorage`**, URL query parameters, `postMessage` and WebSocket messages.

**Trade-offs:** Validation costs CPU and bundle size. For a large trusted internal list, validate a sample or only in development, and rely on generated types (Q449) for compile-time safety. For money and anything that drives a decision, always validate.

**Pitfalls**
- Strict object schemas that reject unknown keys break when the server adds a field. Zod's default strips unknown keys, which is usually right for responses.
- Throwing a validation error without logging which path failed makes production incidents hard to diagnose; log `error.issues` to your telemetry.

**Senior answer:** "Generated types give me compile-time safety against the contract; a schema at the boundary gives me runtime safety against the actual deployment. I use both for critical data."


### 449. Sharing API contracts with ASP.NET Core
Make the ASP.NET Core OpenAPI document the single source of truth: generate it from the C# DTOs, then generate TypeScript types or a client from it in CI with `openapi-typescript` or NSwag. A renamed or retyped C# property then breaks the front-end build instead of production.

**Producing the document.** Since .NET 9, the project templates use `Microsoft.AspNetCore.OpenApi` instead of Swashbuckle; .NET 10 emits OpenAPI 3.1 by default. To generate the file at build time without running the app, add `Microsoft.Extensions.ApiDescription.Server`, which writes the JSON next to the build output.

```csharp
builder.Services.AddOpenApi();       // Microsoft.AspNetCore.OpenApi, .NET 9+
var app = builder.Build();
app.MapOpenApi();                    // serves /openapi/v1.json

app.MapGet("/api/loans/{id:int}", async (int id, LoanService svc) =>
    await svc.Find(id) is { } loan ? Results.Ok(loan) : Results.NotFound())
   .Produces<LoanDto>()
   .ProducesProblem(StatusCodes.Status404NotFound);
```

**Generating TypeScript.**

| Tool | Output |
|---|---|
| **openapi-typescript** (+ `openapi-fetch`) | Types only, zero runtime; a tiny typed `fetch` wrapper |
| **NSwag** | Full TypeScript client classes (fetch, Axios, Angular); common in .NET shops |
| Orval, Kiota, Hey API | Clients plus TanStack Query hooks, mocks or Zod schemas |

```ts
// npx openapi-typescript ./openapi/v1.json -o src/api/schema.d.ts
import createClient from 'openapi-fetch';
import type { paths } from './api/schema';

const api = createClient<paths>({ baseUrl: '/' });
const { data, error } = await api.GET('/api/loans/{id}', { params: { path: { id: 42 } } });
// data is typed as LoanDto; a wrong path or param name is a compile error
```

In CI, regenerate and fail if the committed client differs (`git diff --exit-code`), and run a breaking-change check such as `oasdiff` on the spec.

**Serialization pitfalls.** C# **`decimal`** is written by System.Text.Json as a JSON number such as `1234.50`, but `JSON.parse` turns it into an IEEE-754 double: `0.1 + 0.2` problems appear in totals and digits beyond about 15 significant figures are lost. For money, send a string (`[JsonNumberHandling(JsonNumberHandling.WriteAsString)]`) or integer minor units (paisa), and calculate on the server (Part 6, Q218).

Dates are the other trap. A `DateTime` with `Kind.Unspecified` is serialized without an offset (`"2026-01-15T00:00:00"`), and JavaScript parses that as **local time**, while a date-only string `"2026-01-15"` is parsed as **UTC**, so a due date can show as 14 January in a negative-offset zone. Use `DateTimeOffset` or UTC with `Z` for instants and `DateOnly` for due dates, and keep date-only values as strings in TypeScript.

**Pitfalls**
- Enums serialize as integers unless you register `JsonStringEnumConverter`; string enums give readable TypeScript unions.
- Check that non-nullable C# properties appear as `required` in the schema, or every generated field becomes optional.
- `long` IDs above 2^53 lose precision as JSON numbers; send them as strings.
- Generated types describe the contract, not the deployed server. Add runtime validation for critical responses (Q448).

**Senior answer:** "Spec-first or code-first, the OpenAPI document is the contract; both sides generate from it, CI catches drift, and money and dates use explicit string formats."


## 37. Tooling, testing, and code quality

### 450. Bundlers and build tools
Bundlers such as Vite, webpack and esbuild turn many source modules (TypeScript, JSX, CSS, npm packages) into a few optimised files the browser can load: they resolve imports, transpile, tree-shake unused code, split chunks, minify and add content hashes for caching.

A browser can load native ES modules, but shipping hundreds of unminified `.ts` files and a `node_modules` tree is slow and does not run at all, because browsers do not understand TypeScript, JSX or bare imports like `import dayjs from "dayjs"`. The build tool walks the **module graph** from an entry point and produces a **bundle**. Think of it as `dotnet publish` for the front end: compile, trim, package.

**What a build step does**
- **Resolution**: turns `import { z } from "zod"` into a real file path (Node resolution, `package.json` `exports`).
- **Transpilation**: TypeScript and JSX to JavaScript, newer syntax down to the browser target. esbuild and SWC strip types without type-checking, so run `tsc --noEmit` separately.
- **Tree shaking**: removes exports nobody imports. Works on ES modules (static `import`/`export`), poorly on CommonJS (Q427).
- **Code splitting**: dynamic `import()` creates separate chunks loaded on demand (Part 12, Q352).
- **Minification and hashing**: `app.3f9a1c.js` can be cached for a year because a change produces a new name.
- **Assets and CSS**: imports of images and CSS modules, PostCSS, Tailwind.
- **Dev server**: hot module replacement (HMR), proxying `/api` to ASP.NET Core.

| Tool | What it is | Typical use |
|---|---|---|
| **webpack** | Mature, plugin-heavy bundler; config in JavaScript | Existing large apps, Module Federation, Create React App legacy |
| **Vite** | Dev server serving native ESM plus a production build (Rollup; Rolldown in newer versions) | Default for new React/Vue/Svelte SPAs |
| **esbuild** | Very fast bundler/transpiler written in Go | Libraries, scripts, used inside Vite for dependency pre-bundling |
| **Rollup** | ESM-first bundler with excellent tree shaking | Publishing npm libraries |
| **SWC / tsc** | Transpilers (Rust / TypeScript compiler) | Next.js, Jest transforms, type-checking |

```ts
// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: { proxy: { "/api": "https://localhost:7001" } }, // ASP.NET Core API
  build: { sourcemap: true, target: "es2022" },
});
```

**Pitfalls**
- Assuming the build checks types. `vite build` happily emits code with type errors; CI must run `tsc --noEmit`.
- Putting secrets in `import.meta.env.VITE_*`. Everything in the bundle is public.
- Importing a whole library (`import _ from "lodash"`) and wondering why the bundle is 70 KB larger. Use a bundle analyser such as `rollup-plugin-visualizer`.

**Interview tip:** Explain why Vite's dev server is fast (it serves source files as native ESM and transforms on request instead of bundling everything up front), then say production still gets a real optimised bundle.


### 451. Testing JavaScript and TypeScript
Use a test runner such as Vitest or Jest for fast unit tests of pure logic, mock only the boundaries (`fetch`, timers, modules), add component tests with Testing Library, and keep a few Playwright end-to-end tests for the critical journeys. Run them all in CI with type-checking.

The shape mirrors .NET: Vitest or Jest plays the role of xUnit plus Moq, `describe`/`it` replace test classes and `[Fact]`, and `expect(...).toBe(...)` is the assertion library. **Vitest** shares Vite's config and transforms TypeScript natively, so it is the usual choice for Vite projects; **Jest** is still common in older and React Native codebases and needs `ts-jest` or SWC for TypeScript. Both offer the same `vi.fn()`/`jest.fn()` **mock functions**.

```ts
// emi.ts
export function monthlyInstalment(principal: number, annualRatePct: number, months: number): number {
  const r = annualRatePct / 12 / 100;
  if (r === 0) return Math.round((principal / months) * 100) / 100;
  const emi = (principal * r * (1 + r) ** months) / ((1 + r) ** months - 1);
  return Math.round(emi * 100) / 100;
}

// emi.test.ts
import { describe, it, expect, vi, afterEach } from "vitest";
import { monthlyInstalment } from "./emi";
import { getLoan } from "./loanApi";

describe("monthlyInstalment", () => {
  it.each([
    [100_000, 12, 12, 8884.88],
    [120_000, 0, 12, 10_000],
  ])("principal %d at %d%% for %d months = %d", (p, rate, n, expected) => {
    expect(monthlyInstalment(p, rate, n)).toBe(expected);
  });
});

describe("getLoan", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("throws on 404", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 404 }));
    vi.stubGlobal("fetch", fetchMock);
    await expect(getLoan(42)).rejects.toThrow(/not found/i);
    expect(fetchMock).toHaveBeenCalledWith("/api/loans/42", expect.anything());
  });
});
```

**Mocking tools**
- **`vi.fn()` / `jest.fn()`**: a spy with `mockResolvedValue`, `toHaveBeenCalledWith`.
- **`vi.mock("./loanApi")`**: replaces a whole module; hoisted above imports. Use sparingly; injected dependencies are easier to reason about.
- **Fake timers** (`vi.useFakeTimers()`, `vi.advanceTimersByTimeAsync`) for debounce, retry back-off and timeouts.
- **MSW (Mock Service Worker)**: intercepts real `fetch` at the network layer, so the code under test is unchanged. The best choice for API clients and component tests.

| Layer | Tool | Speed |
|---|---|---|
| Unit (pure functions, reducers) | Vitest / Jest | milliseconds |
| Component | Testing Library + jsdom/happy-dom (Part 12, Q365) | fast |
| End-to-end | Playwright or Cypress against a real build and API | seconds |

**Pitfalls**
- Floating-point money: `0.1 + 0.2` is `0.30000000000000004`. Test rounding explicitly and prefer integer paisa or a decimal library.
- Forgetting `await` on `expect(...).rejects`: the test passes before the assertion runs.
- Mocking so much that the test only verifies the mocks (the same smell as over-using Moq, Part 8, Q268).
- Tests are transpiled, not type-checked: run `tsc --noEmit` (or Vitest's `typecheck` mode) in CI.

**Interview tip:** Mention MSW and fake timers by name; they show you test asynchronous code realistically rather than mocking internals.


### 452. ESLint and Prettier
ESLint finds code-quality problems and likely bugs (unused variables, floating promises, misused hooks) and Prettier formats code consistently; Prettier owns formatting, ESLint owns correctness, and both run in the editor, in a pre-commit hook and in CI.

The split matters because the two tools used to fight. **Prettier** is an opinionated formatter with almost no options: it reprints the whole file, so code reviews stop arguing about commas and line breaks. **ESLint** analyses the syntax tree and, with **typescript-eslint**, the type information too, catching bugs the compiler allows. Turn off ESLint's stylistic rules with `eslint-config-prettier` so they never conflict. The .NET equivalent is `.editorconfig` plus Roslyn analyzers enforced with `TreatWarningsAsErrors`.

```js
// eslint.config.js  (flat config, the default since ESLint 9)
import js from "@eslint/js";
import tseslint from "typescript-eslint";
import reactHooks from "eslint-plugin-react-hooks";
import prettier from "eslint-config-prettier";

export default tseslint.config(
  { ignores: ["dist/"] },
  js.configs.recommended,
  ...tseslint.configs.recommendedTypeChecked,
  {
    languageOptions: { parserOptions: { projectService: true } },
    plugins: { "react-hooks": reactHooks },
    rules: {
      "@typescript-eslint/no-floating-promises": "error", // unawaited saveRepayment()
      "@typescript-eslint/no-explicit-any": "warn",
      "react-hooks/exhaustive-deps": "error",
      eqeqeq: "error",
    },
  },
  prettier, // last: disables rules that conflict with Prettier
);
```

**Team workflow**
- **Editor**: format on save with Prettier, ESLint squiggles inline. Commit `.prettierrc`, `.editorconfig` and recommended VS Code extensions.
- **Pre-commit**: `husky` + `lint-staged` run `eslint --fix` and `prettier --write` on staged files only, so commits stay fast.
- **CI**: `prettier --check .`, `eslint . --max-warnings 0`, `tsc --noEmit`. CI is the gate; hooks can be skipped with `--no-verify`.
- **Adoption on legacy code**: run Prettier once in a dedicated commit and add its hash to `.git-blame-ignore-revs`; introduce strict lint rules as warnings, then ratchet to errors.

**Pitfalls**
- Running Prettier as an ESLint rule (`eslint-plugin-prettier`): slower and noisy; run them separately.
- Type-aware rules are slower; scope them to `src/` and cache with `--cache`.
- Disabling rules inline everywhere (`// eslint-disable-next-line`) without a reason comment. Require descriptions with `eslint-comments` rules.

**Interview tip:** Name `no-floating-promises` and `exhaustive-deps`: rules that catch real production bugs, not style. Biome is a newer single-binary alternative that does both jobs, worth mentioning if asked about speed.


### 453. Migrating JavaScript to TypeScript
Migrate incrementally: add a `tsconfig.json` with `allowJs`, let `.js` and `.ts` files coexist, convert leaf modules and shared API types first, then tighten strictness flag by flag, so the app keeps shipping and no big-bang rewrite is needed.

TypeScript was designed for this: the compiler accepts JavaScript, so step one changes no runtime behaviour. Because types are erased at compile time, a half-migrated codebase runs exactly like the original. The work is ordered so each step adds safety: first `allowJs`, then optional `checkJs` with **JSDoc** types on files you are not converting yet, then rename to `.ts` from the leaves of the dependency graph (utilities, API client, models) towards the UI.

**Step by step**
1. **Tooling first**: make the build accept TS (Vite and esbuild already do; webpack needs `ts-loader` or Babel). Add `tsc --noEmit` to CI.
2. **Permissive config**: `"allowJs": true`, `"strict": false`, `"noEmit": true`. Fix what the compiler reports, nothing more.
3. **Types for the boundaries**: model the API DTOs (`LoanDto`, `RepaymentDto`), ideally generated from the ASP.NET Core OpenAPI document (Q449), and validate at runtime where data enters (Q448).
4. **Convert leaf modules**, one pull request per area. Install `@types/*` packages or write a small `.d.ts` for untyped libraries.
5. **Ratchet strictness**: `noImplicitAny`, then `strictNullChecks` (the biggest and most valuable step), then full `strict` (Q447).
6. **Prevent regression**: lint rule forbidding new `.js` files in `src/`, `no-explicit-any` as a warning, track the remaining count.

```js
// legacy/schedule.js - typed with JSDoc before renaming, checked via // @ts-check
// @ts-check
/** @typedef {{ dueDate: string, principal: number, interest: number }} Instalment */

/**
 * @param {Instalment[]} rows
 * @returns {number}
 */
export function totalDue(rows) {
  return rows.reduce((sum, r) => sum + r.principal + r.interest, 0);
}
```

```ts
// global.d.ts - declare jQuery-era globals so legacy pages still compile
declare const LoanApp: { baseUrl: string; showToast(msg: string): void };
```

A common mistake is treating the migration as "rename every file and sprinkle `any`". That gives a `.ts` extension without the benefits and hides the bugs you were trying to find. Prefer **`unknown`** at untrusted boundaries and use `// @ts-expect-error` with a comment instead of `@ts-ignore`, because `@ts-expect-error` fails once the underlying problem is fixed.

**Trade-offs:** A long mixed period costs some friction, but a big-bang rewrite freezes features and usually stalls. Teams often allow `strict` per folder by using a separate stricter `tsconfig` for new code, or use the `typescript-strict-plugin` to enforce it file by file.

**Pitfalls**
- Turning on `strict` everywhere on day one: thousands of errors and the effort dies.
- Trusting compile-time types for server data; the server can still send `null`.
- Changing logic while converting. Keep type-only changes separate so reviews stay small.

**Interview tip:** Mention `strictNullChecks` as the flag that finds the most real bugs (the "Cannot read properties of undefined" class), and that progress is measured and ratcheted, not hoped for.


### 454. JavaScript security concerns
The main JavaScript risks are XSS through unsafe DOM sinks, prototype pollution, compromised npm dependencies, leaked secrets or tokens in client code, and trusting client-side validation; defend with safe sinks, a strict Content Security Policy, dependency hygiene and server-side enforcement.

Everything shipped to the browser is readable and modifiable by the user, so the browser is never a security boundary: authorisation, limits and loan-approval rules must be enforced by the ASP.NET Core API. Within the client, the biggest risk is **XSS**: attacker data reaching a **DOM sink** that interprets it as HTML or code. React escapes by default but has its own holes (Part 12, Q363); plain JavaScript and jQuery have many more.

**XSS sinks to avoid with untrusted data**
- `element.innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, jQuery `$(html)`, `.html()`, `.append(string)`.
- `eval`, `new Function`, `setTimeout("string")`.
- `href`/`src` with `javascript:` URLs; `location = userInput`.
- Safe alternatives: `textContent`, `setAttribute` for non-URL attributes, `URL` parsing with a scheme allow-list, DOMPurify when HTML is truly required.

```ts
// Unsafe: remarks typed by a customer become markup
row.innerHTML = `<td>${loan.remarks}</td>`;
// Safe
const td = document.createElement("td");
td.textContent = loan.remarks;
row.append(td);
```

**Prototype pollution** happens when code merges attacker-controlled keys into objects. A JSON body containing `"__proto__": { "isAdmin": true }` deep-merged into a config object sets `isAdmin` on `Object.prototype`, so every object inherits it. Defend by rejecting `__proto__`, `constructor` and `prototype` keys, using `Object.create(null)` or `Map` for dictionaries, validating input with a schema (zod strips unknown keys), and keeping libraries such as lodash patched.

```ts
const merged = deepMerge({}, JSON.parse('{"__proto__": {"isAdmin": true}}')); // naive merge
console.log(({} as any).isAdmin); // true - every object is now "admin"
```

**Supply chain (npm)**
- Commit the lockfile and install with `npm ci`; review new dependencies (maintainers, downloads, install scripts).
- `npm audit`, Dependabot or Renovate; consider `--ignore-scripts` in CI where possible, because `postinstall` scripts run with your credentials.
- Watch for typosquatting and hijacked packages (event-stream, ua-parser-js).
- Load third-party scripts with **Subresource Integrity** (`integrity="sha384-..."`) or self-host them.

**Other concerns**
- **Secrets**: API keys in the bundle are public. Keep them on the server.
- **Token storage**: prefer HttpOnly, Secure, SameSite cookies or a BFF over `localStorage` (Q435, Part 12, Q362).
- **CSRF** when using cookies (Part 8, Q278); **`postMessage`** handlers must check `event.origin`.
- **ReDoS**: catastrophic backtracking regexes on user input can freeze a tab or a Node server.

**Content Security Policy** is the safety net: `Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-r4nd0m'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'` blocks inline and foreign scripts even when an injection slips through. Add `require-trusted-types-for 'script'` where supported so `innerHTML` only accepts sanitised `TrustedHTML`.

**Interview tip:** Structure the answer as "untrusted data into sinks, untrusted code into the bundle, trusted secrets in the wrong place", then finish with CSP as defence in depth (XSS basics: Part 8, Q277).


## Practical scenario: Typed API client with timeout, retry, and validation
The client combines a per-attempt `AbortSignal.timeout`, the caller's signal and an overall budget with `AbortSignal.any`, retries only transient failures with jittered exponential backoff and `Retry-After`, validates the JSON with zod, and returns a discriminated `Result` instead of throwing.

The endpoint is `GET /api/loans/{id}/repayments` on ASP.NET Core. Amounts travel as **decimal strings** (`"8884.88"`), never as JSON numbers, because JavaScript's `number` is a binary double, not C#'s `decimal`. The zod schema is the single source of truth: the TypeScript type is inferred from it, so compile-time and runtime checks cannot drift apart (Q448).

```ts
// repaymentsClient.ts  (TypeScript 5.x, Zod 4, browsers and Node 20.3+)
import { z } from "zod";

// ---- Contract ----
const NprAmount = z
  .string()
  .regex(/^\d{1,15}(\.\d{1,2})?$/, 'expected an NPR amount string such as "12500.50"');

export const RepaymentSchema = z.object({
  instalmentNo: z.number().int().positive(),
  dueDate: z.iso.date(), // "2026-01-15"; in Zod 3 use z.string().date()
  principal: NprAmount,
  interest: NprAmount,
  status: z.enum(["Pending", "Paid", "PartiallyPaid", "Overdue"]),
  paidOn: z.iso.date().nullable(),
});

export const RepaymentScheduleSchema = z.object({
  loanId: z.number().int().positive(),
  currency: z.literal("NPR"),
  repayments: z.array(RepaymentSchema),
});

export type Repayment = z.infer<typeof RepaymentSchema>;
export type RepaymentSchedule = z.infer<typeof RepaymentScheduleSchema>;

// ---- Typed result ----
export type Result<T, E> = { ok: true; value: T } | { ok: false; error: E };

export type LoadError =
  | { kind: "aborted" } // the caller cancelled (component unmounted, new search)
  | { kind: "timeout"; attempts: number }
  | { kind: "network"; attempts: number; message: string }
  | { kind: "http"; status: number; attempts: number; detail?: string }
  | { kind: "invalid-response"; issues: string[] };

export interface LoadOptions {
  signal?: AbortSignal;
  attemptTimeoutMs?: number; // default 5 000
  totalTimeoutMs?: number; // default 20 000, covers all attempts and waits
  maxAttempts?: number; // default 4 = 1 try + 3 retries
  baseDelayMs?: number; // default 300
  maxDelayMs?: number; // default 5 000
  // seams for tests
  fetchImpl?: typeof fetch;
  sleep?: (ms: number, signal: AbortSignal) => Promise<void>;
  random?: () => number;
}

type Attempt =
  | { retry: false; result: Result<RepaymentSchedule, LoadError> }
  | { retry: true; error: LoadError; retryAfterMs?: number };

const fail = (error: LoadError): Attempt => ({ retry: false, result: { ok: false, error } });

export async function loadRepayments(
  loanId: number,
  options: LoadOptions = {},
): Promise<Result<RepaymentSchedule, LoadError>> {
  const {
    signal,
    attemptTimeoutMs = 5_000,
    totalTimeoutMs = 20_000,
    maxAttempts = 4,
    baseDelayMs = 300,
    maxDelayMs = 5_000,
    fetchImpl = fetch,
    sleep = abortableSleep,
    random = Math.random,
  } = options;

  const deadline = Date.now() + totalTimeoutMs;
  const overallSignals = [AbortSignal.timeout(totalTimeoutMs)];
  if (signal) overallSignals.push(signal);
  const overall = AbortSignal.any(overallSignals);
  const url = `/api/loans/${encodeURIComponent(loanId)}/repayments`;
  let lastError: LoadError = { kind: "timeout", attempts: 0 };

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const outcome = await attemptOnce(url, loanId, attempt, overall, signal, attemptTimeoutMs, fetchImpl);
    if (!outcome.retry) return outcome.result;
    lastError = outcome.error;
    if (attempt === maxAttempts) break;

    // Full jitter: random point in [0, min(cap, base * 2^(n-1))], but never sooner than Retry-After
    const backoff = random() * Math.min(maxDelayMs, baseDelayMs * 2 ** (attempt - 1));
    const delay = Math.max(backoff, outcome.retryAfterMs ?? 0);
    if (Date.now() + delay >= deadline) break; // the server asked us to wait longer than our budget

    try {
      await sleep(delay, overall);
    } catch {
      return { ok: false, error: abortError(signal, attempt) };
    }
  }
  return { ok: false, error: lastError };
}

async function attemptOnce(
  url: string,
  loanId: number,
  attempt: number,
  overall: AbortSignal,
  callerSignal: AbortSignal | undefined,
  attemptTimeoutMs: number,
  fetchImpl: typeof fetch,
): Promise<Attempt> {
  const attemptSignal = AbortSignal.any([overall, AbortSignal.timeout(attemptTimeoutMs)]);
  let body: unknown;
  try {
    const res = await fetchImpl(url, {
      headers: { Accept: "application/json" },
      credentials: "same-origin",
      signal: attemptSignal,
    });
    if (!res.ok) {
      const error: LoadError = { kind: "http", status: res.status, attempts: attempt, detail: await problemTitle(res) };
      return isTransient(res.status)
        ? { retry: true, error, retryAfterMs: parseRetryAfter(res.headers.get("Retry-After")) }
        : fail(error); // 400, 401, 403, 404, 409 ... retrying will not change the answer
    }
    body = await res.json(); // the signal also covers reading the body
  } catch (err) {
    if (overall.aborted) return fail(abortError(callerSignal, attempt));
    const name = (err as { name?: unknown } | null)?.name;
    if (name === "TimeoutError") return { retry: true, error: { kind: "timeout", attempts: attempt } };
    if (err instanceof SyntaxError) return fail({ kind: "invalid-response", issues: ["body is not valid JSON"] });
    // fetch rejects with TypeError for DNS failure, connection reset, offline, CORS
    return { retry: true, error: { kind: "network", attempts: attempt, message: String(err) } };
  }

  const parsed = RepaymentScheduleSchema.safeParse(body);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `${i.path.map(String).join(".") || "(root)"}: ${i.message}`);
    return fail({ kind: "invalid-response", issues });
  }
  if (parsed.data.loanId !== loanId) {
    return fail({ kind: "invalid-response", issues: [`loanId: expected ${loanId}, got ${parsed.data.loanId}`] });
  }
  return { retry: false, result: { ok: true, value: parsed.data } };
}

// ---- Helpers ----
const isTransient = (status: number) => status === 408 || status === 429 || (status >= 500 && status !== 501);

export function parseRetryAfter(header: string | null, now = Date.now()): number | undefined {
  if (!header) return undefined;
  const seconds = Number(header); // "120"
  if (Number.isFinite(seconds) && seconds >= 0) return seconds * 1000;
  const date = Date.parse(header); // "Wed, 21 Oct 2026 07:28:00 GMT"
  return Number.isNaN(date) ? undefined : Math.max(0, date - now);
}

async function problemTitle(res: Response): Promise<string | undefined> {
  if (!res.headers.get("Content-Type")?.includes("json")) {
    await res.body?.cancel(); // release the connection
    return undefined;
  }
  try {
    const problem = (await res.json()) as { title?: unknown }; // ASP.NET Core ProblemDetails
    return typeof problem.title === "string" ? problem.title : undefined;
  } catch {
    return undefined;
  }
}

function abortError(callerSignal: AbortSignal | undefined, attempts: number): LoadError {
  return callerSignal?.aborted ? { kind: "aborted" } : { kind: "timeout", attempts };
}

function abortableSleep(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) return reject(signal.reason);
    const onAbort = () => {
      clearTimeout(timer);
      reject(signal.reason);
    };
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    signal.addEventListener("abort", onAbort, { once: true });
  });
}

// ---- Decimal-safe money: integer paisa as BigInt ----
export function toPaisa(amount: string): bigint {
  const [rupees, fraction = ""] = amount.split(".");
  return BigInt(rupees) * 100n + BigInt(fraction.padEnd(2, "0"));
}

export function formatPaisa(paisa: bigint): string {
  return `${paisa / 100n}.${(paisa % 100n).toString().padStart(2, "0")}`;
}

export function outstanding(schedule: RepaymentSchedule): string {
  const total = schedule.repayments
    .filter((r) => r.status !== "Paid")
    .reduce((sum, r) => sum + toPaisa(r.principal) + toPaisa(r.interest), 0n);
  return formatPaisa(total);
}
```

Calling it from a page or a React effect, the compiler forces every failure to be handled:

```ts
const controller = new AbortController(); // abort in the effect cleanup (Part 12, Q348)
const result = await loadRepayments(42, { signal: controller.signal });

if (result.ok) {
  renderSchedule(result.value.repayments, outstanding(result.value));
} else {
  const { error } = result;
  switch (error.kind) {
    case "aborted": break; // nothing to show
    case "http": showError(error.status === 404 ? "Loan not found" : `Server error ${error.status}`); break;
    case "timeout":
    case "network": showError("The server is not responding. Try again."); break;
    case "invalid-response": reportBug(error.issues); showError("Unexpected data from the server."); break;
    default: { const unreachable: never = error; throw new Error(`Unhandled ${String(unreachable)}`); } // exhaustive (Q444)
  }
}
```

**Test (Vitest)**

```ts
// repaymentsClient.test.ts
import { describe, it, expect, vi } from "vitest";
import { loadRepayments, outstanding, parseRetryAfter } from "./repaymentsClient";

const valid = {
  loanId: 42,
  currency: "NPR",
  repayments: [
    { instalmentNo: 1, dueDate: "2026-01-15", principal: "8000.10", interest: "884.78", status: "Paid", paidOn: "2026-01-14" },
    { instalmentNo: 2, dueDate: "2026-02-15", principal: "8080.20", interest: "804.68", status: "Pending", paidOn: null },
  ],
};

const json = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", ...headers } });

describe("loadRepayments", () => {
  it("retries a 503, honours Retry-After, then returns validated data", async () => {
    const fetchImpl = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(json({ title: "Service Unavailable" }, 503, { "Retry-After": "2" }))
      .mockResolvedValueOnce(json(valid));
    const sleep = vi.fn(async (_ms: number, _signal: AbortSignal) => {});

    const result = await loadRepayments(42, { fetchImpl, sleep, random: () => 0 });

    expect(fetchImpl).toHaveBeenCalledTimes(2);
    expect(sleep).toHaveBeenCalledWith(2000, expect.any(AbortSignal));
    expect(result.ok && outstanding(result.value)).toBe("8884.88");
  });

  it("does not retry a 404", async () => {
    const fetchImpl = vi.fn<typeof fetch>().mockResolvedValue(json({ title: "Loan not found" }, 404));
    const result = await loadRepayments(42, { fetchImpl });

    expect(fetchImpl).toHaveBeenCalledTimes(1);
    expect(result).toEqual({ ok: false, error: { kind: "http", status: 404, attempts: 1, detail: "Loan not found" } });
  });

  it("rejects an amount sent as a JSON number", async () => {
    const bad = { ...valid, repayments: [{ ...valid.repayments[0], principal: 8000.1 }] };
    const result = await loadRepayments(42, { fetchImpl: vi.fn<typeof fetch>().mockResolvedValue(json(bad)) });

    expect(result).toMatchObject({
      ok: false,
      error: { kind: "invalid-response", issues: [expect.stringContaining("repayments.0.principal")] },
    });
  });

  it("parses both Retry-After formats", () => {
    const now = Date.parse("2026-12-14T10:00:00Z");
    expect(parseRetryAfter("3")).toBe(3000);
    expect(parseRetryAfter("Mon, 14 Dec 2026 10:00:05 GMT", now)).toBe(5000);
  });
});
```

**Design notes**
- **Two timeouts plus cancellation.** A per-attempt timeout stops one hung connection from consuming the whole budget; the overall timeout bounds what the user waits, including back-off sleeps. `AbortSignal.any` merges them with the caller's signal, so an unmount cancels the request and the pending sleep. `AbortSignal.timeout` needs Chrome 103+, Firefox 100+, Safari 16+; `AbortSignal.any` needs Chrome 116+, Firefox 124+, Safari 17.4+ and Node 20.3+ (Q432).
- **Retry only what can succeed next time.** Network errors, timeouts, 408, 429 and 5xx (except 501) are transient. 4xx and validation failures are deterministic, so retrying only adds load and latency. A user cancel is never retried.
- **Full jitter** spreads retries from many clients so a recovering API is not hit by synchronised waves (the thundering herd). `Retry-After` is a floor, and if it exceeds the remaining budget the client stops early instead of sleeping uselessly.
- **Idempotency.** GET is safe to retry. Applying the same loop to `POST /api/loans/{id}/payments` would need an `Idempotency-Key` header the server de-duplicates, or a double payment is possible.
- **Validation at the boundary.** `safeParse` turns "the server changed a field" into a typed `invalid-response` with paths, rather than `undefined` errors deep in the UI. The `loanId` check catches caching or routing mix-ups.
- **Result instead of exceptions.** Callers get an exhaustive union, like a C# `OneOf` or a `Result<T>` record, and expected failures are not hidden in `catch (e: unknown)`. Truly unexpected bugs still throw.
- **Injected seams** (`fetchImpl`, `sleep`, `random`) make tests deterministic without fake timers or global stubs. MSW is a good alternative for component-level tests (Q451).

Money is the reason amounts are strings. `JSON.parse` turns `8884.88` into the nearest binary double, and sums such as `0.1 + 0.2` drift, while C# `decimal` is base 10. Keeping **decimal strings** on the wire and doing arithmetic in **integer paisa** with `BigInt` gives exact totals; for interest calculations with division use a decimal library such as `decimal.js` or `big.js`. For display, `Intl.NumberFormat("en-IN", { style: "currency", currency: "NPR" })` can format the string directly in engines that support Intl.NumberFormat v3 (ES2023).

**Production considerations**
- On the server, System.Text.Json writes `decimal` as a JSON number by default. Use `[JsonNumberHandling(JsonNumberHandling.WriteAsString)]` or a converter for money fields, and `JsonStringEnumConverter` for `status` (Q449).
- If the SPA and API are on different origins, expose the header with `WithExposedHeaders("Retry-After")` in the CORS policy; otherwise the browser hides it from JavaScript.
- Log each retry with the attempt number and a correlation ID, and cap retries globally (or use a circuit breaker) so a real outage does not multiply traffic. The .NET counterpart is Polly or `AddStandardResilienceHandler()` in `Microsoft.Extensions.Http.Resilience`.
- In React, wrap this in TanStack Query or a custom hook (Part 12, Q341) but disable the library's own retries, or the two layers multiply attempts.

**Senior answer:** "I bound the total wait, retry only idempotent requests on transient failures with jittered back-off that respects `Retry-After`, validate the payload at the boundary, keep money in decimal strings, and return a typed result the compiler forces callers to handle."


---

## Interview delivery tips
- Compare with C# when it helps the interviewer see depth: `Promise` vs `Task`, structural vs nominal typing, generics that are erased at runtime.
- Explain behaviour with a tiny example (closure in a loop, `this` lost in a callback, microtask ordering) rather than a definition.
- Be clear that TypeScript types disappear at runtime: validate data at the boundaries.
- Be honest about depth: if most of your production JavaScript is jQuery, say so and show how you have moved to modern JavaScript and TypeScript.
