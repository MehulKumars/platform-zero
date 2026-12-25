---
title: What happens when you open a page
goal: Trace the path from a typed address to a page on screen.
min: 20
---
A friend messages you: "The bakery's site is broken. The photo of the bread is gone." The words and the prices are all there. Before you can say what went wrong, you need to know where a page comes from.

@quiz You open the bakery's page and see text, colours and one photo. What did your computer receive?
- One finished picture of the page, drawn by the bakery's computer | It can feel that way, but then you couldn't select the text or make it bigger. Your computer gets the ingredients and draws the page itself.
+ Several separate files, which your computer puts together | Right. The text is one file, the look is usually another, and each photo is another.
- The bakery's whole website, of which you're shown one page | That would mean downloading every page and photo before seeing the first one. Only what this page needs is sent.

@end

## Two programs, asking and answering

A web page is made of **files**: named pieces of data, like the documents on your own computer. They're kept on a **server**, which is a program on another computer that waits for questions and answers them. The computer it runs on is often called a server too.

Your **browser** (Chrome, Firefox, Safari and the rest) is the program that does the asking. It asks for a file, gets an answer, and draws what it got. Each question is called a **request** and each answer a **response**.

Three kinds of file make most pages, and each has its own job:

| File | Its job | On the bakery page |
|---|---|---|
| HTML | says what things **are** | this is a heading, this is a list of breads |
| CSS | says how they **look** | brown headings, two columns |
| JavaScript | says what **happens** | the basket total changes when you add a loaf |

This course is about the first two.

## Every file has an address

To ask for a file, the browser has to say which one. The address of a file is its **URL**, the text in the bar at the top of the browser.

@walk text Reading one address
The bakery's lunch menu, taken apart from left to right.
== code
https://bakery.example:443/menu/today.html?lang=en#bread
== step
| part = https
The **scheme**, before `://`. It says how to talk. `https` means the web's question-and-answer language, HTTP, sent through an encrypted connection, so that nobody on the way can read or change it.
== step
| part = bakery.example
The **host**: the name of the computer to ask.
== step
| part = 443
The **port**, a number that picks one program on that computer. Each scheme has a usual one, 443 for `https` and 80 for `http`, so you nearly always leave it out.
== step
| part = /menu/today.html
The **path**: which thing on that server you want. Here, a file called `today.html` in a folder called `menu`.
== step
| part = ?lang=en
The **query**, after `?`. Extra details for the server, written as `name=value`. Here: English, please.
== step
| part = #bread
| ask: Which part does the browser keep to itself? :: #bread | ?lang=en | /menu/today.html
The **fragment**, after `#`. It names a place inside the page, to scroll to. It's never sent to the server, because the browser does the scrolling after the file has arrived.
@end

@sort Which part of an address is each piece?
== buckets
Host
Path
Query
Fragment
== items
2 /rooms/attic.html | It starts with a slash and says which thing on the server.
1 stay.hillfarm.example | The name of the computer, right after the `://`.
4 #parking | A place inside the page. The server never hears about it.
3 ?nights=2&guests=3 | Details after a `?`, with `&` between them.
1 library.example | A host again. It has no slash in it.
2 /events | A path doesn't have to end in a file name. The server decides what it means.
== why
Read an address from the left: scheme, `://`, host, then the first `/` starts the path, `?` starts the query and `#` starts the fragment.
@end

Your browser can do this splitting for you. The next program is JavaScript, which you haven't learned. You only need to know that `console.log(...)` prints a value, and that `new URL(...)` takes an address apart into named pieces.

@predict js What gets printed?
const address = new URL('https://trains.example/times/north.html?day=friday#platform');

console.log(address.host);
console.log(address.pathname);
console.log(address.search);
console.log(address.hash);
== output
trains.example
/times/north.html
?day=friday
#platform
== why
`search` is the query, with its `?`. `hash` is the fragment, with its `#`. `pathname` starts at the first slash after the host and stops before the `?`.
@end

## From Enter to a page

You type an address and press Enter. Here is what happens, in order.

@rule From an address to a page
1. **Find the computer.** Computers reach each other by number, called an **IP address**, such as `203.0.113.7`. The browser asks the **DNS**, the internet's directory of names, which number belongs to the host.
2. **Connect** to that number, on the port.
3. **Secure it** (for `https`). The server shows a **certificate**, a signed proof that it really is this host, and the two agree how to encrypt what follows.
4. **Send a request.** It holds a **method** (`GET` means "give me this"), the path and query, and some **headers**, which are labelled notes such as which languages you read.
5. **Receive a response.** It holds a **status code** saying how it went, headers, and a **body**, which is the file itself.
6. **Read the HTML.** Where it mentions other files (stylesheets, pictures, scripts), request each of those as well.
7. **Draw the page.**
@end

