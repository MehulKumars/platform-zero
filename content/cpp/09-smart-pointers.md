---
title: unique_ptr, shared_ptr and weak_ptr
goal: Say who owns what with the types you write.
min: 30
---
A raw pointer such as `Chest*` is an address and nothing more. From the type you can't tell whether you're supposed to delete the chest, or only look at it. The standard library has pointer types that answer that question, and they follow the rules you already know: they're ordinary objects with destructors.

`std::unique_ptr<T>`, from `<memory>`, holds the address of one `T` on the heap and **deletes it in its own destructor**. `std::make_unique<T>(...)` creates the `T`, passing what's in the brackets to its constructor, and gives you the `unique_ptr` that owns it.

@predict cpp When is the chest destroyed?
#include <iostream>
#include <memory>
#include <string>
#include <utility>

struct Chest {
  std::string name;
  Chest(const char* n) : name(n) {}
  ~Chest() { std::cout << "gone: " << name << "\n"; }
};

int main() {
  auto a = std::make_unique<Chest>("map");
  {
    auto b = std::move(a);
    std::cout << "holding " << b->name << "\n";
  }
  std::cout << (a == nullptr) << "\n";
}
== options
holding map\ngone: map\n1
holding map\n0\ngone: map
holding map\ngone: map\n0
== output
holding map
gone: map
1
== why
The move handed the chest from `a` to `b`. `b` is now the owner, so the chest dies when `b` does, at the inner brace. A moved-from `unique_ptr` is guaranteed to be empty, so `a == nullptr` is true. You use `*b` and `b->name` as with a raw pointer.
@end

## One owner

A `unique_ptr` can't be copied, because two copies would both delete the same object. Its copy operations are deleted and its move operations hand the address over. So at any moment one `unique_ptr` owns the object, and you can follow the ownership by reading the moves.

@walk cpp Lending and giving
== code
void peek(const Chest& c);
void keep(std::unique_ptr<Chest> c);

int main() {
  auto mine = std::make_unique<Chest>("map");
  peek(*mine);
  keep(std::move(mine));
  bool empty = (mine == nullptr);
}
== step 5
| row Stack: main: mine → chest
| row Heap: chest "map"
`mine` is a local on the stack. It owns a chest on the heap.
== step 6
| row Stack: main: mine → chest | peek: c (a reference to the chest)
`peek` gets a reference. It can look, and it has no say over how long the chest lives. This is **lending**.
== step 7
| row Stack: main: mine = empty | keep: c → chest
A `unique_ptr` parameter taken by value is a new owner, so you have to move into it. This is **giving**.
== step 7
| row Stack: main: mine = empty
| row Heap:
| ask: keep returns without storing c anywhere. What happens to the chest? :: It's deleted, because its owner c is destroyed | It goes back to mine | It leaks
`c` was the only owner. Its destructor deletes the chest as `keep` ends.
== step 8
| empty = true
`main` still has `mine`, with nothing in it.
@end

@rule What a parameter says about ownership
| Parameter | Meaning | The caller writes |
|---|---|---|
| `const T&` or `T&` | I'll read it, or change it, during this call | `f(*p)` |
| `const T*` or `T*` | the same, and "none" is allowed | `f(p.get())` |
| `std::unique_ptr<T>` | I'm taking ownership | `f(std::move(p))` |
@end

`p.get()` gives the raw address the `unique_ptr` holds. It lends: the `unique_ptr` still owns the object and will delete it.

Most objects need no pointer at all. A local, a member or an item in a `vector` already has one clear owner. Use `unique_ptr` when the object has to live on the heap: it must outlive the scope that made it, or something needs its address to stay put while its owner moves around, or which type to create is only decided while the program runs, which the lesson on virtual functions shows.

@sort Choose how to hold it
== buckets
A plain value or container
unique_ptr
shared_ptr
T& or T* (only looking)
== items
1 A game's list of 200 high scores | A `vector<int>` owns them. There's nothing to add.
2 A node in a linked list owns the next node | One owner, on the heap, and it may be absent.
4 A function that prints a document it was given | It uses the document during the call and keeps nothing.
3 A loaded image that several windows keep, and they can close in any order | No single window can be the one that frees it. The last to let go should.
2 A factory function that creates a large sensor and hands it to the caller for good | Returning a `unique_ptr` says "this is yours now".
4 A menu item remembering which item is highlighted, when the menu owns all the items | The highlight must not destroy anything, and "none" is a possible answer.
== why
Start at the top of this list and stop at the first that works: a value, then one owner, then shared owners. Looking needs no owner.
@end

