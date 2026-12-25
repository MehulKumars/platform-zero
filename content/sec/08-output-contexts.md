---
title: Why one escape function isn't enough
goal: Choose the right encoding for the place a value lands in a page.
min: 28
needs: sec/xss
---
A Toolshed page puts a tool's name into a form field, and the developer has been careful: every name goes through `escapeHtml`, which replaces `& < > " '` with their codes.

@predict js What HTML does this print?
const escapeHtml = (s) =>
  s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;').replaceAll("'", '&#39;');

const name = 'x onfocus=alert(1) autofocus';
console.log(`<input value=${escapeHtml(name)}>`);
== options
<input value=x onfocus=alert(1) autofocus>
<input value="x onfocus=alert(1) autofocus">
<input value=x&#32;onfocus=alert(1)&#32;autofocus>
== output
<input value=x onfocus=alert(1) autofocus>
== why
The name holds none of the five characters, so nothing changes. There are no quotes around the value, and in HTML an unquoted value ends at the first space. The browser reads three attributes: `value`, an `onfocus` handler that runs code, and `autofocus`, which gives the field focus as the page opens.
@end

The escaping was correct for text between tags. The value landed somewhere else, with different rules. That "somewhere" is called the **context**.

@walk html The same value, without quotes and with them
== code
<input value=x onfocus=alert(1) autofocus>
<input value="x onfocus=alert(1) autofocus">
== step 1
| value = x
| onfocus = alert(1)
| autofocus = (present)
Without quotes, a space means "this attribute is finished, here comes the next one". The data has created attributes of its own.
== step 2
| ask: In the quoted version, what ends the value? :: only another " | the first space | the first =
| value = x onfocus=alert(1) autofocus
| onfocus gone
| autofocus gone
Inside quotes, spaces and `=` are ordinary characters. Only a `"` can end the value, and `escapeHtml` turns every `"` from the data into `&quot;`.
@end

So an attribute value needs both things: the quotes in your template and the escaping of the data. Either one alone leaves a way out.

## Each context has its own rules

A page is read by several parsers. The **HTML parser** builds elements. The **URL parser** reads addresses in `href` and `src`. The **JavaScript parser** reads scripts, and CSS has another. Each one has its own special characters, so each place needs its own method.

@rule Where the value lands decides what you do
| Context | Method |
|---|---|
| Text between tags | Encode `&` `<` `>` `"` `'` as entities, `&` first |
| Attribute value | The same, and always put quotes round the value |
| One part of a URL, such as a query value | `encodeURIComponent`, and in an attribute use double quotes (it leaves `'` alone) |
| A whole URL from outside | Parse it, allow only `http:` and `https:`, then attribute encode |
| Data for your script | Put it in a `data-` attribute or a JSON block. Don't build code with it |
| JSON inside a `<script>` element | `JSON.stringify`, then write every `<` as `\u003c` |
| A style | Set one property you named, with a value from your list |

Never put outside data in a tag name, an attribute name, an event handler such as `onclick`, an HTML comment or inside `<style>`. HTML escaping can't make those safe.
@end

An **entity** is HTML's way of writing a character as a code, such as `&lt;` for `<`.

@why Why the handler attribute can't be saved
An `onclick` attribute is read twice. First the HTML parser reads the attribute and **decodes its entities**. Then it hands the result to the JavaScript parser.

So if you escape a quote as `&#39;`, the HTML parser turns it back into `'` before the code is ever read. The JavaScript parser receives the raw character, and your escaping did nothing. Nested contexts are decoded from the outside in, so if you must nest them, you encode from the inside out. It's far simpler not to nest code and data at all.
@end

@spot js A staff page has a button per member. Which line can run a member's name as code, even though the name is HTML escaped?
== code
const safe = escapeHtml(member.name);  ~~ Correct escaping for text and quoted attributes.
const id = Number(member.id);  ~~ A number can't carry code.
const row = `<td>${safe}</td>`;  ~~ Text between tags, the context this escaping is for.
const label = `<span title="${safe}">?</span>`;  ~~ A quoted attribute. Escaping the quotes keeps it closed.
const button = `<button onclick="greet('${safe}')">Greet</button>`;  //!!
const link = `<a href="/members/${id}">Open</a>`;  ~~ Only a number is inserted into the address.
== why
The browser decodes the entities in `onclick` before running it, so a `'` in the name ends the JavaScript string. Write `<button data-name="${safe}">` and add the listener from your own script file with `addEventListener`, reading `button.dataset.name`.
@end