Three status codes will carry you a long way: **200** means fine, here it is. **404** means there's nothing at that path. **500** means the server itself failed while trying to answer.

The response also has a header called `content-type`, such as `text/html` or `image/jpeg`. It says what the body is, so the browser knows whether to read it as a page or show it as a picture.

@order js Put the story of one visit in order. Two lines don't belong.
== lines
console.log('Ask DNS for the number of the host');
console.log('Connect and set up encryption');
console.log('Send a request for the page');
console.log('Receive the HTML');
console.log('Read it and request the files it mentions');
console.log('Draw the page');
== extra
console.log('Send the #fragment to the server');
console.log('Download the whole website');
== output
Ask DNS for the number of the host
Connect and set up encryption
Send a request for the page
Receive the HTML
Read it and request the files it mentions
Draw the page
== why
Each step needs the one before. You can't connect without a number, and the browser can't know which pictures to ask for until it has read the HTML that names them. A real browser starts drawing early and fills things in as they arrive.
@end

@walk http One page, three requests
The bakery's page uses one stylesheet and one photo.
== step
| row Requests: today.html
`GET /menu/today.html` goes first. Nothing else can, since the browser doesn't yet know what the page needs.
== step
| row Requests: today.html
| status = 200, text/html
The HTML arrives. Reading it, the browser meets one line that names `style.css` and another that names `bread.jpg`.
== step
| row Requests: today.html | style.css | bread.jpg
| ask: How many requests has this page caused in total? :: 3 | 1 | 2
It asks for both. Each file is a separate request with its own response.
== step
| status = style.css 200, bread.jpg 404
The stylesheet arrives. The photo doesn't: nothing lives at that path. The page still shows, with its text and colours and a gap where the bread should be.
@end

That's your friend's "broken" site. The server is working, since it sent the HTML. One request out of three failed.

## Watch requests happen

Every browser has **developer tools** with a **Network** panel that lists the requests a page makes. The preview here has a small one. It lists the requests made by scripts, and form sends, which you'll meet later. A real browser also lists the stylesheets and pictures.

@demo html Four requests
Open the **Network** tab under the preview. In `index.html`, the text in quotes after `data-file=` is the path of the file that should fill that spot. Change `/soup.txt` to `/lunch.txt` and watch the status change. `server.js` is a tiny server and `loader.js` asks it for each file. You don't need to read either of them.
== file index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Canteen board</title>
  </head>
  <body>
    <h1>Today</h1>
    <p data-file="/soup.txt"></p>
    <p data-file="/bread.txt"></p>
    <p data-file="/drinks.txt"></p>
    <p data-file="/cake.txt"></p>
    <script src="loader.js"></script>
  </body>
</html>
== file loader.js
for (const place of document.querySelectorAll('[data-file]')) {
  fetch(place.dataset.file).then(async (response) => {
    place.textContent = response.ok ? await response.text() : `${response.status}: ${place.dataset.file} is not there`;
  });
}
== file server.js
import { createServer } from 'node:http';

const files = {
  '/lunch.txt': 'Soup: leek and potato',
  '/bread.txt': 'Bread: rye',
  '/drinks.txt': 'Drinks: mint tea',
  '/cake.txt': 'Cake: plum',
};

createServer((request, response) => {
  const body = files[request.url];
  response.writeHead(body ? 200 : 404, { 'content-type': 'text/plain' });
  response.end(body ?? 'Not found');
}).listen(3000);
== tests
test('one request fails and the others arrive', async () => {
  await waitFor(() => expect($$('p')[0]).toHaveTextContent('404'));
  await waitFor(() => expect($$('p')[1]).toHaveTextContent('rye'));
  await waitFor(() => expect($$('p')[3]).toHaveTextContent('plum'));
});
== why
Four places on the page, four requests, four separate answers. One 404 left one gap and did no harm to the rest.
@end

@web html Find the missing files
The server has a folder `texts` with three files: `hours.txt`, `prices.txt` and `address.txt`. The page shows only one of them. Use the **Network** tab to see which requests get a 404, and correct their paths, the text in quotes after `data-file=` in `index.html`.
== file index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Bike repair</title>
  </head>
  <body>
    <h1>Bike repair</h1>
    <p data-file="/texts/Hours.txt"></p>
    <p data-file="/text/prices.txt"></p>
    <p data-file="/texts/address.txt"></p>
    <script src="loader.js"></script>
  </body>
</html>
== lock loader.js
for (const place of document.querySelectorAll('[data-file]')) {
  fetch(place.dataset.file).then(async (response) => {
    place.textContent = response.ok ? await response.text() : 'Missing';
  });
}
== lock server.js
import { createServer } from 'node:http';