@code cpp A playlist that frees itself
Each `Node` owns the next one. Write `addFront`, `addBack` and `takeFront`, which removes the first song and returns its title, or `""` if the list is empty. Write no `delete`.
== starter
#include <memory>
#include <string>
#include <utility>
#include <vector>

struct Node {
  static inline int alive = 0;
  std::string title;
  std::unique_ptr<Node> next;
  explicit Node(const std::string& t) : title(t) { ++alive; }
  ~Node() { --alive; }
};

class Playlist {
public:
  void addFront(const std::string& title) {}
  void addBack(const std::string& title) {}
  std::string takeFront() { return ""; }
  std::vector<std::string> titles() const {
    std::vector<std::string> out;
    for (const Node* n = head_.get(); n != nullptr; n = n->next.get()) out.push_back(n->title);
    return out;
  }

private:
  std::unique_ptr<Node> head_;
};
== solution
#include <memory>
#include <string>
#include <utility>
#include <vector>

struct Node {
  static inline int alive = 0;
  std::string title;
  std::unique_ptr<Node> next;
  explicit Node(const std::string& t) : title(t) { ++alive; }
  ~Node() { --alive; }
};

class Playlist {
public:
  void addFront(const std::string& title) {
    auto node = std::make_unique<Node>(title);
    node->next = std::move(head_);
    head_ = std::move(node);
  }
  void addBack(const std::string& title) {
    if (!head_) {
      head_ = std::make_unique<Node>(title);
      return;
    }
    Node* last = head_.get();
    while (last->next) last = last->next.get();
    last->next = std::make_unique<Node>(title);
  }
  std::string takeFront() {
    if (!head_) return "";
    std::string title = head_->title;
    head_ = std::move(head_->next);
    return title;
  }
  std::vector<std::string> titles() const {
    std::vector<std::string> out;
    for (const Node* n = head_.get(); n != nullptr; n = n->next.get()) out.push_back(n->title);
    return out;
  }

private:
  std::unique_ptr<Node> head_;
};
== tests
{
  Playlist p;
  check("empty list", p.takeFront(), string(""));
  p.addBack("b");
  p.addFront("a");
  p.addBack("c");
  check("order", p.titles(), vector<string>{"a", "b", "c"});
  check("three nodes exist", Node::alive, 3);
  check("takes the first", p.takeFront(), string("a"));
  check("the rest stay", p.titles(), vector<string>{"b", "c"});
  check("the taken node was destroyed", Node::alive, 2);
}
check("the list frees every node", Node::alive, 0);
== wrong
#include <memory>
#include <string>
#include <utility>
#include <vector>
struct Node {
  static inline int alive = 0;
  std::string title;
  std::unique_ptr<Node> next;
  explicit Node(const std::string& t) : title(t) { ++alive; }
  ~Node() { --alive; }
};
class Playlist {
public:
  void addFront(const std::string& title) { head_ = std::make_unique<Node>(title); }
  void addBack(const std::string& title) {
    if (!head_) { head_ = std::make_unique<Node>(title); return; }
    Node* last = head_.get();
    while (last->next) last = last->next.get();
    last->next = std::make_unique<Node>(title);
  }
  std::string takeFront() {
    if (!head_) return "";
    std::string title = head_->title;
    head_ = std::move(head_->next);
    return title;
  }
  std::vector<std::string> titles() const {
    std::vector<std::string> out;
    for (const Node* n = head_.get(); n != nullptr; n = n->next.get()) out.push_back(n->title);
    return out;
  }
private:
  std::unique_ptr<Node> head_;
};
== hint
An empty `unique_ptr` counts as false, so `if (!head_)` means "no songs".
== hint
For `addFront`, make the new node, move the old `head_` into its `next`, then move the new node into `head_`. Assigning to `head_` first would delete the old list.
== hint
To walk to the end you only look, so use a raw `Node*` from `get()`. For `takeFront`, copy the title, then `head_ = std::move(head_->next);`.
== why
`head_ = std::move(head_->next)` takes the second node out of the first and then deletes the first, which by now owns nothing. Every node has one owner, so no node is deleted twice and none is forgotten.
@end

## Several owners

`std::shared_ptr<T>` allows copies. All the copies share a small record that counts them. Each copy adds one, each destroyed copy takes one away, and the one that reaches zero deletes the object. `std::make_shared<T>(...)` creates one, and `use_count()` shows the count.