@sort Which method for each spot?
== buckets
Entity encode, in quotes
encodeURIComponent
Check the scheme first
Refuse to put it there
== items
1 A review's text inside `<p>` | Ordinary HTML text. Quotes aren't needed between tags, only the encoding.
2 A search term in `href="/tools?q=..."` | It's one part of a URL. Encode the part, or `&` in it starts a new parameter.
3 A member's "my website" link | The whole address comes from them, so `javascript:` must be ruled out.
4 A value chosen by a user, used as an attribute's name | No encoding makes this safe.
1 A tool's name in `alt="..."` | An attribute value.
4 A visitor's text inside `<!-- -->` | Comments are never a place for outside data.
== why
Look at the characters around the gap in your template. They tell you the context.
@end

## JSON inside a script

A server often hands data to the page's own script by writing it into the HTML:

```html
<script type="application/json" id="data">{"note":"..."}</script>
```

A `script` element with this type isn't run. Your code reads its text and calls `JSON.parse`. The trouble is that the data is inside HTML first.

@predict js Is this output safe to put inside a script element?
const note = 'Back soon</script><img src=x onerror=hi()>';
console.log(JSON.stringify({ note }));
== options
{"note":"Back soon</script><img src=x onerror=hi()>"}
{"note":"Back soon<\/script><img src=x onerror=hi()>"}
{"note":"Back soon&lt;/script&gt;&lt;img src=x onerror=hi()&gt;"}
== output
{"note":"Back soon</script><img src=x onerror=hi()>"}
== why
`JSON.stringify` makes valid JSON. It knows nothing about HTML, so `<` and `/` stay as they are. It isn't safe to paste into a `script` element.
@end

@walk html What the HTML parser makes of it
== code
<script type="application/json">{"note":"Back soon</script><img src=x onerror=hi()>"}</script>
== step
| script holds = {"note":"Back soon
| ask: What tells the HTML parser that a script element is over? :: the characters </script | the end of the JSON string | a closing brace
The HTML parser doesn't know JSON. Inside `script` it watches for `</script`, and quote marks around it mean nothing.
== step
| next element = img with onerror
Everything after that point is ordinary HTML again, so the data becomes a real element.
== step
| script holds = {"note":"Back soon\u003c/script>..."}
Write each `<` as the six characters `\u003c`. The HTML parser sees no `<`, and `JSON.parse` turns `\u003c` back into `<`. The data is unchanged.
@end

Entity encoding would be wrong here. The HTML parser doesn't decode entities inside `script`, so your program would receive `&lt;` as four literal characters.

@code js JSON that can't end its script
Write `jsonForScript(value)`: the JSON for `value`, with no `<` anywhere in it, and meaning the same to `JSON.parse`.
== starter
function jsonForScript(value) {
  return JSON.stringify(value);
}
== solution
function jsonForScript(value) {
  return JSON.stringify(value).replaceAll('<', '\\u003c');
}
== tests
const roundTrip = (v) => JSON.stringify(JSON.parse(jsonForScript(v)));
check("no < survives", jsonForScript({ a: "</script><!--", b: ["<"] }).includes("<"), false);
check("the data is unchanged", roundTrip({ a: "</SCRIPT > & <b>", n: 3 }), JSON.stringify({ a: "</SCRIPT > & <b>", n: 3 }));
check("keys are covered too", jsonForScript({ "</script>": 1 }).includes("<"), false);
check("a typed backslash code stays as typed", JSON.parse(jsonForScript("\\u003c")), "\\u003c");
== wrong
function jsonForScript(value) {
  return JSON.stringify(value).replaceAll('</script>', '<\\/script>');
}
== wrong
function jsonForScript(value) {
  return JSON.stringify(value).replaceAll('<', '&lt;');
}
== hint
Change the finished JSON text, not the value.
== hint
In JavaScript source, `'\\u003c'` is the six characters `\u003c`. With one backslash it's only another way to write `<`.
== why
Replacing every `<` covers `</script`, its capital spellings and `<!--`, which also changes how the parser reads a script. In JSON, `<` can only appear inside a string, and `\u003c` is a valid way to write it there.
@end

## One page, four contexts

@web api The tool page
`GET /tools/1` puts values from the database into four places. Fix each for its context:

1. the name as heading text
2. the name in the quoted `alt` attribute
3. the owner's website as a link, only if it's `http:` or `https:` (otherwise no link)
4. the tool as JSON in the `#data` script

Also build the "similar tools" link so that the whole name is the value of `q`.
== file server.js
import express from 'express';
import { tool } from './db.js';

const app = express();

app.get('/tools/1', (req, res) => {
  res.send(`<h1>${tool.name}</h1>
<img src="/drill.svg" alt="${tool.name}">
<a id="owner" href="${tool.website}">Owner's website</a>
<a id="similar" href="/tools?q=${tool.name}">Similar tools</a>
<script type="application/json" id="data">${JSON.stringify(tool)}</script>`);
});

app.listen(3000);
== lock db.js
export const tool = {
  name: 'Drill "Pro" <18V> & case',
  website: 'javascript:hi()',
  note: '</script><img src=x onerror=hi()>',
};
== solve server.js
import express from 'express';
import { tool } from './db.js';

const app = express();

const CODES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => CODES[c]);
const webAddress = (s) => URL.canParse(s) && ['http:', 'https:'].includes(new URL(s).protocol);

