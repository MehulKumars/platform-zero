---
title: Safety in the browser
goal: Stop other people's text and other people's sites from acting as your page.
min: 16
needs: dom/page-as-tree, dom/network, dom/storage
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

The first defence is to treat data as data: `textContent`, `append` and `setAttribute` on harmless attributes. One trap remains. A link's address can be code too: `javascript:...` runs when clicked.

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

If users are allowed some formatting, you can't escape it all. **Sanitise** it with a maintained library: `el.innerHTML = DOMPurify.sanitize(html)`. A built-in `setHTML` exists in some browsers but not all yet.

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

A **Content Security Policy** is a header from your server listing what the page may load and run.

```
Content-Security-Policy: script-src 'self'; object-src 'none'; base-uri 'none'
```

@quiz With this policy, what happens to the image comment from the demo?
+ The image tag appears, but the browser refuses to run its `onerror` | Right. Inline code isn't allowed. It's a backstop for the day your own code slips.
- The comment is removed from the page | A policy limits loading and running. It doesn't edit content.
- Nothing changes | Inline handlers count as inline script, which this blocks.

@end

## Other sites

An **origin** is scheme, host and port. A page may send plain requests, such as a form post, to other origins, but may not read the answers unless that server allows it with `Access-Control-Allow-Origin`. That rule, and the header, are what people call **CORS**.

Because requests can be sent, another site can submit a form to yours, and cookies may ride along. That's **cross-site request forgery**, CSRF. Set cookies with `SameSite=Lax` or `Strict`, never change data on a `GET`, and have the server check where a request came from or require a token.

@quiz Your page at `app.example` can't read `api.other.example`. Who can fix that?
- You, with a header on your request | A page can't grant itself access.
+ Whoever runs the other server, by allowing your origin | Right. Or your own server fetches it, since CORS is a rule that browsers apply to pages.
- You, with `mode: 'no-cors'` | The request goes out, but the answer is sealed: no status, no body.

@end

Two last habits. A script from someone else can do anything your own can, so include few, and pin a fixed file with its hash in `integrity`. Links with `target="_blank"` no longer give the new tab control of yours in current browsers. `rel="noreferrer"` also hides where the visitor came from.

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

@ask
? Is my React or Vue app safe from XSS?
From the common kind, since they escape text. The escape hatches, `dangerouslySetInnerHTML` and `v-html`, aren't, and neither is a `javascript:` address from data in Vue. Treat both with care.
? Does CORS protect my API?
No. It only limits what browsers let other pages read. Anyone can call your API from a script, so it needs its own sign-in and permission checks.
@end

@card What's cross-site scripting? :: Someone else's text being run as code in your page.
@card What does CORS control? :: Whether a page may read a response from another origin. The server grants it.
@card Name two defences against CSRF. :: `SameSite` cookies, and a server-side check of a token or of where the request came from.