`std::weak_ptr<T>` points at a shared object **without counting**. It can't be dereferenced. You call `lock()`, which gives a `shared_ptr` that keeps the object alive while you use it, or an empty one if the object is already gone.

@predict cpp
#include <iostream>
#include <memory>
#include <utility>

int main() {
  auto a = std::make_shared<int>(1);
  std::cout << a.use_count() << " ";
  {
    auto b = a;
    std::weak_ptr<int> w = a;
    std::cout << a.use_count() << " ";
  }
  std::cout << a.use_count() << " ";
  auto c = std::move(a);
  std::cout << c.use_count() << " " << a.use_count() << "\n";
}
== output
1 2 1 1 0
== why
Copying to `b` makes 2, and the `weak_ptr` adds nothing. `b` goes at the brace. Moving into `c` hands over one share without adding any, and leaves `a` empty, which counts as 0.
@end

@why Why unique_ptr is the one to reach for first
The C++ Core Guidelines say to prefer `unique_ptr` unless you need to share. With one owner you can tell from the code when the object dies. With shared owners it dies when the last one lets go, which may be in a part of the program you aren't looking at.

Sharing also costs something: a count has to be stored, and updated on every copy. The count is updated safely even when several threads copy their own `shared_ptr`s, which makes it slower than an ordinary addition. That safety covers the **count**. The object itself gets no protection.
@end

@quiz Which of these end up deleting something twice? Choose all.
+ `int* raw = new int(1); std::shared_ptr<int> a(raw); std::shared_ptr<int> b(raw);` | Each one built from a raw address starts its own count of 1. Neither knows about the other, so both delete.
- `auto a = std::make_shared<int>(1); auto b = a;` | Copying a `shared_ptr` shares its count, which is the right way to add an owner.
+ `auto a = std::make_unique<int>(1); std::unique_ptr<int> b(a.get());` | `get()` only lends the address. `b` now believes it's the owner too.
- `auto a = std::make_unique<int>(1); int* p = a.get(); *p = 2;` | `p` only looks and writes. Nobody deletes through it.
@end

## Cycles never reach zero

@walk cpp Two objects that keep each other
== code
struct Node { std::shared_ptr<Node> other; };

{
  auto a = std::make_shared<Node>();
  auto b = std::make_shared<Node>();
  a->other = b;
  b->other = a;
}
== step 4 5
| row Stack: a → node 1 | b → node 2
| row Heap: node 1 (count 1) | node 2 (count 1)
Two nodes, each with one owner on the stack.
== step 6
| row Heap: node 1 (count 1) → node 2 | node 2 (count 2)
Node 1 now owns node 2 as well.
== step 7
| row Heap: node 1 (count 2) → node 2 | node 2 (count 2) → node 1
And node 2 owns node 1.
== step 8
| row Stack:
| row Heap: node 1 (count 1) → node 2 | node 2 (count 1) → node 1
| ask: Which node is deleted at the brace? :: Neither | Both | The one created second
`a` and `b` are destroyed, so each count drops by one, to 1. Neither reaches 0. Nothing in the program can get to the nodes, and they stay until it ends.
@end

This is a leak with no `new` and no missing `delete`. The fix is to decide which direction **owns**, and make the other one a `weak_ptr` or a raw pointer.

@spot cpp A team and its players are never freed. Which line creates the cycle?
== code
struct Team;

struct Player {
  std::string name;
  std::shared_ptr<Team> team; //!!
};

struct Team {
  std::vector<std::shared_ptr<Player>> players;  ~~ a team keeping its players alive is the direction that should own
};

void build() {
  auto team = std::make_shared<Team>();  ~~ one owner, destroyed at the end of build
  auto p = std::make_shared<Player>();
  p->team = team;  ~~ this is where the cycle closes, but it only does what the type allows
  team->players.push_back(p);
}
== why
The team owns the player and the player owns the team. A player only needs to know which team it's on, so the member should be `std::weak_ptr<Team>`.
@end

@code cpp Break the cycle
Run as written, a club and its member are never destroyed. Change `Member::club` so they are, and finish `clubName` so it returns the club's name, or `"none"` if the club no longer exists or was never joined.
== starter
#include <memory>
#include <string>
#include <vector>

struct Club;

struct Member {
  static inline int alive = 0;
  std::shared_ptr<Club> club;
  Member() { ++alive; }
  ~Member() { --alive; }
  std::string clubName() const;
};

struct Club {
  static inline int alive = 0;
  std::string name;
  std::vector<std::shared_ptr<Member>> members;
  explicit Club(const std::string& n) : name(n) { ++alive; }
  ~Club() { --alive; }
};

