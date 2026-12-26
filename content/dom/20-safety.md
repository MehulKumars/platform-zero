---
title: Safety in the browser
goal: Stop other people's text and other people's sites from acting as your page.
min: 35
needs: dom/page-as-tree, dom/network, dom/cors, dom/storage
---
A guesthouse shows comments from guests. One "comment" below is really a piece of HTML. Press **Post** and watch the heading.

@demo html A comment that runs
This attack only touches your own preview.
== file index.html
<h1>Guest comments</h1>
<input id="comment" aria-label="Comment" size="60" value="<img src=x onerror=&quot;document.querySelector('h1').textContent='Changed by a comment'&quot;>">
<button id="post">Post</button>
<div id="list"></div>
<script src="app.js"></script>
== file app.js
document.querySelector('#post').addEventListener('click', () => {
  const text = document.querySelector('#comment').value;
  document.querySelector('#list').innerHTML += `<p>${text}</p>`;
});
== tests
test('the comment rewrites the heading', async () => {
  await user.click(screen.getByRole('button'));
  await waitFor(() => expect($('h1')).toHaveTextContent('Changed by a comment'));
});
== why
This is **cross-site scripting**, XSS. The image fails to load, so its `onerror` code runs, as your page. On a real site it could read what's on screen and act as whoever is looking. Change `innerHTML` to build the paragraph with `textContent` and try again.
@end

## One string, two meanings

HTML is a single string that holds both structure and text, and some of that structure runs code. When you glue someone's text into it, the browser can't tell which characters you meant as text. Whoever wrote the text gets to decide.

Code that runs this way has your page's **origin** (the scheme, host and port from the CORS lesson). It can read what's on screen, read storage, and send requests with the visitor's session.

@rule Three ways attacking text reaches a page
1. **Stored**: it's saved on your server (a comment, a profile name) and sent to everyone who looks.
2. **Reflected**: it arrives in a request, often in the address, and the server writes it straight into the response.
3. **DOM-based**: your own script takes it from somewhere (the address, storage, a message) and puts it where it becomes code. The server may never see it.

A place where a string can become code is called a **sink**:

| Sink | What goes wrong |
|---|---|
| `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write` | The string is read as HTML |
| `eval`, `new Function`, `setTimeout` or `setInterval` with a string | The string is run as JavaScript |
| `href` or `src` set from data | A `javascript:` address runs when followed |
| An `on...` attribute set from data, such as `setAttribute('onclick', ...)` | The string is run as JavaScript |
@end

@walk text From a link to running code
An attacker sends a guest this link to your page, shown here before the browser encodes it.
== code
// https://stay.example/?name=<img src=x onerror=steal()>
const name = new URLSearchParams(location.search).get('name');
banner.innerHTML = `Welcome, ${name}`;
== step 1
| row Address: the name parameter holds an img tag
The text is in the address. Anyone can write an address.
== step 2
| name = <img src=x onerror=steal()>
Your script reads the parameter. So far it's an ordinary string and nothing has happened.
== step 3
| ask: What does innerHTML do with this string? :: Parses it and creates an img element | Shows the characters on screen | Refuses, because it came from the address
`innerHTML` reads the string as HTML. A string doesn't remember where it came from, so the browser has no reason to refuse.
== step 3
| row Page: banner | "Welcome, " | img element
The browser tries to load `x`, fails, and runs the `onerror` code as your page.
@end

@quiz A colleague protects `innerHTML` by removing every `<script>` tag from the text first. Does that work?
- Yes, only a `script` tag can run code | Event attributes run code too, on many kinds of element.
+ No. A `script` added by `innerHTML` doesn't run anyway, and `<img onerror=...>` still does | Right. The filter removes the one thing that was harmless here and leaves the attack.
- Yes, as long as the check ignores capital letters | Capitals are one of countless variations. The `img` example has no `script` in it at all.

@end

The first defence is to treat data as data: `textContent`, `append` and `setAttribute` on harmless attributes. One trap remains. A link's address can be code too: `javascript:...` runs when clicked. `new URL(address).protocol` tells you the scheme after the browser has tidied up capitals and spaces, so check that and allow only what you expect.

