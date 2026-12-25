---
title: From source file to program
goal: Tell a compile error, a link error and a runtime failure apart.
min: 22
---
You save a C++ file. Nothing can run it yet, because your processor doesn't understand C++. A program called a **compiler** has to translate it into machine instructions first, and only the result can be run.

That happens in several stages, and each stage has its own kind of error. If you know which stage complained, you know where to look.

## The smallest program

```cpp
#include <iostream>

int main() {
  std::cout << "Ready" << "\n";
}
```

Line by line:

- `#include <iostream>` brings in the declarations for input and output. More on that word soon.
- `int main()` is the function where your program starts. `int` says it hands back a whole number to the operating system. `main` alone may promise a number and still leave out the `return`. It then returns 0, which means "all went well".
- `{` and `}` mark where the function body starts and ends. Indentation is for people. The compiler ignores it.
- `std::cout` is the screen, `<<` sends a value to it, and `"\n"` ends the line.
- `std::` says that `cout` comes from the **standard library**, the code that ships with every C++ compiler. It's a namespace, a family name that keeps the library's names apart from yours.
- `;` ends a statement. Leaving one out is an error, even at the end of a line.

@predict cpp What does this print?
#include <iostream>

void brew() {
  std::cout << "brew\n";
}

void pour() {
  std::cout << "pour\n";
}

int main() {
  std::cout << "start\n";
  pour();
  brew();
}
== options
brew\npour\nstart\npour\nbrew
start\npour\nbrew
start\nbrew\npour
== output
start
pour
brew
== why
The program starts at `main`, wherever `main` sits in the file. `brew` and `pour` are above it, but writing a function doesn't run it. They run when `main` calls them, in the order of the calls.
== step 11
`main` is where execution begins. Nothing above it has run.
== step 12
| out: start
The first statement in `main`.
== step 13
| out: pour
The call jumps into `pour`, runs its body and comes back.
== step 14
| out: brew
Then the same for `brew`.
@end

## Declarations and definitions

The compiler reads a file from top to bottom, once. When it meets `pour();`, it must already know that `pour` exists, what it takes and what it gives back. Otherwise it stops with an error such as `use of undeclared identifier 'pour'`.

You can tell it that without writing the whole function:

```cpp
void pour();            // declaration: this function exists

int main() { pour(); }  // fine, the compiler knows enough

void pour() {           // definition: here is what it does
  // ...
}
```

@rule Declarations, definitions and how many of each
1. A **declaration** says a name exists and what type it has: `int area(int width, int height);`
2. A **definition** provides the thing itself, for a function its body. A definition also counts as a declaration.
3. A name must be declared **above** the line that uses it, in that file.
4. You may repeat a declaration as often as you like.
5. An ordinary function needs **exactly one** definition in the whole program. This is called the **one definition rule**.
@end

@spot cpp The compiler rejects one line. Which one?
== code
#include <iostream>
#include <string>

double toFahrenheit(double c) {  ~~ it is defined above the place that uses it
  return c * 9 / 5 + 32;
}

int main() {
  std::cout << toFahrenheit(20) << "\n";  ~~ toFahrenheit has been declared by now
  std::cout << describe(20) << "\n"; //!!
}

std::string describe(double c) {  ~~ a correct definition that comes too late for main
  if (c > 25) return "hot";
  return "mild";
}
== why
When the compiler reaches the call, it hasn't seen the name `describe` yet. It doesn't read ahead. Add `std::string describe(double c);` above `main`, or move the whole function up.
@end

## More than one file

Real programs are split up. Here's one in three files:

```cpp
// area.h, the header: declarations that other files need
#pragma once
int area(int width, int height);
```

```cpp
// area.cpp: the definition
#include "area.h"
int area(int width, int height) { return width * height; }
```

```cpp
// main.cpp: the user
#include <iostream>
#include "area.h"
int main() { std::cout << area(3, 4) << "\n"; }
```

On your own machine you'd build it with `clang++ -std=c++20 -Wall -Wextra main.cpp area.cpp -o garden`. Here is what that command does.

