---
title: "Checkpoint: a recipe page"
goal: Build a whole recipe page with lists, a picture and links.
min: 30
v: 2
checkpoint: yes
---
Tunde's friends keep asking for his jollof rice. He's tired of typing it into the chat again, and asks you to make a page he can send them.

Here's his message: "Name it Jollof rice. Start with a line about my mum. Then what you need, then what to do. Add my photo, and links to my puff puff and plantain."

There's nothing new to learn here. You'll build the page in four steps, and each one adds to the last.

@pic The page, in four steps
<svg viewBox="0 0 440 232">
  <rect class="box" x="70" y="10" width="300" height="212" rx="12"/>
  <rect class="main" x="90" y="26" width="260" height="36" rx="8"/>
  <text x="220" y="49">1. Title and story</text>
  <rect class="main" x="90" y="74" width="260" height="36" rx="8"/>
  <text x="220" y="97">2. What goes in</text>
  <rect class="main" x="90" y="122" width="260" height="36" rx="8"/>
  <text x="220" y="145">3. How to make it</text>
  <rect class="main" x="90" y="170" width="260" height="36" rx="8"/>
  <text x="220" y="193">4. Photo and links</text>
</svg>
== alt
A page in four blocks: title and story, what goes in, how to make it, and photo and links.
@end

@sort Before you type, which tag fits each piece of Tunde's page?
== buckets
h1
ul
ol
a
== items
1 The words Jollof rice at the top | It names the whole page.
2 Rice, tomatoes, peppers, onion | The order you collect them in doesn't matter.
3 Blend, fry, simmer, add the rice | Change the order and dinner is ruined.
4 "Puff puff", which opens another page | Words you click are a link.
== why
Ask what each piece is. The tag follows from the answer.
@end

## Step 1: the title and the story

@pic You're at block 1
<svg viewBox="0 0 440 232">
  <rect class="box" x="70" y="10" width="300" height="212" rx="12"/>
  <rect class="mark" x="90" y="26" width="260" height="36" rx="8"/>
  <text x="220" y="49">1. Title and story</text>
  <rect class="dash" x="90" y="74" width="260" height="36" rx="8"/>
  <text x="220" y="97">2. What goes in</text>
  <rect class="dash" x="90" y="122" width="260" height="36" rx="8"/>
  <text x="220" y="145">3. How to make it</text>
  <rect class="dash" x="90" y="170" width="260" height="36" rx="8"/>
  <text x="220" y="193">4. Photo and links</text>
</svg>
== alt
The first of the four blocks, title and story, is marked.
@end

@web html Start the page
The file is empty. Write the whole skeleton, with these pieces:

- The page's title, for the tab: **Jollof rice**
- A main heading with the same words
- One paragraph about Tunde's mother, in your own words
== file index.html

== solve index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Jollof rice</title>
  </head>
  <body>
    <h1>Jollof rice</h1>
    <p>My mother made this every Sunday. The whole street could smell it.</p>
  </body>
</html>
== wrong index.html | only the middle of the page, without the skeleton
<h1>Jollof rice</h1>
<p>My mother made this every Sunday.</p>
== wrong index.html | a tab title and no heading on the page
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Jollof rice</title>
  </head>
  <body>
    <p>My mother made this every Sunday.</p>
  </body>