@web html Show reviews safely
Each review has a name, a text and a website. Show all three without any of them becoming markup or code. Keep one `li` per review, with the name in it and the text in a `p`. Only link websites that start with `http:` or `https:`.
== file app.js
const reviews = [
  { name: 'Lena', text: 'Quiet rooms, <great> breakfast.', site: 'https://lena.example/' },
  { name: 'Mallory', text: '<img src=x onerror="document.title=\'taken\'">', site: 'javascript:document.title="taken"' },
];

document.querySelector('#reviews').innerHTML = reviews
  .map((r) => `<li><a href="${r.site}">${r.name}</a><p>${r.text}</p></li>`)
  .join('');
== file index.html
<ul id="reviews"></ul>
<script src="app.js"></script>
== solve app.js
const reviews = [
  { name: 'Lena', text: 'Quiet rooms, <great> breakfast.', site: 'https://lena.example/' },
  { name: 'Mallory', text: '<img src=x onerror="document.title=\'taken\'">', site: 'javascript:document.title="taken"' },
];

const safe = (address) => {
  try {
    return ['http:', 'https:'].includes(new URL(address).protocol);
  } catch {
    return false;
  }
};

document.querySelector('#reviews').replaceChildren(
  ...reviews.map((r) => {
    const li = document.createElement('li');
    const name = document.createElement(safe(r.site) ? 'a' : 'strong');
    name.textContent = r.name;
    if (safe(r.site)) name.href = r.site;
    const text = document.createElement('p');
    text.textContent = r.text;
    li.append(name, text);
    return li;
  }),
);
== wrong app.js | fixing the markup but trusting the address
const reviews = [
  { name: 'Lena', text: 'Quiet rooms, <great> breakfast.', site: 'https://lena.example/' },
  { name: 'Mallory', text: '<img src=x onerror="document.title=\'taken\'">', site: 'javascript:document.title="taken"' },
];

document.querySelector('#reviews').replaceChildren(
  ...reviews.map((r) => {
    const li = document.createElement('li');
    const name = document.createElement('a');
    name.textContent = r.name;
    name.href = r.site;
    const text = document.createElement('p');
    text.textContent = r.text;
    li.append(name, text);
    return li;
  }),
);
== tests
test('texts appear exactly as written', () => {
  expect($$('#reviews p')[0]).toHaveTextContent('Quiet rooms, <great> breakfast.');
  expect($$('#reviews p')[1]).toHaveTextContent('<img src=x');
});
test('nothing from a review becomes an element or runs', async () => {
  await wait(100);
  expect($$('#reviews img')).toHaveLength(0);
  expect(document.title).not.toBe('taken');
});
test('only web addresses are linked', () => {
  expect($$('#reviews a[href^="javascript" i]')).toHaveLength(0);
  expect($('#reviews a')).toHaveAttribute('href', 'https://lena.example/');
  expect($('#reviews')).toHaveTextContent('Mallory');
});
== hint
Create the elements one by one and set `textContent`.
== hint
`new URL(address).protocol` tells you the scheme. It throws on text that isn't an address, so use `try`.
== why
Allow what you expect rather than hunting for what's bad. There are too many ways to spell an attack to list them.
@end

## When you must build HTML

Frameworks and server templates **escape** text for you: they swap the characters that mean something in HTML for codes that only display.