@walk text Building the program
== step
| row Files: main.cpp | area.cpp | area.h
Three text files. Only the `.cpp` files are compiled. A header is never handed to the compiler on its own.
== step
| row Translation units: main.cpp + iostream + area.h | area.cpp + area.h
The **preprocessor** runs first. It handles the lines that start with `#`. For `#include` it pastes the whole text of the named file at that spot. The result of one `.cpp` after all the pasting is a **translation unit**.
== step
| row Object files: main.o (needs area) | area.o (provides area)
| ask: main.cpp has only a declaration of area. Can it be compiled? :: Yes, a declaration is enough to check the call | No, the compiler needs the body | Only if area.cpp is compiled first
The **compiler** turns each translation unit into an **object file** of machine code, checking types as it goes. It works on one unit at a time and knows nothing about the others. `main.o` contains a note that says "call `area`, address to be filled in".
== step
| row Program: garden
The **linker** joins the object files and the library. It finds the definition of every name that was used and fills in the addresses. If a definition is missing, or there are two, it fails here.
== step
| out: 12
Now you have a program. You run it, and only now does any of your code execute.
@end

`#include <...>` looks among the library's headers, and `#include "..."` looks next to your own file first. `#pragma once` tells the preprocessor to paste a header only once per translation unit, even if two other headers include it.

So `#include` is nothing like `import` in Python. It doesn't run a module or create a namespace. It copies text. That's why a header holds declarations: if `area.h` contained the body of `area`, both `.cpp` files would get a copy, and the linker would find two definitions.

