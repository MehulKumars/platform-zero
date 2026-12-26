---
title: Make your first page
goal: Write a page with a heading and a few paragraphs.
min: 12
v: 2
---
A web page starts as plain text, the kind you could type into any notes app. You type your words, and you mark what each piece is: this is the title, this is a paragraph. A **browser**, the program you're using right now, reads the text and draws the page.

Here is a complete one. The left side is what somebody typed. The right side is what the browser made of it.

@see html A page for a café
<h1>The Corner Café</h1>
<p>Fresh bread every morning.</p>
@end

The language on the left is called **HTML**. The pieces in angle brackets, like `<h1>` and `<p>`, are the marks. They tell the browser what the words between them are.

@quiz Why don't you see `<h1>` on the finished page?
- The browser couldn't read it, so it left it out | It read it perfectly well. That's how it knew to make those words big and bold.
+ It's a note to the browser, saying "these words are the main heading" | Right. You type the marks for the browser. Your visitors only see the words.
- It only shows on other people's computers | Nobody sees it, on any computer. The browser uses it and shows the words in between.

@end

## Change it and see

Nothing teaches this faster than changing something. The left side below is yours to type in, and the page on the right follows along.

@web html Name your own café
Give the café a name of your own. Change the words between `<h1>` and `</h1>`, and leave the marks themselves as they are.
== file index.html
<h1>The Corner Café</h1>
<p>Fresh bread every morning.</p>
== solve index.html
<h1>The Blue Door</h1>
<p>Fresh bread every morning.</p>
== wrong index.html | deleting the marks together with the words
The Blue Door
<p>Fresh bread every morning.</p>
== tests
test('the heading has a new name', () => {
  expect($$('h1'), 'Keep <h1> in front of the name and </h1> behind it').toHaveLength(1);
  expect($('h1').textContent.trim(), 'The heading still says The Corner Café, or nothing at all').not.toMatch(/^(the corner café)?$/i);
});
test('the paragraph is still there', () => {
  expect($$('p')).toHaveLength(1);
  expect($('p')).toHaveTextContent('Fresh bread');
});
== hint
Click right after `The Corner Café`, delete those three words and type a new name.
== hint
The line should look like this, with your own name in it: `<h1>The Blue Door</h1>`
== why
You've edited a web page. The browser read your text again and drew it again. That's what happens every time.
@end

## Tags come in pairs

Those marks are called tags. Most of them work in twos: one where the piece starts, and one where it ends. The second one has a slash.

@anatomy html One paragraph, taken apart
<p>Fresh bread every morning.</p>
== part <p> :: Opening tag | A paragraph starts here. The `p` is short for paragraph.
== part Fresh bread every morning. :: Content | The words your visitors see.
== part </p> :: Closing tag | The paragraph ends here. The slash is what makes it a closing tag.
== part <p>Fresh bread every morning.</p> :: Element | All of it together. One element is one piece of the page.
@end

@word ~tag, tags :: A mark in angle brackets, such as `<p>` or `</p>`. It says where a piece of the page starts or ends.
@word ~element, elements :: One piece of the page: the opening tag, what's inside, and the closing tag.

@spot html One tag here is wrong. Which line is it on?
== code
<h1>Opening hours</h1>  ~~ `<h1>` opens it and `</h1>` closes it, so this line is fine
<p>Monday to Friday, 8 to 18<p>  <!--!!-->
<p>Saturday, 9 to 14</p>  ~~ `<p>` opens it and `</p>` closes it, so this line is fine
== why
The second line ends in `<p>` where it should end in `</p>`. Without the slash, the browser thinks that another paragraph is starting. It's the most common slip there is, and you'll make it too. When a page looks odd, check for a missing slash first.
@end

## Titles for sections

`<h1>` is for the title of the whole page, so you use it once. When the page gets longer, give each section a title of its own with `<h2>`.

@see html One main heading, two sections
<h1>The Corner Café</h1>
<p>Fresh bread every morning.</p>

<h2>Opening hours</h2>
<p>Monday to Friday, 8 to 18.</p>

<h2>Find us</h2>
<p>4 Canal Street, next to the bridge.</p>
@end

`<h3>` is for a title inside a section, and so on down to `<h6>`. The number says how deep the title sits. It isn't there to choose a size, because you'll learn to set the size of anything later.