app.get('/tools/1', (req, res) => {
  const name = escapeHtml(tool.name);
  const owner = webAddress(tool.website) ? `<a id="owner" href="${escapeHtml(tool.website)}">Owner's website</a>` : '';
  const data = JSON.stringify(tool).replaceAll('<', '\\u003c');
  res.send(`<h1>${name}</h1>
<img src="/drill.svg" alt="${name}">
${owner}
<a id="similar" href="/tools?q=${encodeURIComponent(tool.name)}">Similar tools</a>
<script type="application/json" id="data">${data}</script>`);
});

app.listen(3000);
== wrong server.js | escaping the whole URL part as HTML, so & splits the search
import express from 'express';
import { tool } from './db.js';

const app = express();
const CODES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => CODES[c]);

app.get('/tools/1', (req, res) => {
  const name = escapeHtml(tool.name);
  res.send(`<h1>${name}</h1><img src="/drill.svg" alt="${name}">
<a id="similar" href="/tools?q=${name}">Similar tools</a>
<script type="application/json" id="data">${JSON.stringify(tool).replaceAll('<', '\\u003c')}</script>`);
});

app.listen(3000);
== wrong server.js | entity encoding the JSON, which changes the data the script receives
import express from 'express';
import { tool } from './db.js';

const app = express();
const CODES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => CODES[c]);

app.get('/tools/1', (req, res) => {
  const name = escapeHtml(tool.name);
  res.send(`<h1>${name}</h1><img src="/drill.svg" alt="${name}">
<a id="similar" href="/tools?q=${encodeURIComponent(tool.name)}">Similar tools</a>
<script type="application/json" id="data">${escapeHtml(JSON.stringify(tool))}</script>`);
});

app.listen(3000);
== tests
const page = async () => new DOMParser().parseFromString((await api.get('/tools/1')).text, 'text/html');
const name = 'Drill "Pro" <18V> & case';

test('the heading and alt text show the exact name', async () => {
  const doc = await page();
  expect(doc.querySelector('h1').textContent).toBe(name);
  expect(doc.querySelector('img').getAttribute('alt')).toBe(name);
});
test('a javascript: website gets no link', async () => {
  const links = [...(await page()).querySelectorAll('a')];
  expect(links.filter((a) => /^\s*javascript:/i.test(a.getAttribute('href') ?? ''))).toHaveLength(0);
});
test('similar tools searches for the whole name', async () => {
  const href = (await page()).querySelector('#similar').getAttribute('href');
  expect(new URL(href, 'http://localhost:3000').searchParams.get('q')).toBe(name);
});
test('the script data parses back to the same tool', async () => {
  const doc = await page();
  expect(JSON.parse(doc.querySelector('#data').textContent)).toEqual(load('db.js').tool);
});
test('nothing from the data becomes an element of its own', async () => {
  const doc = await page();
  expect(doc.querySelectorAll('img')).toHaveLength(1);
  expect(doc.querySelectorAll('script')).toHaveLength(1);
});
== hint
Write one `escapeHtml` and use it for the heading and the `alt`. The other two places need something else.
== hint
`encodeURIComponent(tool.name)` for the query value. `URL.canParse` and `.protocol` for the website.
== hint
The script needs `JSON.stringify(tool).replaceAll('<', '\\u003c')` and no entity encoding.
== why
One value, four treatments. That's why one `escape()` applied on the way into the database can't work: it would be right for at most one of these places.
@end

## Make escaping the default

Remembering to call a function every time fails sooner or later. Template tools turn it round: everything is escaped unless you say otherwise. A **tagged template** can do that in a few lines. When you write `` tag`a ${x} b` ``, JavaScript calls `tag(strings, x)`, where `strings` is `['a ', ' b']`.

@code js An html tag with a safe link
Write two functions.

- `html` is a template tag. It escapes `& < > " '` in every value, except values made by `html` itself. An array is handled item by item and joined with nothing. It returns an object whose `toString()` gives the markup.
- `link(url)` returns `url` if it starts with `http:`, `https:` or a single `/`, and `'#'` otherwise. Use `new URL(url, 'https://toolshed.example')` to read the scheme. A path such as `//other.example` leaves the site and gives `'#'`.
== starter
function html(strings, ...values) {
  return strings.reduce((out, s, i) => out + values[i - 1] + s);
}

function link(url) {
  return url;
}
== solution
const CODES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