</html>
== tests
const typed = () => source('index.html').replace(/<!--[\s\S]*?-->/g, '');
test('the whole skeleton is there', () => {
  expect(typed().trim().toLowerCase().startsWith('<!doctype html>'), 'Start with <!doctype html>').toBe(true);
  expect(document.documentElement.getAttribute('lang') || '').toMatch(/^en/i);
  expect(typed()).toMatch(/<head>[\s\S]*<\/head>[\s\S]*<body>[\s\S]*<\/body>/i);
  expect($('meta[charset]'), 'The meta charset line is missing').toBeTruthy();
  expect($('meta[name="viewport"]'), 'The line for phones is missing').toBeTruthy();
});
test('the tab and the heading say Jollof rice', () => {
  expect(document.title.trim()).toMatch(/^jollof rice$/i);
  expect($$('h1')).toHaveLength(1);
  expect($('h1').textContent.trim()).toMatch(/^jollof rice$/i);
});
test('there is a paragraph about his mother', () => {
  expect($('p')?.textContent.trim().split(/\s+/).length || 0, 'Write a short sentence in a <p>').toBeGreaterThanOrEqual(3);
  expect($('p').textContent).toMatch(/mother|mum|mom|mama/i);
});
== hint
Start from the top: the doctype, `<html lang="en">`, the head with its three lines, then the body.
== hint
Inside `<body>` go `<h1>Jollof rice</h1>` and one `<p>`.
== why
A whole page from an empty file. The next steps only add lines inside `body`.
@end

## Step 2: what goes in

@pic You're at block 2
<svg viewBox="0 0 440 232">
  <rect class="box" x="70" y="10" width="300" height="212" rx="12"/>
  <rect class="good" x="90" y="26" width="260" height="36" rx="8"/>
  <text x="220" y="49">1. Title and story</text>
  <rect class="mark" x="90" y="74" width="260" height="36" rx="8"/>
  <text x="220" y="97">2. What goes in</text>
  <rect class="dash" x="90" y="122" width="260" height="36" rx="8"/>
  <text x="220" y="145">3. How to make it</text>
  <rect class="dash" x="90" y="170" width="260" height="36" rx="8"/>
  <text x="220" y="193">4. Photo and links</text>
</svg>
== alt
The first block is done and the second, what goes in, is marked.
@end

@web html Add the ingredients
Under the story, add a section title **Ingredients** and a list: rice, tomatoes, red peppers, onion, tomato paste, stock. The order doesn't matter.
== file index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Jollof rice</title>
  </head>
  <body>
    <h1>Jollof rice</h1>
    <p>My mother made this every Sunday. The whole street could smell it.</p>
  </body>
</html>
== solve index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Jollof rice</title>
  </head>
  <body>
    <h1>Jollof rice</h1>
    <p>My mother made this every Sunday. The whole street could smell it.</p>

    <h2>Ingredients</h2>
    <ul>
      <li>2 cups of long grain rice</li>
      <li>4 tomatoes</li>
      <li>2 red peppers</li>
      <li>1 onion</li>
      <li>Tomato paste</li>
      <li>Stock</li>
    </ul>
  </body>
</html>
== wrong index.html | a numbered list for things to buy
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Jollof rice</title>
  </head>
  <body>
    <h1>Jollof rice</h1>
    <p>My mother made this every Sunday. The whole street could smell it.</p>

    <h2>Ingredients</h2>
    <ol>
      <li>2 cups of long grain rice</li>
      <li>4 tomatoes</li>
      <li>2 red peppers</li>
      <li>1 onion</li>
      <li>Tomato paste</li>
      <li>Stock</li>
    </ol>
  </body>
</html>
== wrong index.html | everything in one item
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Jollof rice</title>
  </head>
  <body>
    <h1>Jollof rice</h1>
    <p>My mother made this every Sunday. The whole street could smell it.</p>
    <h2>Ingredients</h2>
    <ul><li>rice, tomatoes, red peppers, onion, tomato paste, stock</li></ul>
  </body>
</html>
== tests
test('there is a section called Ingredients', () => {
  expect($$('h2').map((e) => e.textContent.trim().toLowerCase())).toContain('ingredients');
});
test('each ingredient has its own bullet', () => {
  expect($$('ul'), 'One bulleted list holds them').toHaveLength(1);
  expect($$('ul > li').length).toBeGreaterThanOrEqual(6);
  const items = $$('ul > li').map((e) => e.textContent.toLowerCase());
  for (const x of ['rice', 'tomatoes', 'pepper', 'onion', 'paste', 'stock']) expect(items.some((i) => i.includes(x)), x + ' is missing from the list').toBe(true);
});
== hint
It goes below the paragraph and above `</body>`.
== hint
`<h2>Ingredients</h2>`, then `<ul>`, six `li` lines and `</ul>`.
== why
A bulleted list, because someone can gather these in any order.
@end