(Two things are allowed to have their body in a header: templates, which you'll meet later, and functions marked `inline`, which promises the linker that all the copies are the same.)

@why Why compile each file alone
C++ took this scheme from C. Compiling files one by one means that after you change `area.cpp`, only that file is compiled again, and then everything is linked. In a program with thousands of files that's the difference between seconds and hours.

The price is headers. Because the compiler can't look into other files, you write each shared function twice, as a declaration and as a definition, and keep the two in step. C++20 added **modules** to improve on this. This course doesn't use them, and a great deal of existing code is built on headers.
@end

@quiz `area.cpp` and `main.cpp` both compile without errors. The linker says `undefined symbol: area(int, int)`. (Some linkers say "undefined reference".) Which of these could cause it?
+ The command was `clang++ main.cpp -o garden`, without `area.cpp` | The declaration satisfied the compiler, and then the linker had nothing to connect the call to.
- A semicolon is missing in `main.cpp` | That would have stopped the compiler, so linking would never have started.
+ `area.cpp` defines `int area(int side)` with one parameter | C++ lets two functions share a name if their parameters differ. So this is a different function, and `area(int, int)` still has no body.
- `main.cpp` forgot to include `area.h` | Then the compiler would say the name is undeclared. It would fail earlier.
@end

## Three kinds of failure

| Stage | What it can catch | Typical message |
|---|---|---|
| Compile | grammar, unknown names, wrong types in one file | `error: expected ';'`, with a file and line |
| Link | a definition that's missing or doubled | `undefined symbol`, `duplicate symbol`, usually no line |
| Run time | things that depend on values | a crash, a wrong answer, or sometimes nothing visible |

A **warning** is different from an error: the program is still built. `-Wall -Wextra` switch on many useful warnings, despite the name "all" not every one. `-Werror` turns warnings into errors, so nobody can ignore them. Professionals build with all three.

@sort Which stage reports each problem?
== buckets
Compiler
Linker
Run time
== items
1 A closing bracket is missing | It's a grammar mistake in one file.
2 `int score();` is declared and called, but no file defines it | Each call type-checks against the declaration. Only the linker sees that there's no body anywhere.
3 A number typed by the user is used to divide, and they type 0 | The value doesn't exist until the program runs.
1 `int n = "seven";` | The types don't fit, and the compiler checks types.
2 Two `.cpp` files each define `int version()` | Each file is fine alone. Together they break the one definition rule.
1 A function is called above its first declaration | The compiler reads top to bottom.
3 A loop reads the eleventh item of a list of ten | It compiles and links. C++ doesn't check this for you.
== why
The compiler sees one translation unit at a time, the linker sees all of them, and neither sees the values your program will meet.
@end

@order cpp Build a program in which `main` comes before the body of `greet`
== lines
#include <iostream>
#include <string>
void greet(std::string name);
int main() {
  greet("Ada");
}
void greet(std::string name) {
  std::cout << "Hello, " << name << "\n";
}
== output
Hello, Ada
== why
Headers first, because the lines below use names from them. Then the declaration, so that `main` can call `greet`. The definition can then sit anywhere at file level, here at the bottom.
@end

The exercises on this site compile one file, and add the common `#include` lines and `using namespace std;` in front of your code. So a forgotten header won't fail here. It will on your machine.

@code cpp Three errors, one at a time
This file has three compile errors. The checker shows you the first one. Fix it, run again, and read the next. `boxes` should give the number of boxes of 6 needed to hold the fruit.
== starter
#include <iostream>

int basketTotal(int apples, int pears) {
  int total = apples + pears
  return totl;
}

int boxes(int fruit) {
  return roundUp(fruit, 6);
}

int roundUp(int n, int per) {
  return (n + per - 1) / per;
}
== solution
#include <iostream>

int roundUp(int n, int per);

int basketTotal(int apples, int pears) {
  int total = apples + pears;
  return total;
}

int boxes(int fruit) {
  return roundUp(fruit, 6);
}

int roundUp(int n, int per) {
  return (n + per - 1) / per;
}
== tests
check("3 apples and 4 pears", basketTotal(3, 4), 7);
check("12 fruit fill 2 boxes", boxes(12), 2);
check("13 fruit need 3 boxes", boxes(13), 3);
== wrong
int basketTotal(int apples, int pears) {
  int total = apples + pears;
  return total;
}
int boxes(int fruit) {
  return fruit / 6;
}
== hint
The first message is about a missing `;`. Look at the end of the line it names.
== hint
An "undeclared identifier" is a name the compiler hasn't seen. Is it misspelled, or does it only appear further down?
== hint
`roundUp` is defined below its caller. Add `int roundUp(int n, int per);` above `boxes`.
== why
Fix errors from the top. One early mistake can confuse the compiler about the lines after it, so later messages may disappear by themselves.
@end

@code cpp One twice, one never
Imagine these parts came from different files. The stage that fails will tell you which mistake you're looking at. The rules: a ticket costs 5 for anyone **under 12** and 9 for everyone else. A group of 5 or more people gets 4 off its total.
== starter
// from tickets.h
int price(int age);
int groupPrice(int adults, int children);

// from tickets.cpp
int price(int age) {
  if (age < 10) return 5;
  return 9;
}

// from discounts.cpp
int price(int age) {
  if (age < 12) return 5;
  return 9;
}
== solution
// from tickets.h
int price(int age);
int groupPrice(int adults, int children);

// from discounts.cpp
int price(int age) {
  if (age < 12) return 5;
  return 9;
}

int groupPrice(int adults, int children) {
  int sum = adults * price(30) + children * price(8);
  if (adults + children >= 5) sum = sum - 4;
  return sum;
}
== tests
check("an 11 year old pays 5", price(11), 5);
check("a 12 year old pays 9", price(12), 9);
check("2 adults and 1 child", groupPrice(2, 1), 23);
check("5 people get 4 off", groupPrice(3, 2), 33);
== wrong
int price(int age) {
  if (age < 10) return 5;
  return 9;
}
int groupPrice(int adults, int children) {
  int sum = adults * 9 + children * 5;
  if (adults + children >= 5) sum = sum - 4;
  return sum;
}
== hint
The first complaint is `redefinition of 'price'`. Keep the one that follows the rule about age.
== hint
After that, the build gets further and the linker reports `undefined symbol: groupPrice(int, int)`. It's declared, and nothing defines it.
== hint
Write `int groupPrice(int adults, int children) { ... }`: add up the two kinds of ticket, then take 4 off if there are 5 or more people.
== why
In one file the compiler catches the double definition. Spread over two `.cpp` files, each would compile alone and the **linker** would report it. The missing definition can only be noticed by the linker, because another file might have had it.
@end

@deep What else the preprocessor does
It also handles **macros**. `#define LIMIT 100` makes it replace the word `LIMIT` with `100` in the text below, before the compiler sees anything. Macros can take arguments, and they know nothing about types or scopes. That leads to surprises: with `#define DOUBLE(x) x + x`, the line `DOUBLE(2) * 3` becomes `2 + 2 * 3`, which is 8. In modern C++ you use constants and functions instead, and meet macros mostly as `#pragma once` or in older code.
@end

@ask
? Why does `main` return `int` if I never return anything?
The operating system receives that number when your program ends, and 0 means success. The language lets `main` alone leave out `return 0;`.
? Can I write `using namespace std;` and skip `std::`?
You can, and short examples often do. It pours hundreds of library names into yours, so one of your own names can clash with one you didn't know about. Don't put it in a header, where it would affect every file that includes it.
? Which compiler do people use?
Mostly GCC, Clang and Microsoft's MSVC. This site runs Clang.
@end

@card What does <code>#include</code> do? :: The preprocessor pastes the text of the named file at that spot.
@card A program fails with "undefined symbol". What's wrong? :: A name was declared and used, but the linker found no definition: it's missing, its parameters differ, or its file isn't in the build.
@card What is the one definition rule for an ordinary function? :: Exactly one definition in the whole program. Declarations may repeat.
