---
title: What happens when you open a page
goal: Follow a page from its address to your screen, and tell what broke when it doesn't arrive.
min: 14
v: 2
---
You've written pages, and they appeared right beside your code. Everyone else's pages come from somewhere far away. You type an address, press Enter, and half a second later there's a page. This is what happened in between.

@flow Opening a page
== between Your browser | The café's server
== steps
1 > 2 Can I have the page `/menu.html`?
2 . finds the file `menu.html`
2 > 1 Here it is.
1 . reads the HTML and draws the page
@end

A **server** is a computer that's always on and has the files of a website. Your browser asks for a file, and the server sends it back. The asking is called a **request**, the answer a **response**.

@quiz Where does the page get drawn?
- On the server, which sends you a picture of it | The server only sends the file. Your browser reads the HTML and does the drawing.
+ In your browser, from the HTML it received | Right. That's why the same page can look different on a phone and on a laptop: each one draws it for itself.
- Halfway, by the internet connection | The connection carries the file. It doesn't look inside.

@end

## One page, many requests

The first answer is only the HTML. While reading it, the browser finds out what else it needs: a style sheet here, a picture there. It asks for each of them separately.

@flow The rest of the page
== between Your browser | The café's server
== steps
1 > 2 Can I have `/menu.html`?
2 > 1 Here it is.
1 . finds a `<link>` and an `<img>` in it
1 > 2 Can I have `/style.css`?
1 > 2 Can I have `/bread.jpg`?
2 > 1 Here's `bread.jpg`.
2 > 1 Here's `style.css`.
== note
The answers come back in any order. Whichever is ready first arrives first.
@end

That's why pictures sometimes pop in a moment after the text.

@word server, servers :: A computer that waits for requests and sends back files or other answers.
@word ~request, requests :: One question from a browser to a server: "can I have this file?"
@word ~response, responses :: The server's answer to one request.

@quiz A page has one style sheet and three pictures. How many requests does it take?
- 1 | That only brings the HTML. The browser finds the other files in it and asks for each one.
- 4 | You've counted the other files. The HTML itself had to be asked for as well.
+ 5 | Right. One for the HTML, one for the style sheet and three for the pictures.

@end

## What an address tells the browser

An address has a job: it says how to ask, who to ask, and what to ask for. The proper name for it is **URL**.

@anatomy text A URL, taken apart
https://corner-cafe.example/menu/bread.html
== part https :: How | The way the browser and the server talk, called **HTTPS**. The `s` means nobody on the way can read along.
== part corner-cafe.example :: Who | The name of the website. It's called the domain name.
== part /menu/bread.html :: What | Which file you'd like. It's called the path.
@end

@word URL, URLs :: The full address of one thing on the web, such as `https://corner-cafe.example/menu/bread.html`.
@word domain name, domain names :: The name of a website, such as `corner-cafe.example`.

@sort Which part of the address answers the question?
== buckets
How
Who
What
== items
2 `pedal-works.example` | It's the name of the website, so it says whose server to ask.
3 `/prices.html` | It's a file on that server.
1 `https` | It's the way of talking, in front of `://`.
3 `/photos/shop.jpg` | A picture has a path too. This one is in a folder called `photos`.
2 `www.museum.example` | `www` is just part of the name. Many sites work with and without it.
== why
How comes before `://`. Who runs up to the next slash. Everything from that slash on is what.
@end

## Finding the right computer

A name such as `corner-cafe.example` is for people. Computers find each other by number, as phones do.

@pic The name is for you, the number is for the network
<svg viewBox="0 0 460 150">
  <rect class="box" x="10" y="40" width="190" height="70" rx="10"/>
  <text class="code" x="105" y="71">corner-cafe</text>
  <text class="code" x="105" y="92">.example</text>
  <text class="soft" x="105" y="134">What you type</text>
  <path d="M212 75h34"/>
  <path class="solid" d="M246 67l12 8-12 8z"/>
  <rect class="main" x="270" y="40" width="180" height="70" rx="10"/>
  <text class="big" x="360" y="82">203.0.113.7</text>
  <text class="soft" x="360" y="134">Where the server is</text>
  <text x="230" y="24">DNS looks it up</text>
</svg>
== alt
On the left the name corner-cafe.example, on the right the number 203.0.113.7. An arrow between them says that DNS looks it up.
@end

### Who knows the number?

A service called DNS does. It works like the contacts on your phone: you give it a name and it gives you the number. So before the browser asks for the page, it asks DNS.

@flow Before the first request
== between Your browser | DNS | The café's server
== steps
1 > 2 What's the number of `corner-cafe.example`?
2 > 1 It's 203.0.113.7.
1 > 3 Can I have `/menu.html`?
3 > 1 Here it is.
== note
Your browser remembers the number for a while, so it doesn't ask again for every file.
@end