## Step 3: how to make it

@pic You're at block 3
<svg viewBox="0 0 440 232">
  <rect class="box" x="70" y="10" width="300" height="212" rx="12"/>
  <rect class="good" x="90" y="26" width="260" height="36" rx="8"/>
  <text x="220" y="49">1. Title and story</text>
  <rect class="good" x="90" y="74" width="260" height="36" rx="8"/>
  <text x="220" y="97">2. What goes in</text>
  <rect class="mark" x="90" y="122" width="260" height="36" rx="8"/>
  <text x="220" y="145">3. How to make it</text>
  <rect class="dash" x="90" y="170" width="260" height="36" rx="8"/>
  <text x="220" y="193">4. Photo and links</text>
</svg>
== alt
Two blocks are done and the third, how to make it, is marked.
@end

@web html Add the method
Add a section title **Method** and the four steps, in order:

1. Blend the tomatoes, peppers and half the onion.
2. Fry the rest of the onion with the tomato paste.
3. Add the blended sauce and cook until it thickens.
4. Add the rice and stock, cover, and keep the heat low.

Mark **keep the heat low** as important.
== file index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Jollof rice</title>
  </head>
  <body>
    <h1>Jollof rice</h1>
    <p>My mother made this every Sunday. The whole street could smell it.</p>

    <h2>Ingredients</h2>
    <ul>
      <li>2 cups of long grain rice</li>
      <li>4 tomatoes</li>
      <li>2 red peppers</li>
      <li>1 onion</li>
      <li>Tomato paste</li>
      <li>Stock</li>
    </ul>
  </body>
</html>
== solve index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Jollof rice</title>
  </head>
  <body>
    <h1>Jollof rice</h1>
    <p>My mother made this every Sunday. The whole street could smell it.</p>

    <h2>Ingredients</h2>
    <ul>
      <li>2 cups of long grain rice</li>
      <li>4 tomatoes</li>
      <li>2 red peppers</li>
      <li>1 onion</li>
      <li>Tomato paste</li>
      <li>Stock</li>
    </ul>

    <h2>Method</h2>
    <ol>
      <li>Blend the tomatoes, peppers and half the onion.</li>
      <li>Fry the rest of the onion with the tomato paste.</li>
      <li>Add the blended sauce and cook until it thickens.</li>
      <li>Add the rice and stock, cover, and <strong>keep the heat low</strong>.</li>
    </ol>
  </body>
</html>
== wrong index.html | bullets for steps that must happen in order
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Jollof rice</title>
  </head>
  <body>
    <h1>Jollof rice</h1>
    <p>My mother made this every Sunday. The whole street could smell it.</p>

    <h2>Ingredients</h2>
    <ul>
      <li>2 cups of long grain rice</li>
      <li>4 tomatoes</li>
      <li>2 red peppers</li>
      <li>1 onion</li>
      <li>Tomato paste</li>
      <li>Stock</li>
    </ul>

    <h2>Method</h2>
    <ul>
      <li>Blend the tomatoes, peppers and half the onion.</li>
      <li>Fry the rest of the onion with the tomato paste.</li>
      <li>Add the blended sauce and cook until it thickens.</li>
      <li>Add the rice and stock, cover, and <strong>keep the heat low</strong>.</li>
    </ul>
  </body>