const files = {
  '/texts/hours.txt': 'Open 8 to 17',
  '/texts/prices.txt': 'Puncture: 12',
  '/texts/address.txt': '4 Canal Street',
};

createServer((request, response) => {
  const body = files[request.url];
  response.writeHead(body ? 200 : 404, { 'content-type': 'text/plain' });
  response.end(body ?? 'Not found');
}).listen(3000);
== solve index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Bike repair</title>
  </head>
  <body>
    <h1>Bike repair</h1>
    <p data-file="/texts/hours.txt"></p>
    <p data-file="/texts/prices.txt"></p>
    <p data-file="/texts/address.txt"></p>
    <script src="loader.js"></script>
  </body>
</html>
== wrong index.html | fixing the folder name and not noticing that capital letters count
<!doctype html>
<html lang="en">
  <head><meta charset="utf-8"><title>Bike repair</title></head>
  <body>
    <h1>Bike repair</h1>
    <p data-file="/texts/Hours.txt"></p>
    <p data-file="/texts/prices.txt"></p>
    <p data-file="/texts/address.txt"></p>
    <script src="loader.js"></script>
  </body>
</html>
== tests
test('the opening hours arrive', async () => {
  await waitFor(() => expect(document.body).toHaveTextContent('Open 8 to 17'));
});
test('the prices arrive', async () => {
  await waitFor(() => expect(document.body).toHaveTextContent('Puncture: 12'));
});
test('nothing on the page is missing', async () => {
  await waitFor(() => expect(document.body).toHaveTextContent('4 Canal Street'));
  await waitFor(() => expect(document.body).toHaveTextContent('Puncture: 12'));
  await waitFor(() => expect(document.body).toHaveTextContent('Open 8 to 17'));
  expect(document.querySelector('h1').parentElement).not.toHaveTextContent('Missing');
});
== hint
Open the Network tab. The lines with 404 show exactly which path was asked for.
== hint
Compare each failing path with the real folder and file names, one letter at a time. Capitals matter.
== why
A server matches the path it's given. `Hours.txt` and `hours.txt` are two different names to it, even if your own computer treats them as one.
@end

## The web and the internet

People use the two words for the same thing, but they aren't. The **internet** is the worldwide network that carries data between computers. The **web** is one thing that runs on it: pages, addresses and HTTP. Email, video calls and online games use the internet too.

You can also meet a page with no web involved. Double-click an HTML file on your own computer and the browser reads it straight from the disk. The bar shows an address starting with `file://`. There's no server, no request across a network, and no status code.

@why Why it works this way
The web grew out of a need to link documents that lived on different people's computers. So every file got an address that works from anywhere, and the conversation was kept very plain: one request, one response. Any computer can join by following it, and a page can borrow a picture from a server on the other side of the world.

The price is that a page arrives in pieces, over a connection that can be slow, and any piece can fail on its own.
@end

@open A friend says "the shop's site is down", but when you look, the text is all there and only the pictures are missing. What would you check, and in what order?
== model
The site isn't down: the server answered the request for the page, because the text arrived. So I'd open the Network panel, reload, and look at the picture requests. A 404 means the path in the HTML doesn't match where the file is, perhaps a typo, a capital letter or a file that was never uploaded. A 500 means the server failed while fetching it. If the requests go to another host, that host might be unreachable while the shop's own server is fine. If it works for me and not for my friend, I'd ask about their connection and whether something on their side blocks pictures.
== rubric
- Says the server is at least partly working, since the HTML arrived
- Looks at the picture requests separately, with their status codes
- Gives at least one concrete cause for a 404, such as a wrong name or folder
@end

@deep What the plain picture leaves out
The browser remembers files and DNS answers for a while, which is called **caching**, so a second visit can skip steps. It reuses a connection for many requests and sends several at once. It also doesn't wait for the whole HTML before reading it: it starts on the first part and asks for files as it meets them.

Newer versions of HTTP (2 and 3) pack the request and response into a compact form instead of readable lines. Method, path, status and headers mean the same as before.
@end

@ask
? Do I need a server to learn HTML?
No. You can write a file and open it from your disk. You need a server when other people should reach your page.
? What is `www`?
Part of some host names. `www.example.com` and `example.com` are two names, and a site's owner usually points both at the same pages.
? Does the padlock mean a site is safe?
It means the connection is encrypted and the certificate matches the host in the address bar. A dishonest site can have both, so read the host name.
@end

@card Which part of a URL is never sent to the server? :: The fragment, everything from <code>#</code> on. The browser uses it to scroll.
@card What does the DNS do? :: It turns a host name into the IP address that the browser connects to.
@card What do the status codes 200, 404 and 500 mean? :: Here it is. Nothing at that path. The server failed.
@card A page shows its text but not its photo. What does that tell you? :: Files are requested one by one. The HTML arrived, and the photo's own request failed.