@word DNS :: The phone book of the internet. It turns a domain name into the number of the computer that has the site.

@order text You type an address and press Enter. Put what happens in order.
== lines
The browser asks DNS for the number that belongs to the name.
The browser sends a request for the page to that number.
The server sends back the HTML.
The browser reads the HTML and finds a style sheet and a picture in it.
The browser asks for the style sheet and the picture.
== why
Each step needs the one before. The browser can't ask the server until it knows the number, and it can't know about the picture until it has read the HTML.
@end

## When it goes wrong

Every response starts with a number that says how it went. It's called the **status code**. You've probably met one of them.

| Code | What the server is saying |
|---|---|
| 200 | Here you go. |
| 404 | I'm here, but I don't have a file with that name. |
| 500 | I tried, and something broke on my side. |

If there's no number at all, no server answered. Maybe the name is wrong, or the server is off, or you have no connection.

@web html Two pictures are missing
Somebody renamed the files in this shop's folder. The page asks for pictures that aren't there any more, so the server says 404 twice. Look at the names of the files next to `index.html`, and correct both paths.
== file index.html
<h1>Lena's Garden Shop</h1>
<img src="fern.svg" alt="A fern in a pot">
<img src="cactus.svg" alt="A small cactus">
== lock green-fern.svg
<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120"><path d="M40 80h40l-5 30H45z" fill="#c2673f"/><path d="M60 80C58 50 40 40 25 42c5 18 18 30 35 38zm0 0c2-30 20-40 35-38-5 18-18 30-35 38zm0 0c-6-26 0-50 0-62 8 14 8 40 0 62z" fill="#3f8f5a"/></svg>
== lock photos/cactus.svg
<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120"><path d="M42 85h36l-5 26H47z" fill="#c2673f"/><rect x="50" y="24" width="20" height="62" rx="10" fill="#2f7d4f"/><path d="M50 62H38a6 6 0 0 1-6-6V44M70 54h12a6 6 0 0 0 6-6V36" fill="none" stroke="#2f7d4f" stroke-width="9" stroke-linecap="round"/></svg>
== solve index.html
<h1>Lena's Garden Shop</h1>
<img src="green-fern.svg" alt="A fern in a pot">
<img src="photos/cactus.svg" alt="A small cactus">
== wrong index.html | the right name without the folder it's in
<h1>Lena's Garden Shop</h1>
<img src="green-fern.svg" alt="A fern in a pot">
<img src="cactus.svg" alt="A small cactus">
== tests
test('the fern shows', async () => {
  const p = screen.getByAltText('A fern in a pot');
  await waitFor(() => expect(p.naturalWidth, 'The fern still gets a 404. Compare the name letter by letter').toBeGreaterThan(0));
});
test('the cactus shows', async () => {
  const p = screen.getByAltText('A small cactus');
  await waitFor(() => expect(p.naturalWidth, 'The cactus still gets a 404. Which folder is it in?').toBeGreaterThan(0));
});
== hint
One file has a new name. The other one has moved into a folder.
== hint
A file in a folder is written as the folder's name, a slash, and the file's name: `photos/cactus.svg`
== why
The text of the page was fine all along. The HTML arrived with a 200, and only the two pictures failed. Each request succeeds or fails by itself.
@end

## What would you say?

@open A friend runs a small website and writes: "Help, my site is down! The text is there, but all the pictures are gone." What do you tell her?
== model
Your site isn't down. If the text is there, then your server answered and sent the HTML. Only the requests for the pictures went wrong, and most likely each of them gets a 404, because the files were moved or renamed. Check the paths in the page against the real names of the files, including capital letters.
== rubric
- Says that the server is working, because the HTML arrived
- Explains that every picture is a request of its own
- Names a likely cause: a wrong path, or files that were moved or renamed
@end

@ask
? Is the web the same thing as the internet?
No. The internet is the network that connects computers. The web is one of the things that runs on it: pages, and the links between them. Email and video calls use the internet too.
? Do my own pages come from a server?
While you're learning here, they don't have to. Once you put a page online, its files go onto a server, and then anyone with the address can ask for them.
? What is `www`?
Part of the name, from a time when sites used it to say "this is our web server". Most sites today work with or without it.
@end

@card What does a browser do after it receives the HTML of a page? :: It reads it, finds the other files it needs (style sheets, pictures) and sends a request for each one.
@card What does 404 tell you about the server? :: That it's working. It answered, and it has no file with that name.
@card What does DNS do? :: It turns a domain name into the number of the computer that has the website.