</html>
== wrong index.html | forgetting to mark the warning
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Jollof rice</title>
  </head>
  <body>
    <h1>Jollof rice</h1>
    <p>My mother made this every Sunday. The whole street could smell it.</p>

    <h2>Ingredients</h2>
    <ul>
      <li>2 cups of long grain rice</li>
      <li>4 tomatoes</li>
      <li>2 red peppers</li>
      <li>1 onion</li>
      <li>Tomato paste</li>
      <li>Stock</li>
    </ul>

    <h2>Method</h2>
    <ol>
      <li>Blend the tomatoes, peppers and half the onion.</li>
      <li>Fry the rest of the onion with the tomato paste.</li>
      <li>Add the blended sauce and cook until it thickens.</li>
      <li>Add the rice and stock, cover, and keep the heat low.</li>
    </ol>
  </body>
</html>
== tests
test('there is a section called Method', () => {
  expect($$('h2').map((e) => e.textContent.trim().toLowerCase())).toContain('method');
});
test('the four steps are numbered, in order', () => {
  expect($$('ol')).toHaveLength(1);
  expect($$('ol > li')).toHaveLength(4);
  expect($('ol').textContent.toLowerCase()).toMatch(/blend[\s\S]*fry[\s\S]*sauce[\s\S]*rice and stock/);
});
test('the warning about the heat stands out', () => {
  expect($('ol li strong')?.textContent.toLowerCase() || '', 'Put <strong> around the words about the heat').toContain('heat low');
});
== hint
It has the same form as the step before, with `ol` in place of `ul`.
== hint
The last step ends like this: `cover, and <strong>keep the heat low</strong>.</li>`
== why
The numbers tell a cook where they are, and the bold words catch the eye before the rice burns.
@end

## Step 4: the photo and more recipes

@pic You're at block 4
<svg viewBox="0 0 440 232">
  <rect class="box" x="70" y="10" width="300" height="212" rx="12"/>
  <rect class="good" x="90" y="26" width="260" height="36" rx="8"/>
  <text x="220" y="49">1. Title and story</text>
  <rect class="good" x="90" y="74" width="260" height="36" rx="8"/>
  <text x="220" y="97">2. What goes in</text>
  <rect class="good" x="90" y="122" width="260" height="36" rx="8"/>
  <text x="220" y="145">3. How to make it</text>
  <rect class="mark" x="90" y="170" width="260" height="36" rx="8"/>
  <text x="220" y="193">4. Photo and links</text>
</svg>
== alt
Three blocks are done and the last, photo and links, is marked.
@end

@web html Finish the page
1. Under the story, show `photos/jollof.svg`, 320 wide and 240 tall, described in words.
2. At the end, add a section title **More recipes** and a list of two links: to `puff-puff.html` and to `plantain.html`.
== file index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Jollof rice</title>
  </head>
  <body>
    <h1>Jollof rice</h1>
    <p>My mother made this every Sunday. The whole street could smell it.</p>

    <h2>Ingredients</h2>
    <ul>
      <li>2 cups of long grain rice</li>
      <li>4 tomatoes</li>
      <li>2 red peppers</li>
      <li>1 onion</li>
      <li>Tomato paste</li>
      <li>Stock</li>
    </ul>

    <h2>Method</h2>
    <ol>
      <li>Blend the tomatoes, peppers and half the onion.</li>
      <li>Fry the rest of the onion with the tomato paste.</li>
      <li>Add the blended sauce and cook until it thickens.</li>
      <li>Add the rice and stock, cover, and <strong>keep the heat low</strong>.</li>
    </ol>
  </body>
