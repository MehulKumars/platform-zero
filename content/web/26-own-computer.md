---
title: Your own editor and first folder
goal: Make a page on your own computer and open it in your browser.
min: 15
v: 2
needs: web/menu-checkpoint
---
Tomás teaches guitar and wants a page for new students. So far your pages have lived inside this site's editor, which saved them for you. His page will live on your computer, where you decide what it's called and where it goes.

Your computer keeps everything you save as files. A **file** is one saved thing with a name, such as a photo or a page. A **folder** holds files, and can hold other folders.

Here is the whole of Tomás's website.

@pic The whole of Tomás's website
<svg viewBox="0 0 460 300">
<rect class="main" x="10" y="10" width="440" height="280" rx="8"/>
<text class="start code" x="26" y="38">my-site</text>
<rect class="box" x="30" y="56" width="200" height="40" rx="8"/>
<text class="code" x="130" y="81">index.html</text>
<rect class="box" x="30" y="108" width="200" height="40" rx="8"/>
<text class="code" x="130" y="133">style.css</text>
<rect class="mark" x="30" y="166" width="400" height="108" rx="8"/>
<text class="start code" x="46" y="192">photos</text>
<rect class="box" x="50" y="210" width="200" height="44" rx="8"/>
<text class="code" x="150" y="237">guitar.svg</text>
<text class="soft" x="340" y="81">the page</text>
<text class="soft" x="340" y="133">its look</text>
<text class="soft" x="340" y="237">a picture</text>
</svg>
== alt
A folder my-site holds index.html, style.css and a folder photos. The folder photos holds guitar.svg.
== note
Each box inside another is a thing inside a folder.
@end

@word ~file, files :: One saved thing with a name, such as `index.html` or a photo.
@word ~folder, folders :: A place that holds files and other folders.

@quiz Where is `guitar.svg`?
- Directly in `my-site`, next to the page | Look at the lines of the drawing. It hangs under `photos`, one step further in.
+ In `photos`, which is in `my-site` | Right. A folder can hold another folder, and the drawing shows it by moving further right.
- Inside `index.html` | A page can show a picture, but the picture stays a separate file.
@end

## Names, endings and paths

The last part of a name, after the dot, is the **file ending**. It tells the computer what kind of thing is inside. A page ends in `.html`, a style sheet in `.css`. Pictures end in `.jpg`, `.png` or `.svg`.

To get from the page to the picture, you write the folder, a slash, then the file. That route is called a **path**.

@anatomy text The path from the page to the picture
photos/guitar.svg
== part photos :: Folder | First step into this folder.
== part / :: Slash | It separates the folder from what's inside it.
== part guitar :: Name | What you called the file.
== part .svg :: Ending | What kind of file it is. It's part of the name.
@end

@word file ending, file endings :: The last part of a file's name, after the dot, such as `.html`.
@word ~path, paths :: The written route to a file, such as `photos/guitar.svg`.

