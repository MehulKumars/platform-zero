---
title: Why one escape function isn't enough
goal: Choose the right encoding for the place a value lands in a page.
min: 20
v: 2
needs: sec/xss
---
A Toolshed page puts a tool's name into a form field. The developer has been careful: every name goes through `escapeHtml`, which swaps the characters `& < > " '` for their codes.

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

The escaping was right for text between tags. This value landed somewhere else, inside a tag, where the rules differ. The place a value lands is its **context**.

@pic One value, four places it can land
<svg viewBox="0 0 460 252">
  <rect class="mark" x="10" y="104" width="100" height="48" rx="8"/>
  <text x="60" y="133">a value</text>
  <path d="M114 128h38M152 128V35h24M152 128V97h24M152 128v31h24M152 128v93h24"/>
  <rect class="box" x="182" y="14" width="268" height="42" rx="8"/>
  <text x="316" y="40">text between tags</text>
  <rect class="box" x="182" y="76" width="268" height="42" rx="8"/>
  <text x="316" y="102">inside an attribute</text>
  <rect class="box" x="182" y="138" width="268" height="42" rx="8"/>
  <text x="316" y="164">inside an address</text>
  <rect class="box" x="182" y="200" width="268" height="42" rx="8"/>
  <text x="316" y="226">inside a script</text>
</svg>
== alt
One value with four arrows: to text between tags, to an attribute, to an address and to a script.
@end

@word ~context, contexts :: The place a value lands in a page, such as between two tags or inside an attribute. Each has its own rules.

## Quotes hold an attribute together

The same value behaves very differently with quotes around it. Step through both lines.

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

So an attribute value needs both things: quotes in your template **and** escaping of the data. Either one alone leaves a way out.

@anatomy html A safe attribute has two halves
<input value="Drill &quot;Pro&quot;">
== part "Drill :: Your quote | You write it in the template. It says where the value starts.
== part &quot;Pro :: The data's quote | Escaped, so it can't end the value.
@end

A code such as `&quot;` is called an **entity**. The browser shows it as the character and never treats it as markup.

@word entity, entities :: HTML's way of writing a character as a code, such as `&lt;` for `<`.

## Every place has its own parser

A page is read by several parsers, and a parser is the part of the browser that reads text and works out what it means.

@flow Who reads what
== between HTML parser | URL parser | JavaScript parser
== steps
1 . builds elements from tags
1 > 2 hands over an `href` or `src`
1 > 3 hands over a script
== note
CSS has a parser of its own too.
@end

Each one has its own special characters. So each place needs its own method.

### Which method goes where

@rule Where the value lands decides what you do
| Context | Method |
|---|---|
| Text between tags | Encode `&` `<` `>` `"` `'` as entities, `&` first |
| Attribute value | The same, and always quote the value |
| One part of a URL, such as a search word | `encodeURIComponent`, in a double-quoted attribute (it leaves `'` alone) |
| A whole URL from outside | Parse it, allow only `http:` and `https:`, then encode as an attribute |
| Data for your script | A `data-` attribute or a JSON block. Don't build code from it |
| A style | Set one property you named, with a value from your list |

Never put outside data in a tag name, an attribute name, an `onclick` or other handler, an HTML comment or a `<style>` block. Escaping can't make those safe.
@end

`encodeURIComponent` writes characters such as `&`, `?` and spaces as `%` codes, so they stay part of one value in an address.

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

## A handler is read twice

An `onclick` attribute looks like any other attribute. It isn't, because two parsers read it, one after the other.