</html>
== lock photos/jollof.svg
<svg xmlns="http://www.w3.org/2000/svg" width="320" height="240" viewBox="0 0 320 240"><rect width="320" height="240" fill="#e9e1d3"/><ellipse cx="160" cy="150" rx="128" ry="66" fill="#33557a"/><ellipse cx="160" cy="138" rx="112" ry="52" fill="#f7f4ee"/><path d="M62 140Q80 62 160 64T258 140Q210 176 160 176T62 140Z" fill="#d9622b"/><g fill="#f0904a"><circle cx="112" cy="122" r="5"/><circle cx="150" cy="94" r="5"/><circle cx="196" cy="108" r="5"/><circle cx="168" cy="138" r="5"/><circle cx="214" cy="142" r="5"/></g><g fill="#3f8f5a"><ellipse cx="132" cy="146" rx="11" ry="5"/><ellipse cx="178" cy="88" rx="11" ry="5"/></g><g fill="#a3301f"><circle cx="104" cy="148" r="7"/><circle cx="192" cy="160" r="7"/></g></svg>
== lock puff-puff.html
<!doctype html>
<html lang="en">
  <head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Puff puff</title></head>
  <body>
    <h1>Puff puff</h1>
    <p>Small balls of sweet fried dough.</p>
    <p><a href="index.html">Back to jollof rice</a></p>
  </body>
</html>
== lock plantain.html
<!doctype html>
<html lang="en">
  <head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Fried plantain</title></head>
  <body>
    <h1>Fried plantain</h1>
    <p>Ripe plantain, sliced and fried until golden.</p>
    <p><a href="index.html">Back to jollof rice</a></p>
  </body>
</html>
== solve index.html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Jollof rice</title>
  </head>
  <body>
    <h1>Jollof rice</h1>
    <p>My mother made this every Sunday. The whole street could smell it.</p>

    <img src="photos/jollof.svg" alt="A heap of orange rice on a white plate" width="320" height="240">


    <h2>Ingredients</h2>
    <ul>
      <li>2 cups of long grain rice</li>
      <li>4 tomatoes</li>
      <li>2 red peppers</li>
      <li>1 onion</li>
      <li>Tomato paste</li>
      <li>Stock</li>
    </ul>

    <h2>Method</h2>
    <ol>
      <li>Blend the tomatoes, peppers and half the onion.</li>
      <li>Fry the rest of the onion with the tomato paste.</li>
      <li>Add the blended sauce and cook until it thickens.</li>
      <li>Add the rice and stock, cover, and <strong>keep the heat low</strong>.</li>
    </ol>

    <h2>More recipes</h2>
    <ul>
      <li><a href="puff-puff.html">Puff puff</a></li>
      <li><a href="plantain.html">Fried plantain</a></li>
    </ul>
  </body>
</html>
== wrong index.html | the picture's folder left out of the path
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Jollof rice</title>
  </head>
  <body>
    <h1>Jollof rice</h1>
    <p>My mother made this every Sunday. The whole street could smell it.</p>

    <img src="jollof.svg" alt="A heap of orange rice on a white plate" width="320" height="240">


    <h2>Ingredients</h2>
    <ul>
      <li>2 cups of long grain rice</li>
      <li>4 tomatoes</li>
      <li>2 red peppers</li>
      <li>1 onion</li>
      <li>Tomato paste</li>
      <li>Stock</li>
    </ul>

    <h2>Method</h2>
    <ol>
      <li>Blend the tomatoes, peppers and half the onion.</li>
      <li>Fry the rest of the onion with the tomato paste.</li>
      <li>Add the blended sauce and cook until it thickens.</li>
      <li>Add the rice and stock, cover, and <strong>keep the heat low</strong>.</li>
    </ol>

    <h2>More recipes</h2>
    <ul>
      <li><a href="puff-puff.html">Puff puff</a></li>
      <li><a href="plantain.html">Fried plantain</a></li>
    </ul>
  </body>