@web html Point the page at the picture
The picture is in the folder `photos`. Fix the `src` so it shows.
== file index.html
<h1>Guitar lessons with Tomás</h1>
<img src="guitar.svg" alt="A guitar">
== lock photos/guitar.svg
<svg xmlns="http://www.w3.org/2000/svg" width="140" height="140" viewBox="0 0 140 140"><path d="M66 10h8v62h-8z" fill="#7a4a21"/><circle cx="70" cy="80" r="22" fill="#c98a3d"/><circle cx="70" cy="108" r="28" fill="#c98a3d"/><circle cx="70" cy="96" r="10" fill="#3b2410"/></svg>
== solve index.html
<h1>Guitar lessons with Tomás</h1>
<img src="photos/guitar.svg" alt="A guitar">
== wrong index.html | naming the folder but leaving out the file ending
<h1>Guitar lessons with Tomás</h1>
<img src="photos/guitar" alt="A guitar">
== tests
test('the picture shows', async () => {
  const p = screen.getByAltText('A guitar');
  await waitFor(() => expect(p.naturalWidth, 'No picture yet. Name the folder, a slash, then the whole file name').toBeGreaterThan(0));
});
test('the path goes through the photos folder', () => {
  expect(source('index.html')).toMatch(/src\s*=\s*["'](\.\/)?photos\/guitar\.svg["']/);
});
== hint
The page is outside `photos`, so the path has to start by going into it.
== hint
Write `photos`, a slash, and the full name with its ending: `photos/guitar.svg`
== why
The browser starts from the folder the page is in, then follows your path step by step.
@end

## Get your editor

### Why not a word processor?

A code editor saves the characters you type and nothing else. A word processor adds fonts and layout, which a browser can't read as your page. We'll use Visual Studio Code, often called VS Code. It's free.

@pic What ends up in the file
<svg viewBox="0 0 460 200">
<text x="110" y="24">Code editor</text>
<text x="345" y="24">Word processor</text>
<rect class="good" x="20" y="40" width="180" height="140" rx="8"/>
<text class="code" x="110" y="114">&lt;h1&gt;Hello&lt;/h1&gt;</text>
<rect class="bad" x="240" y="40" width="210" height="140" rx="8"/>
<rect class="box" x="256" y="54" width="178" height="32" rx="8"/>
<text class="soft" x="345" y="75">fonts</text>
<rect class="box" x="256" y="94" width="178" height="32" rx="8"/>
<text class="soft" x="345" y="115">page layout</text>
<rect class="box" x="256" y="134" width="178" height="32" rx="8"/>
<text x="345" y="155">your words</text>
</svg>
== alt
A code editor file holds only what you typed. A word processor file holds fonts and layout as well as your words.
@end

### Install it

| On Windows | On a Mac |
|---|---|
| Go to `code.visualstudio.com` and download it | The same |
| Open the file in your Downloads folder | If it's still a `.zip`, double click to unpack it |
| Accept the licence, click Next until Install | Drag Visual Studio Code into Applications |
| Click Finish | Open it from Applications, and choose Open if asked |

When it starts, it may ask you to sign in or set up an AI helper. You can skip that. Nothing here needs it.

Do this now, then answer.

@quiz Why not write the page in Word and name it `index.html`?
- Word can't save files with other names | It can be told to use other names. The trouble is what it puts inside.
+ Word adds its own layout information, so the file isn't the plain text you typed | Right. An editor for code saves exactly your characters.
- Browsers only open files made by VS Code | A browser doesn't care which editor you used, as long as the file is plain text.
@end

## Open a folder, then make the page

### Make the folder

First make the folder. On Windows, open File Explorer, type `%USERPROFILE%` in the address bar and press Enter. On a Mac, open Finder and choose Go, then Home. This is your **home folder**. Make a new folder there called `my-site`.

### Open it in VS Code

In VS Code, choose **File**, then **Open Folder**, and pick `my-site`. Open the folder, not a single file, so the editor can see the page and everything that belongs to it.

VS Code may ask whether you trust the folder, or show a bar that says Restricted Mode. You made this folder, so choose Trust. On the bar, that's Manage, then Trust.

### Make the page

The list on the left shows your folder. Click the **New File** button beside its name and type `index.html`. Type your page into it, with the full skeleton. If grey suggestions appear while you type, press Esc.

@inspect Three things here will cause trouble. Click them.
== html
<div class="win">
<div class="side"><p class="head">EXPLORER</p><p class="folder"><b>DOWNLOADS</b></p><p>ticket.pdf</p><p class="name">Index.HTML.txt</p><p>holiday.jpg</p></div>
<div class="main"><p class="tab">Index.HTML.txt &#9679;</p><pre>&lt;h1&gt;Guitar lessons&lt;/h1&gt;</pre></div>
</div>
== css
:host { font-family: monospace; padding: 12px; }
.win { display: flex; flex-wrap: wrap; gap: 12px; border: 1px solid #999; padding: 8px; }
p { margin: 4px 0; padding: 2px 4px; }
.tab { border-bottom: 2px solid #1668b0; }
== issues
.folder :: The wrong folder is open | This is Downloads, full of unrelated files. Make a folder for the website and open that one.
.name :: The wrong name | The last ending is `.txt`, so this is a text file to the computer. The name should be `index.html`, all in small letters.
.tab :: Not saved | The dot on the tab means the changes are only on screen. The file on your computer is still the old one.
== why
One folder for one website, `index.html` as the name of the first page, and a tab without a dot.
@end

`index.html` is a special name. When someone visits your site without naming a page, this is the one they get.

## Save, then reload

VS Code doesn't save by itself unless you switch that on. Press **Ctrl+S**, or **Cmd+S** on a Mac, and the dot on the tab goes away.

To see the page, right click `index.html` in the list and choose **Reveal in File Explorer**, or **Reveal in Finder**. Then double click the file. Your browser opens it.

@flow What each program reads
== between VS Code | The file | Your browser
== steps
1 > 2 you save, and your text goes into the file
3 > 2 you reload, and the browser reads it again
2 > 3 the text as last saved
3 . draws the page
== note
The browser never sees what's in your editor. It only sees the file.
@end

@order text You change the lesson price on the page. Put what you do in order.
== lines
Type the new price in VS Code.
Save with Ctrl+S or Cmd+S.
Switch to the browser.
Reload the page with F5, or Cmd+R on a Mac.
== why
Reloading before saving shows the old price, because the file hasn't changed yet. This is the first thing to check when a change doesn't show.
@end

## Capitals count online

Windows and most Macs treat `Guitar.jpg` and `guitar.jpg` as the same name. The computers that send websites to visitors usually don't. A picture can show on your computer and be missing for everyone else.

Give every file and folder small letters, with `-` in place of spaces.

@pic One wrong capital, two results
<svg viewBox="0 0 460 190">
<text class="soft" x="230" y="24">The page asks for Guitar.jpg. The file is guitar.jpg.</text>
<rect class="good" x="20" y="44" width="200" height="90" rx="8"/>
<text x="120" y="80">Your computer</text>
<text class="soft" x="120" y="110">picture shows</text>
<rect class="bad" x="240" y="44" width="200" height="90" rx="8"/>
<text x="340" y="80">The web server</text>
<text class="soft" x="340" y="110">no picture</text>
<text class="soft" x="230" y="170">A server is the computer that sends your site out.</text>
</svg>
== alt
The same page shows the picture on your own computer and misses it on the web server.
@end

@spot html The folder holds `photos/strings.jpg`. Which line will break once the page is online?
== code
<h1>Guitar lessons with Tomás</h1>  ~~ text on the page can have capitals and spaces, only file names matter here
<link rel="stylesheet" href="style.css">  ~~ matches `style.css` exactly
<img src="photos/Strings.jpg" alt="New strings">  <!--!!-->
== why
The file is `strings.jpg`, with a small `s`. Your computer may find it anyway, which hides the mistake until the page is online.
@end

Now finish your own folder. You need `index.html` saved in `my-site`, open in your browser, and one change that you saved and reloaded. A `style.css` next to it is welcome.

@open A friend says: "I changed the heading, reloaded the page twice, and it's still the old one." What do you ask them to check?
== model
First, whether the file is saved: a dot on the tab in VS Code means it isn't. If it is saved, check that the browser is showing the same file they're editing, for example not an old copy in Downloads. The address bar of the browser shows where the file is.
== rubric
- Asks whether the file was saved
- Asks whether the browser has the same file open as the editor
- Says to reload after saving
@end

@ask
? Can other people see my page now?
No. The browser's address starts with `file`, which means it's reading from your own computer. Putting it online comes in three lessons.
? Do I need VS Code, or will another editor do?
Any code editor that saves plain text works. These lessons name VS Code's menus, so it's the one to follow along with.
? Windows doesn't show me `.html` in File Explorer. Why?
It hides file endings unless you ask. In File Explorer, choose View, then Show, then File name extensions. VS Code always shows the whole name.
@end

@card Why do you open a folder in VS Code and not one file? :: So the editor sees the whole website: the pages, the style sheets and the pictures.
@card You changed a page and the browser shows the old one. What do you check first? :: That the file is saved, then reload.
@card Why use only small letters in file names for a website? :: The computers that send websites usually treat capitals as different letters.