std::string Member::clubName() const { return "none"; }

void join(const std::shared_ptr<Club>& c, const std::shared_ptr<Member>& m) {
  m->club = c;
  c->members.push_back(m);
}
== solution
#include <memory>
#include <string>
#include <vector>

struct Club;

struct Member {
  static inline int alive = 0;
  std::weak_ptr<Club> club;
  Member() { ++alive; }
  ~Member() { --alive; }
  std::string clubName() const;
};

struct Club {
  static inline int alive = 0;
  std::string name;
  std::vector<std::shared_ptr<Member>> members;
  explicit Club(const std::string& n) : name(n) { ++alive; }
  ~Club() { --alive; }
};

std::string Member::clubName() const {
  if (auto c = club.lock()) return c->name;
  return "none";
}

void join(const std::shared_ptr<Club>& c, const std::shared_ptr<Member>& m) {
  m->club = c;
  c->members.push_back(m);
}
== tests
auto solo = make_shared<Member>();
check("no club yet", solo->clubName(), string("none"));
{
  auto c = make_shared<Club>("Chess");
  join(c, solo);
  join(c, make_shared<Member>());
  check("knows its club", solo->clubName(), string("Chess"));
}
check("the club is destroyed", Club::alive, 0);
check("the member nobody else holds is destroyed", Member::alive, 1);
check("the club is gone, safely", solo->clubName(), string("none"));
== wrong
#include <memory>
#include <string>
#include <vector>
struct Club;
struct Member {
  static inline int alive = 0;
  std::shared_ptr<Club> club;
  Member() { ++alive; }
  ~Member() { --alive; }
  std::string clubName() const;
};
struct Club {
  static inline int alive = 0;
  std::string name;
  std::vector<std::shared_ptr<Member>> members;
  explicit Club(const std::string& n) : name(n) { ++alive; }
  ~Club() { --alive; }
};
std::string Member::clubName() const { if (club) return club->name; return "none"; }
void join(const std::shared_ptr<Club>& c, const std::shared_ptr<Member>& m) { m->club = c; c->members.push_back(m); }
== hint
Who should keep whom alive? The club holds its members. The member only needs to find the club.
== hint
Make `club` a `std::weak_ptr<Club>`. `join` can stay as it is.
== hint
`if (auto c = club.lock()) return c->name;` creates `c` inside the `if`, and the test is whether it holds anything.
== why
`lock()` does the check and takes a share in one step, so the club can't disappear between your test and your use of its name.
@end

The last exercise of this unit uses everything: owners, lending, moving and a pointer that only looks.

@code cpp Folders that know their parent
A `Folder` owns its subfolders. Each subfolder also remembers its parent, without owning it.

- `add(name)` creates a subfolder and returns a pointer to it.
- `path()` returns the names from the top down, such as `"home/photos"`.
- `detach(child)` removes that direct subfolder and hands ownership to the caller, with its `parent` set to `nullptr`. It returns an empty pointer if `child` isn't a direct subfolder.
- `attach(folder)` takes ownership of a detached folder.
== starter
#include <memory>
#include <string>
#include <utility>
#include <vector>

struct Folder {
  static inline int alive = 0;
  std::string name;
  Folder* parent = nullptr;
  std::vector<std::unique_ptr<Folder>> children;

  explicit Folder(const std::string& n) : name(n) { ++alive; }
  ~Folder() { --alive; }

  Folder* add(const std::string& childName) { return nullptr; }
  std::string path() const { return name; }
  std::unique_ptr<Folder> detach(Folder* child) { return nullptr; }
  void attach(std::unique_ptr<Folder> folder) {}
};
== solution
#include <memory>
#include <string>
#include <utility>
#include <vector>

struct Folder {
  static inline int alive = 0;
  std::string name;
  Folder* parent = nullptr;
  std::vector<std::unique_ptr<Folder>> children;

  explicit Folder(const std::string& n) : name(n) { ++alive; }
  ~Folder() { --alive; }