</html>
== wrong index.html | link words that say nothing
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Jollof rice</title>
  </head>
  <body>
    <h1>Jollof rice</h1>
    <p>My mother made this every Sunday. The whole street could smell it.</p>

    <img src="photos/jollof.svg" alt="A heap of orange rice on a white plate" width="320" height="240">


    <h2>Ingredients</h2>
    <ul>
      <li>2 cups of long grain rice</li>
      <li>4 tomatoes</li>
      <li>2 red peppers</li>
      <li>1 onion</li>
      <li>Tomato paste</li>
      <li>Stock</li>
    </ul>

    <h2>Method</h2>
    <ol>
      <li>Blend the tomatoes, peppers and half the onion.</li>
      <li>Fry the rest of the onion with the tomato paste.</li>
      <li>Add the blended sauce and cook until it thickens.</li>
      <li>Add the rice and stock, cover, and <strong>keep the heat low</strong>.</li>
    </ol>

    <h2>More recipes</h2>
    <ul>
      <li><a href="puff-puff.html">Click here</a></li>
      <li><a href="plantain.html">Here</a></li>
    </ul>
  </body>
</html>
== tests
test('the photo loads and is described', async () => {
  expect($('img')).toBeTruthy();
  await waitFor(() => expect($('img').naturalWidth, 'The photo doesn\'t load. Check the path').toBeGreaterThan(0));
  expect(($('img').getAttribute('alt') || '').trim().split(/\s+/).length).toBeGreaterThanOrEqual(2);
});
test('the photo has its size', () => {
  expect($('img')).toHaveAttribute('width', '320');
  expect($('img')).toHaveAttribute('height', '240');
});
test('there is a section for more recipes', () => {
  expect($$('h2').map((e) => e.textContent.trim().toLowerCase())).toContain('more recipes');
});
test('two links lead to the other recipes', () => {
  const to = $$('li a').map((a) => (a.getAttribute('href') || '').replace(/^(\.\/|\/)/, ''));
  expect(to).toContain('puff-puff.html');
  expect(to).toContain('plantain.html');
  for (const a of $$('li a')) expect(a.textContent.trim().toLowerCase(), 'Name the recipe in the link words').not.toMatch(/^(click )?(here|this|read more|more|link)?\.?$/);
});
test('the rest of the recipe is still there', () => {
  expect($$('ol > li')).toHaveLength(4);
  expect($$('h1')).toHaveLength(1);
});
== goal
== hint
The picture is one `img` tag with `src`, `alt`, `width` and `height`.
== hint
Each link sits in an item of its own: `<li><a href="puff-puff.html">Puff puff</a></li>`
== why
That's a page Tunde can send. It has a name on its tab, reads well on a phone and leads on to his other food.
@end

## Check a friend's copy

His cousin copied the page to share her own recipes, and one link stopped working.

@pic What the link should join
<svg viewBox="0 0 460 100">
  <rect class="main" x="10" y="26" width="170" height="48" rx="10"/>
  <text class="code" x="95" y="56">index.html</text>
  <path d="M180 50h90"/>
  <path class="solid" d="M270 42l14 8-14 8z"/>
  <rect class="box" x="286" y="26" width="164" height="48" rx="10"/>
  <text class="code" x="368" y="56">chin-chin.html</text>
</svg>
== alt
A link on index.html should lead to the page chin-chin.html.
@end

@spot html Which line breaks the link?
== code
<h2>More recipes</h2>  ~~ a section title with both tags
<ul>  ~~ the list starts here
  <li><a href="chin-chin.html>Chin chin</a></li>  <!--!!-->
  <li><a href="moi-moi.html">Moi moi</a></li>  ~~ both quotes are there
</ul>  ~~ the list ends here
== why
The value on line 3 has no closing quote. The browser reads on to the next quote mark, so the address is wrong and the words Chin chin disappear.
@end

@ask
? The page looks plain. Did I do something wrong?
No. HTML says what things are, and that part is finished. Colours, fonts and spacing are CSS, which is what you start next.
? Can I put my own recipe in?
Please do. Change the words and keep the tags that say what they are: a list for what you need, a numbered list for what you do.
@end

@card A recipe has ingredients and steps. Which list for each? :: <code>ul</code> for the ingredients, since any order will do, and <code>ol</code> for the steps.
@card Your page is finished but a picture and a link are broken. What do you check first? :: The file names and paths, letter by letter, and both quotes around each value.