class Safe {
  constructor(text) { this.text = text; }
  toString() { return this.text; }
}

function part(v) {
  if (Array.isArray(v)) return v.map(part).join('');
  if (v instanceof Safe) return v.text;
  return String(v).replace(/[&<>"']/g, (c) => CODES[c]);
}

function html(strings, ...values) {
  return new Safe(strings.reduce((out, s, i) => out + part(values[i - 1]) + s));
}

function link(url) {
  const base = 'https://toolshed.example';
  if (!URL.canParse(url, base)) return '#';
  const full = new URL(url, base);
  if (!['http:', 'https:'].includes(full.protocol)) return '#';
  if (/^https?:/i.test(url)) return url;
  return url.startsWith('/') && full.origin === base ? url : '#';
}
== tests
check("values are escaped", String(html`<p>${'<b a="1">'}</p>`), "<p>&lt;b a=&quot;1&quot;&gt;</p>");
check("nested html is not escaped twice", String(html`<ul>${html`<li>${'a&b'}</li>`}</ul>`), "<ul><li>a&amp;b</li></ul>");
check("arrays are joined", String(html`<ul>${['<x>', 'y'].map((t) => html`<li>${t}</li>`)}</ul>`), "<ul><li>&lt;x&gt;</li><li>y</li></ul>");
check("plain strings in arrays are escaped", String(html`${['<i>']}`), "&lt;i&gt;");
check("zero is shown", String(html`<td>${0}</td>`), "<td>0</td>");
check("an object that only looks safe is escaped", String(html`${{ text: '<i>', toString: () => '<i>' }}`), "&lt;i&gt;");
check("web address kept", link("https://lena.example/a"), "https://lena.example/a");
check("own path kept", link("/tools?q=saw"), "/tools?q=saw");
check("script address refused", link(" JavaScript:hi()"), "#");
check("another site without a scheme refused", link("//other.example/x"), "#");
check("backslash spelling refused", link("/\\other.example"), "#");
== wrong
function html(strings, ...values) {
  const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  return strings.reduce((out, s, i) => out + esc(values[i - 1]) + s);
}
function link(url) {
  return /^(https?:|\/(?!\/))/.test(url) ? url : '#';
}
== wrong
class Safe { constructor(t) { this.t = t; } toString() { return this.t; } }
const part = (v) => Array.isArray(v) ? v.map(part).join('') : v instanceof Safe ? v.t : String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
function html(strings, ...values) {
  return new Safe(strings.reduce((out, s, i) => out + part(values[i - 1]) + s));
}
function link(url) {
  return url.startsWith('javascript:') ? '#' : url;
}
== hint
`html` needs a way to recognise its own results. A small class and `instanceof` does it, and outside data can't fake it.
== hint
Write a helper `part(v)` with three cases: array, your class, anything else.
== hint
For `link`, check `new URL(url, base).protocol` first. Then, for a value that doesn't start with `http`, require it to start with `/` and to have the base's origin.
== why
The class is the important idea: "already safe" is a fact about how a value was made, so it can't be a property anyone can set, and it can't be guessed from the text. The URL parser also treats `\` like `/` in web addresses, which is why comparing origins beats reading the first characters yourself.
@end

This tag escapes for text and quoted attributes. It can't know that you put a gap inside `onclick`, `<script>` or an unquoted value, so the rule table still applies to your template.

@quiz A form handler runs `name = escapeHtml(name)` before saving, "so it's safe everywhere". What's the problem?
- None, as long as every page is HTML | A page also holds URLs and scripts, and entity encoding is wrong or useless there.
+ It fixes one context at the wrong time, and damages the stored name | Right. Emails and JSON would show `&amp;`, and a template that escapes would encode it twice.
- It should use `encodeURIComponent` when saving instead | That's another single context. No encoding chosen at saving time fits them all.
@end

@ask
? Do I need to escape numbers?
A value that is really a number holds no special characters. The catch is "really": a value from a request is a string until you convert it, so escaping by default is the safer habit.
? What about styles, such as a colour a user picks?
Set one property from your script, `el.style.color = chosen`, after checking `chosen` against your own list or a strict pattern. Don't paste it into a `<style>` block.
? Does a framework handle all this?
It handles text and most attribute values. URLs from data, raw HTML features and JSON you write into a page yourself are still your job.
@end

@card Why must attribute values be quoted? :: An unquoted value ends at a space, so data can add attributes even with entities encoded.
@card Why doesn't HTML escaping protect an <code>onclick</code> value? :: The HTML parser decodes the entities before the code is run.
@card How do you put JSON inside a <code>script</code> element? :: Stringify, then write every <code>&lt;</code> as <code>\u003c</code>.
@card What decides which encoding to use? :: The context the value lands in, so encode when you output it.