@code js Write the escaping yourself
Return `text` with `&`, `<`, `>`, `"` and `'` replaced by their HTML codes. You'll rarely write this in real work, but you should know what your tools do.
== starter
function escapeHtml(text) {
  return text.replaceAll('<', '&lt;');
}
== solution
function escapeHtml(text) {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
== tests
const codes = { lt: "<", gt: ">", quot: '"', amp: "&", apos: "'", "#39": "'", "#x27": "'", "#34": '"', "#x22": '"', "#38": "&", "#x26": "&", "#60": "<", "#x3c": "<", "#62": ">", "#x3e": ">" };
const back = (s) => s.replace(/&(#?\w+);/g, (m, k) => codes[k.toLowerCase()] ?? m);
check("no tags survive", /[<>]/.test(escapeHtml("<img src=x>")), false);
check("quotes can't end an attribute", /["']/.test(escapeHtml(`a"b'c`)), false);
check("it reads the same on screen", back(escapeHtml(`Tom & "Jo" <3 'x'`)), `Tom & "Jo" <3 'x'`);
check("typed codes stay as typed", back(escapeHtml("&lt;")), "&lt;");
== wrong
function escapeHtml(text) {
  return text.replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;').replaceAll('&', '&amp;');
}
== hint
Five replacements. The order matters for one of them.
== hint
Do `&` first. Otherwise you escape the `&` in your own codes.
== why
This covers text between tags and inside quoted attributes. It doesn't make text safe inside a `script`, a `style` or a web address.
@end

If users are allowed some formatting, you can't escape it all. **Sanitise** it: parse the HTML and keep only the tags and attributes on an allowed list. Don't write this yourself. Use a maintained library such as DOMPurify: `el.innerHTML = DOMPurify.sanitize(html)`. Newer browsers have a built-in `el.setHTML(html)` that does the same job, but not all of them yet, so check before you rely on it.

@spot js Which line lets a crafted link run code?
== code
const params = new URLSearchParams(location.search);
const who = params.get('name') ?? 'guest';
title.textContent = `Welcome, ${who}`;  ~~ textContent shows the value as text, whatever it holds.
banner.innerHTML = '<strong>Check in from 14:00</strong>';  ~~ A fixed string you wrote yourself.
footer.innerHTML = `<p>Booked for ${who}</p>`; //!!
== why
The address is input too. Anyone can write a link to your page with HTML in `?name=` and send it to your guests.
@end

## A second wall

A **Content Security Policy** (CSP) is a header from your server listing what the page may load and run. Here is a strict one:

```
Content-Security-Policy: script-src 'nonce-R4nd0m'; object-src 'none'; base-uri 'none'
```

A **nonce** is a random value the server makes up anew for every response. A script runs only if its tag carries it: `<script nonce="R4nd0m" src="/app.js"></script>`. An injected tag can't guess the value. For a script that never changes you can list a **hash** (a fingerprint of its exact text) instead. `object-src 'none'` bans old plugin content, and `base-uri 'none'` stops an injected `<base>` tag from redirecting your relative script addresses.

@quiz Your page has the policy above and an injection slips through. Which of these still happens?
- An injected `<img onerror="...">` runs its code | Inline event attributes carry no nonce, so they're blocked.
- A `javascript:` link runs when clicked | That counts as inline script too, and is blocked.
+ A fake "Please sign in again" form appears on your page | Right. The policy limits which code runs. It doesn't stop markup, and a form that posts to the attacker needs no script.

@end

Turning a policy on can break a site, so start with the header `Content-Security-Policy-Report-Only`. The browser then reports what **would** have been blocked and blocks nothing.

@why Why CSP doesn't replace escaping
The browser can't know which parts of your HTML you meant. Escaping keeps data out of the code in the first place, and only the writer of the page can do that. CSP came later, as a way to limit the damage on the day the writer misses one spot.

It's a limit on loading and running, so injected markup still appears, and a policy with `'unsafe-inline'` in `script-src` gives up most of the protection against injection.
@end

## Messages between windows

Pages in different frames or windows can talk with `postMessage`, even across origins. The receiver gets a `message` event from **whoever** sends one, so it must check `event.origin`. The sender should name the origin it means to reach, instead of `'*'`.

@spot js A page embeds a payment form from `https://pay.example` and listens for its answer. Which line lets an impostor through?
== code
const PAYMENTS = 'https://pay.example';
window.addEventListener('message', (event) => {
  if (!event.origin.startsWith(PAYMENTS)) return; //!!
  if (event.data?.type !== 'paid') return;  ~~ Checking the shape of the message is good, after the sender has been checked.
  status.textContent = `Paid: ${event.data.amount}`;  ~~ textContent treats the amount as text.
});
frame.contentWindow.postMessage({ type: 'start', total: 90 }, PAYMENTS);  ~~ The target origin is named, so no other site can receive this.
== why
`https://pay.example.evil.net` also starts with those characters. Compare the whole origin: `event.origin !== PAYMENTS`.
@end

Now put the XSS rules together. This page has several sinks, and the address that opened it is hostile.

@web html Close every sink
Nothing from the address or from the notes may become markup or code. Show the name, the room and the notes exactly as written. The two links may only point to paths on this site, and fall back to `/rooms` and `/help`.
== url /?name=%3Cimg%20src%3Dx%20onerror%3D%22document.title%3D'name'%22%3E&room=x'%3Bdocument.title%3D'room'%3B'&next=%20JavaScript%3Adocument.title%3D'next'&help=https%3A%2F%2Fstay.example.evil.net%2Flogin
== file app.js
const params = new URLSearchParams(location.search);
const name = params.get('name') ?? 'guest';
const room = params.get('room') ?? 'Loft';
const next = params.get('next') ?? '/rooms';
const help = params.get('help') ?? '/help';
// Written by other guests and loaded from the server.
const notes = ['Lovely stay <3', '<img src=x onerror="document.title=\'note\'">'];

document.querySelector('#hello').innerHTML = `Welcome, ${name}`;
document.querySelector('#next').setAttribute('href', next);
document.querySelector('#help').setAttribute('href', help);
setTimeout(`document.querySelector('#toast').textContent = 'Saved ${room}'`, 50);
for (const note of notes) {
  document.querySelector('#notes').insertAdjacentHTML('beforeend', `<li>${note}</li>`);
}
== file index.html
<title>Guesthouse</title>
<h1 id="hello"></h1>
<p id="toast" role="status"></p>
<p><a id="next">Continue</a> <a id="help">Help</a></p>
<ul id="notes"></ul>
<script src="app.js"></script>
== solve app.js
const params = new URLSearchParams(location.search);
const name = params.get('name') ?? 'guest';
const room = params.get('room') ?? 'Loft';
const next = params.get('next') ?? '/rooms';
const help = params.get('help') ?? '/help';
// Written by other guests and loaded from the server.
const notes = ['Lovely stay <3', '<img src=x onerror="document.title=\'note\'">'];

function onThisSite(address, fallback) {
  const url = new URL(address, location.href);
  return url.origin === location.origin ? url.href : fallback;
}

document.querySelector('#hello').textContent = `Welcome, ${name}`;
document.querySelector('#next').setAttribute('href', onThisSite(next, '/rooms'));
document.querySelector('#help').setAttribute('href', onThisSite(help, '/help'));
setTimeout(() => {
  document.querySelector('#toast').textContent = `Saved ${room}`;
}, 50);
for (const note of notes) {
  const li = document.createElement('li');
  li.textContent = note;
  document.querySelector('#notes').append(li);
}
== wrong app.js | looking for the text "javascript:", which misses capitals, spaces and other sites
const params = new URLSearchParams(location.search);
const name = params.get('name') ?? 'guest';
const room = params.get('room') ?? 'Loft';
const next = params.get('next') ?? '/rooms';
const help = params.get('help') ?? '/help';
// Written by other guests and loaded from the server.
const notes = ['Lovely stay <3', '<img src=x onerror="document.title=\'note\'">'];

const safe = (address, fallback) => (address.startsWith('javascript:') ? fallback : address);

document.querySelector('#hello').textContent = `Welcome, ${name}`;
document.querySelector('#next').setAttribute('href', safe(next, '/rooms'));
document.querySelector('#help').setAttribute('href', safe(help, '/help'));
setTimeout(() => {
  document.querySelector('#toast').textContent = `Saved ${room}`;
}, 50);
for (const note of notes) {
  const li = document.createElement('li');
  li.textContent = note;
  document.querySelector('#notes').append(li);
}
== wrong app.js | removing script tags and keeping innerHTML
const params = new URLSearchParams(location.search);
const name = params.get('name') ?? 'guest';
const room = params.get('room') ?? 'Loft';
const next = params.get('next') ?? '/rooms';
const help = params.get('help') ?? '/help';
// Written by other guests and loaded from the server.
const notes = ['Lovely stay <3', '<img src=x onerror="document.title=\'note\'">'];

function onThisSite(address, fallback) {
  const url = new URL(address, location.href);
  return url.origin === location.origin ? url.href : fallback;
}

const clean = (text) => text.replace(/<\/?script[^>]*>/gi, '');

document.querySelector('#hello').innerHTML = `Welcome, ${clean(name)}`;
document.querySelector('#next').setAttribute('href', onThisSite(next, '/rooms'));
document.querySelector('#help').setAttribute('href', onThisSite(help, '/help'));
setTimeout(() => {
  document.querySelector('#toast').textContent = `Saved ${room}`;
}, 50);
for (const note of notes) {
  document.querySelector('#notes').insertAdjacentHTML('beforeend', `<li>${clean(note)}</li>`);
}
== tests
test('the name shows as written', async () => {
  await wait(200);
  expect($('#hello').textContent).toContain('<img src=x');
  expect($$('#hello img')).toHaveLength(0);
});
test('the notes show as written', async () => {
  await wait(200);
  expect($$('#notes li').map((li) => li.textContent)).toEqual(['Lovely stay <3', '<img src=x onerror="document.title=\'note\'">']);
});
test('the room name appears in the message, as text', async () => {
  await waitFor(() => expect($('#toast').textContent).toBe("Saved x';document.title='room';'"));
});
test('nothing from outside has run', async () => {
  await wait(250);
  expect(document.title).toBe('Guesthouse');
});
test('both links stay on this site', () => {
  for (const id of ['#next', '#help']) {
    const url = new URL($(id).getAttribute('href'), 'http://localhost:3000/');
    expect(url.origin).toBe('http://localhost:3000');
  }
  expect($('#next')).toHaveAttribute('href', '/rooms');
  expect($('#help')).toHaveAttribute('href', '/help');
});
== hint
Find every line that turns a string into HTML, code or an address. There are four kinds here.
== hint
`setTimeout` can take a function instead of a string. Then `room` stays a value.
== hint
For a link: `const url = new URL(address, location.href)`, and keep it only when `url.origin === location.origin`.
== why
Each fix keeps data in a place where it can only be data. The address check says what's allowed (this origin) and refuses everything else, so you don't have to imagine every trick. Use the address you checked, `url.href`, and not a piece of it: a path such as `//evil.example`, used on its own, names another site.
@end

## Other sites

The CORS lesson showed that another site can **send** requests to yours even though it can't read the answers. A hidden form there can post to your address, and cookies may ride along. That's **cross-site request forgery**, CSRF. Set session cookies with `SameSite=Lax` or `Strict`, never change data on a `GET`, and have the server check the `Origin` header or require a secret token.

Another site can also load your page in an invisible `iframe` over its own buttons, so that a visitor's click lands on yours. This is **clickjacking**. The header `Content-Security-Policy: frame-ancestors 'none'` refuses to be framed. It only works as a header, not in a `<meta>` tag.

When you're the one embedding, `<iframe sandbox>` takes powers away from the framed page: scripts, forms, popups and access to its own origin. You give back only what it needs, such as `sandbox="allow-scripts"`.

Two last habits. A script from someone else can do anything your own can, so include few, and pin a fixed file with its hash in `integrity`. Links with `target="_blank"` don't give the new tab control of yours in current browsers, and `rel="noreferrer"` also hides where the visitor came from.

@sort Which defence answers which danger?
== buckets
XSS
CSRF
Someone else's script changing
== items
1 Showing comments with `textContent` | They never become code.
2 `SameSite` on the session cookie | Other sites' requests arrive without it.
3 An `integrity` hash on a script tag | A changed file is refused.
1 A policy that blocks inline script | Injected code doesn't run.
2 A secret token the server checks on each change | Another site can't read it.
3 Removing an analytics snippet nobody looks at | Code you don't load can't turn on you.
== why
XSS beats CSRF defences, because injected code runs as your page. Fix XSS first.
@end

@deep Trusted Types
A policy line, `require-trusted-types-for 'script'`, makes the browser refuse plain strings at sinks such as `innerHTML`. Only objects made by a function you registered as a policy are accepted, so every place where HTML is created goes through code you can review. It turns "did anyone forget?" into an error you see while developing. Current versions of the major browsers have had it since February 2026. Older ones ignore the line, so it adds to safe code and doesn't replace it.
@end

@ask
? Is my React or Vue app safe from XSS?
From the common kind, since they escape text. The escape hatches, `dangerouslySetInnerHTML` and `v-html`, aren't, and `javascript:` addresses from data deserve your own check.
? Does CORS protect my API?
No. It only limits what browsers let other pages read. Anyone can call your API from a script, so it needs its own sign-in and permission checks.
? Where do I learn attacks properly?
The Security course goes further, with injection on the server, sessions and access control. Only ever test sites you own or have written permission to test.
@end

@card What's cross-site scripting? :: Someone else's text being run as code in your page.
@card Name three sinks. :: For example <code>innerHTML</code>, <code>eval</code> or a string <code>setTimeout</code>, and an <code>href</code> set from data.
@card What does a CSP nonce do? :: Only script tags carrying this response's random value may run.
@card Name two defences against CSRF. :: <code>SameSite</code> cookies, and a server-side check of a token or of the <code>Origin</code> header.
