---
title: Code that shapes code
goal: Intercept and describe objects, and know when not to.
min: 28
needs: js/prototypes, js/objects-classes
---
@predict js A property gets added in an unusual way. What prints?
const ticket = { seat: "4B" };
Object.defineProperty(ticket, "id", { value: 7 });
console.log(Object.keys(ticket));
console.log(ticket.id);
try {
  ticket.id = 9;
} catch (err) {
  console.log(err.name);
}
== options
[ "seat", "id" ]\n7\nTypeError
[ "seat" ]\n7\nTypeError
[ "seat", "id" ]\n7
== output
[ "seat" ]
7
TypeError
== why
`id` is there and readable, but it's hidden from `Object.keys` and refuses to change. Each property carries settings of its own, and `defineProperty` switches them off unless you say otherwise.
@end

So far you've used objects. **Metaprogramming** is code that changes how objects themselves behave: what a property allows, or what happens when someone reads it.

@rule The settings on a property
| Setting | When `false` |
|---|---|
| `writable` | assigning to it fails (a `TypeError` in strict code) |
| `enumerable` | `Object.keys`, spread and `JSON.stringify` skip it |
| `configurable` | it can't be deleted or have its settings redone (only `writable` can still be turned off) |

A property made by `{ }` or by assignment has all three `true`. A **new** property made by `Object.defineProperty` has every setting you leave out as `false`. `Object.getOwnPropertyDescriptor(obj, key)` shows them.
@end

A property can also have `get` and `set` functions in place of a stored value, as in classes. And three functions lock a whole object, one level deep:

| Call | Add keys | Delete keys | Change values |
|---|---|---|---|
| `Object.preventExtensions(o)` | no | yes | yes |
| `Object.seal(o)` | no | no | yes |
| `Object.freeze(o)` | no | no | no |

## Keys that can't collide

`Symbol("id")` makes a value equal to nothing but itself, even another `Symbol("id")`. Used as a key, it can't clash with anyone's string key.

The language also has **well-known symbols**: fixed keys it looks for on your objects. You met `Symbol.iterator`, which `for...of` asks for. `Symbol.toPrimitive` is asked for when an object has to become a simple value:

```js
const price = {
  cents: 250,
  [Symbol.toPrimitive](hint) {
    return hint === "string" ? "2.50" : this.cents;
  },
};
console.log(`${price}`); // 2.50
console.log(price * 2);  // 500
```

## A function that receives a template

Put a function's name in front of a template string, with no brackets, and the function is handed the pieces before they're joined. This is a **tagged template**.

@walk js What a tag receives
== code
function look(strings, ...values) {
  console.log(strings);
  console.log(values);
  return "done";
}
const n = 3, city = "Pune";
console.log(look`${n} rooms in ${city}`);
== step 6 7
| n = 3
| city = "Pune"
The call splits the template at each `${}`.
== step 2
| out: [ "", " rooms in ", "" ]
The first argument holds the text you **typed**. There's always one more string than there are values, so empty strings fill the ends.
== step 3
| out: [ 3, "Pune" ]
Then come the values, not yet turned into text. The number is still a number.
== step 7
| out: done
The tag decides the result. It doesn't even have to be a string.
@end

The split is what makes tags useful: the tag can tell your own text apart from data that came from somewhere else.