  Folder* add(const std::string& childName) {
    auto folder = std::make_unique<Folder>(childName);
    Folder* view = folder.get();
    attach(std::move(folder));
    return view;
  }
  std::string path() const {
    return parent == nullptr ? name : parent->path() + "/" + name;
  }
  std::unique_ptr<Folder> detach(Folder* child) {
    for (std::size_t i = 0; i < children.size(); i++) {
      if (children[i].get() == child) {
        auto out = std::move(children[i]);
        children.erase(children.begin() + i);
        out->parent = nullptr;
        return out;
      }
    }
    return nullptr;
  }
  void attach(std::unique_ptr<Folder> folder) {
    folder->parent = this;
    children.push_back(std::move(folder));
  }
};
== tests
{
  Folder home("home");
  Folder* photos = home.add("photos");
  Folder* work = home.add("work");
  check("add returns the new folder", photos != nullptr && work != nullptr, true);
  if (photos != nullptr && work != nullptr) {
    Folder* trip = photos->add("trip");
    check("path from the top", trip->path(), string("home/photos/trip"));
    check("only direct subfolders can be detached", home.detach(trip) == nullptr, true);
    auto taken = home.detach(photos);
    check("the caller now owns it", taken.get() == photos && home.children.size() == 1, true);
    check("a detached folder has no parent", trip->path(), string("photos/trip"));
    work->attach(std::move(taken));
    check("paths follow the move", trip->path(), string("home/work/photos/trip"));
    check("nothing was copied or lost", Folder::alive, 4);
    { auto gone = home.detach(work); }
    check("dropping the owner destroys the whole branch", Folder::alive, 1);
  }
}
check("nothing left", Folder::alive, 0);
== wrong
#include <memory>
#include <string>
#include <utility>
#include <vector>
struct Folder {
  static inline int alive = 0;
  std::string name;
  Folder* parent = nullptr;
  std::vector<std::unique_ptr<Folder>> children;
  explicit Folder(const std::string& n) : name(n) { ++alive; }
  ~Folder() { --alive; }
  Folder* add(const std::string& childName) {
    auto folder = std::make_unique<Folder>(childName);
    Folder* view = folder.get();
    attach(std::move(folder));
    return view;
  }
  std::string path() const { return parent == nullptr ? name : parent->path() + "/" + name; }
  std::unique_ptr<Folder> detach(Folder* child) {
    for (std::size_t i = 0; i < children.size(); i++) {
      if (children[i].get() == child) {
        auto out = std::move(children[i]);
        children.erase(children.begin() + i);
        return out;
      }
    }
    return nullptr;
  }
  void attach(std::unique_ptr<Folder> folder) { folder->parent = this; children.push_back(std::move(folder)); }
};
== hint
Get `add` working first: make the `unique_ptr`, keep a raw copy of the address with `get()`, then move the owner into `children`.
== hint
`path` can call itself: a folder with no parent is its own path, and any other is its parent's path, a slash and its name.
== hint
In `detach`, find the index whose `get()` equals `child`. Move that item into a local, remove the now empty slot with `children.erase(children.begin() + i)`, clear `parent`, and return the local.
== why
Ownership runs one way, from parent to child, so there's no cycle. The raw `parent` pointer is safe because a child can't outlive the parent that owns it, and `detach`, the one way out, clears it. Moving a whole branch moves one address, and every folder inside stays where it was on the heap.
@end

@deep Finer points
`p.release()` gives up ownership and returns the raw pointer. After it, nothing will delete the object unless you do, so don't confuse it with `get()`.

`make_shared` usually puts the object and its count in one heap block, which saves an allocation. One side effect: while a `weak_ptr` still exists, that block can't be returned, although the object in it has been destroyed.

A very long list of `unique_ptr` nodes destroys itself by recursion: each node's destructor destroys the next. With hundreds of thousands of nodes that can overflow the stack, and the list class then needs a destructor that unlinks them in a loop.
@end

@ask
? Is shared_ptr the safe choice when I'm not sure?
It hides the question instead of answering it, and it can leak through cycles. Try to name one owner. If you truly can't, share.
? Can I pass a shared_ptr by reference?
Take `const T&` if you only use the object. Take `std::shared_ptr<T>` by value only if the function keeps a share.
? Do I ever need new now?
Rarely. `make_unique` and `make_shared` cover ordinary code. You'll still read `new` in older programs and inside classes that manage memory themselves.
@end

@card Which smart pointer by default? :: <code>unique_ptr</code>: one owner, and you can tell from the code when the object dies.
@card Does <code>get()</code> transfer ownership? :: No. It lends the raw address, and the smart pointer still deletes the object.
@card Why do two <code>shared_ptr</code>s pointing at each other leak? :: Each keeps the other's count at 1 or more, so neither is ever deleted.
@card What does <code>weak_ptr::lock()</code> give? :: A <code>shared_ptr</code> to the object, or an empty one if it's already destroyed.