@pic What happens to an escaped quote
<svg viewBox="0 0 460 262">
  <text class="soft" x="230" y="22">in your HTML</text>
  <rect class="box" x="80" y="32" width="300" height="40" rx="8"/>
  <text class="code" x="230" y="57">greet('D&amp;#39;Arcy')</text>
  <path d="M230 78v34"/>
  <path class="solid" d="M223 110l7 10 7-10z"/>
  <text class="soft start" x="246" y="100">HTML decodes</text>
  <rect class="bad" x="80" y="124" width="300" height="40" rx="8"/>
  <text class="code" x="230" y="149">greet('D'Arcy')</text>
  <path d="M230 170v34"/>
  <path class="solid" d="M223 202l7 10 7-10z"/>
  <text class="soft start" x="246" y="192">JavaScript reads</text>
  <rect class="box" x="80" y="216" width="300" height="40" rx="8"/>
  <text x="230" y="241">the string ends after D</text>
</svg>
== alt
The HTML parser turns the entity back into a quote mark before JavaScript reads the code, so the quote ends the string early.
@end

The HTML parser decodes entities **first**. JavaScript receives the raw quote, and your escaping has done nothing.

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

The fix is to keep code and data apart: the name goes in a `data-` attribute, and your own script file reads it.

## JSON inside a script

A server often hands data to the page's script by writing it into the HTML.

```html
<script type="application/json" id="data">{"note":"..."}</script>
```

A `script` element with this type isn't run. Your code reads its text and calls `JSON.parse`. But the data sits inside HTML first.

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

`JSON.stringify` makes valid JSON and knows nothing about HTML. Now watch the HTML parser read that output.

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

## One page, four places

Now all of it on one page. The value is the same tool record every time.

@pic The tool page you're about to fix
<svg viewBox="0 0 460 222">
  <rect class="dash" x="10" y="10" width="440" height="202" rx="12"/>
  <rect class="box" x="28" y="28" width="196" height="76" rx="8"/>
  <text x="126" y="60">heading</text>
  <text class="soft" x="126" y="86">entities</text>
  <rect class="box" x="236" y="28" width="196" height="76" rx="8"/>
  <text x="334" y="60">picture's alt</text>
  <text class="soft" x="334" y="86">quotes, entities</text>
  <rect class="box" x="28" y="118" width="196" height="76" rx="8"/>
  <text x="126" y="150">two links</text>
  <text class="soft" x="126" y="176">URL rules</text>
  <rect class="box" x="236" y="118" width="196" height="76" rx="8"/>
  <text x="334" y="150">JSON block</text>
  <text class="soft" x="334" y="176">no &lt; inside</text>
</svg>
== alt
A page with four places: a heading, a picture's alt text, two links and a JSON block, each with its own method.
@end

The server code below uses `URL.canParse(text)`, which says whether a string is a full address. A parsed address has a `protocol`, such as `https:`.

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

@deep Letting the template remember
Calling an escape function by hand fails sooner or later. Template tools turn it round: every value is escaped unless you say otherwise, like the `html` tag in the last lesson. That tag covers text and quoted attributes only. It can't tell that you put a gap inside `onclick`, `<script>` or an unquoted value, so the table above still applies to your template.
@end

@ask
? Why not escape everything once, when it's saved?
No single encoding fits every context. Entity encoding is wrong in a URL and in a script, it shows up as `&amp;` in an email, and a template that escapes would encode it twice. Store what was written and encode when you output it.
? Do I need to escape numbers?
A real number holds no special characters. A value from a request is a string until you convert it, so escaping by default is the safer habit.
? What about a colour a user picks?
Set one property from your script, `el.style.color = chosen`, after checking `chosen` against your own list. Don't paste it into a `<style>` block.
? Does a framework handle all this?
It handles text and most attribute values. URLs from data, raw HTML features and JSON you write into a page yourself are still your job.
@end

@card Why must attribute values be quoted? :: An unquoted value ends at a space, so data can add attributes even with entities encoded.
@card Why doesn't HTML escaping protect an <code>onclick</code> value? :: The HTML parser decodes the entities before the code is run.
@card How do you put JSON inside a <code>script</code> element? :: Stringify, then write every <code>&lt;</code> as <code>\u003c</code>.
@card What decides which encoding to use? :: The context the value lands in, so encode when you output it.