@code js Escape what people type
A comment containing `<img ...>` must show as text on the page, not become an element. Write the tag `html`: keep the typed parts as they are, and in each **value** replace `&`, `<`, `>`, `"` and `'` with `&amp;`, `&lt;`, `&gt;`, `&quot;` and `&#39;`.
== starter
function html(strings, ...values) {
  let result = strings[0];
  for (let i = 0; i < values.length; i++) {
    result += values[i] + strings[i + 1];
  }
  return result;
}
== solution
function escape(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
function html(strings, ...values) {
  let result = strings[0];
  for (let i = 0; i < values.length; i++) {
    result += escape(values[i]) + strings[i + 1];
  }
  return result;
}
== tests
check("your own tags stay", html`<p>${"hi"}</p>`, "<p>hi</p>");
check("a tag in a value is defused", html`<p>${"<img src=x>"}</p>`, "<p>&lt;img src=x&gt;</p>");
check("& is escaped once", html`${"a < b & c"}`, "a &lt; b &amp; c");
check("quotes can't end an attribute", html`<a title="${`say "hi" it's`}">`, '<a title="say &quot;hi&quot; it&#39;s">');
check("numbers work", html`${2} of ${3}`, "2 of 3");
== wrong
function html(strings, ...values) {
  let result = strings[0];
  for (let i = 0; i < values.length; i++) {
    result += String(values[i]).replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;").replaceAll("&", "&amp;") + strings[i + 1];
  }
  return result;
}
== hint
The values need changing and the strings don't. Write a small function that escapes one value and call it in the loop.
== hint
Replace `&` **first**. The other replacements produce new `&` characters that must be left alone.
== why
Escaping at the point where data meets markup means nobody has to remember it at each use. This version suits text between tags and inside quoted attributes. It doesn't make a value safe inside `<script>` or as a link address.
@end

## A stand-in that sees every access

A **Proxy** is a new object that stands in front of another one, the **target**. You give it a **handler** object whose methods, called **traps**, run in place of the normal operations.

@rule What a trap intercepts
| Trap | Runs on |
|---|---|
| `get(target, key, receiver)` | `p.key` |
| `set(target, key, value, receiver)` | `p.key = value`, and must return `true` on success |
| `has(target, key)` | `key in p` |
| `deleteProperty(target, key)` | `delete p.key` |
| `ownKeys(target)` | `Object.keys(p)` and friends |
| `apply(target, thisArg, args)` | calling `p()` |
| `construct(target, args, newTarget)` | `new p()` |

A missing trap means the normal thing happens to the target. `Reflect` has a function with the same name and arguments as each trap that does the normal thing, so a trap can add its part and hand the rest on. A `set` that returns a falsy value throws a `TypeError` in strict code.
@end

@walk js A proxy that writes a log
== code
const room = { temp: 20 };
const watched = new Proxy(room, {
  get(target, key, receiver) {
    console.log("get", key);
    return Reflect.get(target, key, receiver);
  },
  set(target, key, value, receiver) {
    console.log("set", key, value);
    return Reflect.set(target, key, value, receiver);
  },
});
watched.temp = 22;
console.log(watched.temp);
room.temp = 5;
console.log(watched === room);
== step 1 2
| room = { temp: 20 }
Making a proxy changes nothing about `room`.
== step 7 8 9
| out: set temp 22
| room = { temp: 22 }
The write goes to the `set` trap. `Reflect.set` then does the real write on `room` and returns `true`.
== step 3 4 5
| out: get temp
| out: 22
The read runs `get`, which logs and fetches the value.
== step 14
| ask: Does writing to room directly print a log line? :: no, only access through watched is seen | yes, room is being watched
| room = { temp: 5 }
Nothing is logged. The proxy watches its own front door, not the object.
== step 15
| out: false
They're two different objects.
@end

`receiver` is the object the read or write was made on, usually the proxy. Passing it on to `Reflect` means a getter on the target runs with the proxy as `this`, so the reads it makes are seen too.

@why Why JavaScript has proxies
Libraries need to know when data is touched: to redraw a screen when a value changes, to validate writes, or to fake an object in a test. With `get` and `set` on single properties you have to name each property in advance, and a key added later goes unnoticed. A proxy sees every operation on the object, whatever the key. `Reflect` mirrors the traps one for one, so "carry on as normal" is always one line. The cost is an extra step on each access, and behaviour a reader can't see at the call site.
@end

@fill js This list stores every text in capitals. Fill in the trap's name and what it has to return.
== code
const tags = new Proxy([], {
  [[set]](target, key, value) {
    if (typeof value === "string") value = value.toUpperCase();
    target[key] = value;
    return [[true]];
  },
});
tags.push("new");
console.log(tags[0], tags.length);
== output
NEW 1
== why
`push` is an ordinary method that writes to `this`, which is the proxy. It writes index `0` and then `length`, and both writes go through `set`. Returning nothing would make the first one throw.
@end

@code js A view that can't be written
`readOnly(obj)` returns a view of `obj`. Reading works and shows the latest values. Setting, deleting or defining a property through the view throws a `TypeError`. The original stays writable.
== starter
function readOnly(obj) {
  return obj;
}
== solution
function readOnly(obj) {
  const refuse = () => {
    throw new TypeError("This view is read-only");
  };
  return new Proxy(obj, {
    set: refuse,
    deleteProperty: refuse,
    defineProperty: refuse,
  });
}
== tests
const original = { stock: 4 };
const view = readOnly(original);
const fails = (f) => { try { f(); return "allowed"; } catch (e) { return e.name; } };
check("reading works", view.stock, 4);
check("setting throws", fails(() => { view.stock = 0; }), "TypeError");
check("deleting throws", fails(() => { delete view.stock; }), "TypeError");
check("defining throws", fails(() => Object.defineProperty(view, "x", { value: 1 })), "TypeError");
check("nothing changed", original, { stock: 4 });
check("the original can still change", fails(() => { original.stock = 9; }), "allowed");
check("the view shows the new value", view.stock, 9);
== wrong
function readOnly(obj) {
  return Object.freeze(obj);
}
== wrong
function readOnly(obj) {
  return new Proxy(obj, { set: () => false });
}
== hint
You need a proxy with traps for the three kinds of change. No `get` trap is needed, because reading should behave normally.
== hint
The traps are `set`, `deleteProperty` and `defineProperty`. Each can throw the error itself.
== why
`freeze` changes the object itself, so its owner is locked out too. The proxy limits only the people you hand the view to. Like `freeze`, it's one level deep: `view.items.push(1)` reads `items` and then writes to the array directly.
@end

@predict js A proxy with no traps at all. Is it the same as the object?
class Safe {
  #code = 1234;
  hint() {
    return String(this.#code)[0];
  }
}
const safe = new Safe();
const front = new Proxy(safe, {});
console.log(safe.hint());
try {
  console.log(front.hint());
} catch (err) {
  console.log(err.name);
}
== options
1\n1
1\nTypeError
1\nundefined
== output
1
TypeError
== why
`front.hint` finds the method, then calls it with `this` set to `front`. Private fields belong to the exact object the class built, and the proxy is a different object. `Map` and `Set` fail the same way, because their contents are stored in hidden slots of the real object.
@end

@code js Guard the writes
`checked(target, rules)` returns a proxy. `rules` maps a key to a function that says whether a value is allowed. A write to a key with no rule throws a `TypeError`. A value the rule refuses throws a `RangeError`. Allowed values are stored in `target`.
== starter
function checked(target, rules) {
  return new Proxy(target, {
    set(target, key, value) {
      target[key] = value;
      return true;
    },
  });
}
== solution
function checked(target, rules) {
  return new Proxy(target, {
    set(target, key, value, receiver) {
      if (!Object.hasOwn(rules, key)) {
        throw new TypeError("Unknown field " + String(key));
      }
      if (!rules[key](value)) {
        throw new RangeError("Bad value for " + String(key));
      }
      return Reflect.set(target, key, value, receiver);
    },
  });
}
== tests
const data = { age: 30 };
const form = checked(data, { age: (v) => Number.isInteger(v) && v >= 0 });
const fails = (f) => { try { f(); return "allowed"; } catch (e) { return e.name; } };
form.age = 31;
check("a good value is stored", data.age, 31);
check("a bad value is a RangeError", fails(() => { form.age = -1; }), "RangeError");
check("and isn't stored", data.age, 31);
check("a typo is a TypeError", fails(() => { form.agee = 5; }), "TypeError");
check("inherited names aren't rules", fails(() => { form.toString = 5; }), "TypeError");
== wrong
function checked(target, rules) {
  return new Proxy(target, {
    set(target, key, value) {
      if (!rules[key]) throw new TypeError("Unknown field");
      if (!rules[key](value)) throw new RangeError("Bad value");
      target[key] = value;
      return true;
    },
  });
}
== hint
Two checks before the write: is there a rule, and does it accept the value?
== hint
`rules.toString` exists on every plain object, through its prototype. Ask `Object.hasOwn(rules, key)`.
== why
Every write goes through one place, including writes to keys nobody thought of. With `rules[key]` alone, `form.toString = 5` would find the inherited `toString` function and treat it as a rule.
@end

@code js Watch a whole tree
`observable(obj, onChange)` calls `onChange(path, value)` when a value changes anywhere inside, with a path such as `"user.name"`. Writing the same value again is not a change. Objects added later are watched too.
== starter
function observable(obj, onChange) {
  return new Proxy(obj, {
    set(target, key, value) {
      target[key] = value;
      onChange(key, value);
      return true;
    },
  });
}
== solution
function observable(obj, onChange, prefix = "") {
  return new Proxy(obj, {
    get(target, key, receiver) {
      const value = Reflect.get(target, key, receiver);
      if (typeof value === "object" && value !== null) {
        return observable(value, onChange, prefix + String(key) + ".");
      }
      return value;
    },
    set(target, key, value, receiver) {
      const same = Object.hasOwn(target, key) && Object.is(target[key], value);
      const done = Reflect.set(target, key, value, receiver);
      if (done && !same) {
        onChange(prefix + String(key), value);
      }
      return done;
    },
  });
}
== tests
const data = { count: 0, user: { name: "Ira" }, items: ["a"] };
const seen = [];
const state = observable(data, (path, value) => seen.push([path, value]));
state.count = 1;
check("a top level change", seen.at(-1), ["count", 1]);
state.user.name = "Ivy";
check("a nested change has its path", seen.at(-1), ["user.name", "Ivy"]);
check("the real data changed", data.user.name, "Ivy");
seen.length = 0;
state.count = 1;
check("the same value is not a change", seen, []);
state.items.push("b");
check("push reports the new item once", seen, [["items.1", "b"]]);
state.user = { address: { city: "Goa" } };
seen.length = 0;
state.user.address.city = "Kochi";
check("objects added later are watched", seen, [["user.address.city", "Kochi"]]);
== wrong
function observable(obj, onChange, prefix = "") {
  for (const key of Object.keys(obj)) {
    if (typeof obj[key] === "object" && obj[key] !== null) obj[key] = observable(obj[key], onChange, prefix + key + ".");
  }
  return new Proxy(obj, {
    set(target, key, value) {
      const same = Object.is(target[key], value);
      target[key] = value;
      if (!same) onChange(prefix + String(key), value);
      return true;
    },
  });
}
== hint
`state.user.name = "Ivy"` is a **read** of `user` followed by a write on whatever that read returned. So what should the `get` trap return for an object?
== hint
In `get`, if the value is an object, return it wrapped in `observable`, with `key + "."` added to the path. In `set`, compare with `Object.is` before writing.
== why
Wrapping on read means nothing has to be prepared in advance: whatever object is there now gets wrapped when someone reaches for it. `push` also writes `length`, but by then it already has that value, so it isn't reported. Each read makes a new proxy, so `state.user === state.user` is `false`. Libraries keep a `WeakMap` from object to proxy to avoid that.
@end

## Strings that run as code

`eval(text)` and `new Function(text)` run a string as a program. If any of that string came from a visitor, a link or a database, they're running their program with your page's access to everything. Use `JSON.parse` for data, and a lookup object for "do the action with this name".

@quiz Which job is a good fit for a Proxy?
- Keeping one field of your own class from going below zero | A setter or a method on the class does that, and a reader can see it in the class.
+ Recording every property a third-party function reads from a settings object, including keys you don't know | The keys aren't known in advance, which is what a proxy handles and a getter can't.
- Making a number you read from a form safe to add | That's `Number(...)` at the edge. No object is being accessed.
- Turning a string of formula text into a result | That's about parsing text. A proxy intercepts operations on objects.
@end

@deep What a trap may not lie about
A proxy can't contradict settings on the target that can never change. If a property is non-writable and non-configurable, `get` must return its real value, or the read throws a `TypeError`. A frozen object's nested values therefore can't be wrapped in new proxies the way `observable` does it. These rules are called **invariants**, and they let code rely on `freeze` even when a proxy sits in front.
@end

@ask
? Does a proxy slow things down?
Each trapped access runs a function, so yes, somewhat. It rarely matters for settings or form data. In a loop over millions of items, measure, or work on the target directly.
? Is `eval` ever right?
In tools whose whole job is running code, such as a playground, inside an isolated place like a worker or a sandboxed frame. In application code there's nearly always a safer way.
@end

@card What do omitted settings in <code>Object.defineProperty</code> default to, on a new property? :: <code>false</code>: not writable, not enumerable, not configurable.
@card What does a tag function receive? :: An array of the typed strings, then the values as separate arguments. There's one more string than values.
@card What does <code>Reflect</code> do inside a proxy trap? :: Performs the normal operation, with the same name and arguments as the trap.
@card Why does a method using <code>#fields</code> fail through a proxy? :: <code>this</code> is the proxy, and private fields belong only to the real object.