@sort You're writing a page about a small museum. Which tag does each piece need?
== buckets
h1
h2
p
== items
1 The Clock Museum | It's the name of the whole page. There's one of these.
2 Tickets | It's a title above one section of the page.
3 Adults pay 9, children get in free. | It's an ordinary sentence, so it's a paragraph.
2 How to get here | Another section, another title.
3 Take tram 4 to the last stop. | Text that explains something is a paragraph.
== why
Ask what the words **are**, not how big you'd like them.
@end

## Pressing Enter isn't enough

This surprises everyone once. Look at what the browser does with the line breaks you type.

@see html Three lines typed, one line shown
<p>Soup of the day.
Leek and potato.
With bread.</p>
@end

The browser turns every line break and every row of spaces into **one space**. That lets you arrange your file any way you like without changing the page. To really start a new paragraph, you write a new `<p>`.

@quiz What shows on the page for this?

```html
<p>Tea
Coffee</p>
<p>Juice</p>
```

- Three lines: Tea, then Coffee, then Juice | The line break between Tea and Coffee only counts as a space.
+ Two lines: "Tea Coffee", then Juice | Right. Two `<p>` elements give two paragraphs. The line break inside the first one became a space.
- One line: Tea Coffee Juice | The second `<p>` does start a new paragraph.

@end

## Write one from nothing

Now without a page to start from. The first tag is there to get you going.

@web html A page for a bike shop
Write a page for a shop called **Pedal Works**:

1. The name of the shop, as the main heading.
2. A paragraph: We fix bikes while you wait.
3. A section title: Opening hours
4. A paragraph: Tuesday to Saturday, 9 to 17.
== file index.html
<h1>
== solve index.html
<h1>Pedal Works</h1>
<p>We fix bikes while you wait.</p>
<h2>Opening hours</h2>
<p>Tuesday to Saturday, 9 to 17.</p>
== wrong index.html | using a paragraph for the section title, because it looks like ordinary text
<h1>Pedal Works</h1>
<p>We fix bikes while you wait.</p>
<p>Opening hours</p>
<p>Tuesday to Saturday, 9 to 17.</p>
== wrong index.html | writing everything in one paragraph with line breaks
<h1>Pedal Works</h1>
<p>We fix bikes while you wait.
Opening hours
Tuesday to Saturday, 9 to 17.</p>
== tests
test('the main heading says Pedal Works', () => {
  expect($$('h1'), 'There should be one <h1>').toHaveLength(1);
  expect($('h1').textContent.trim(), 'Is the </h1> right behind the name?').toMatch(/^pedal works$/i);
});
test('the section title says Opening hours', () => {
  expect($$('h2'), 'The section title needs an <h2>').toHaveLength(1);
  expect($('h2').textContent.trim()).toMatch(/^opening hours$/i);
});
test('there are two paragraphs, in the right places', () => {
  expect($$('p'), 'Each of the two sentences needs its own <p>').toHaveLength(2);
  expect($$('p')[0]).toHaveTextContent('while you wait');
  expect($$('p')[1]).toHaveTextContent('9 to 17');
  expect($$('h1, h2, p').map((e) => e.tagName).join(' '), 'The order should be: heading, paragraph, section title, paragraph').toBe('H1 P H2 P');
});
== hint
Finish the first line: `<h1>Pedal Works</h1>`. Then start a new line for the paragraph.
== hint
The section title is a title, so it needs `<h2>` and `</h2>` around it.
== hint
Four lines in total: an `h1`, a `p`, an `h2` and another `p`. Every one of them needs its closing tag.
== why
That's a real page, and you wrote every character of it. Each line says what its words are: a heading, a paragraph, a section title. Every website you've ever visited is built from pieces like these.
@end

@ask
? Do I have to install anything?
Not for this course. The editor here is enough. Later you'll use an editor on your own computer and put a page online.
? Why does the page look so plain?
HTML only says what things are. Colours, fonts and layout come from a second language, **CSS**. You'll start with it after a few more lessons.
? What does HTML stand for?
HyperText Markup Language. Hypertext is text with links in it, and markup means the marks you put around the words.
@end

@card What does a closing tag look like, and what is it for? :: Like the opening tag with a slash, for example <code></p></code>. It says where the element ends.
@card You press Enter in the middle of a <code>p</code>. What changes on the page? :: Nothing much. A line break counts as one space. A new paragraph needs a new <code>&lt;p&gt;</code>.
