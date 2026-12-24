---
kind: capstone
title: Text search engine
pitch: Build the index behind a search box, with ranking and suggestions, then shrink it and measure what you saved.
line: cpp
kit: cpp
level: 3
hours: 6
skills: inverted index, ranking, ordered maps, variable length encoding, memory measurement
needs: cpp/stl, cpp/memory-raii, cpp/cache
stretch: Store word positions and support "exact phrase" search; Remove and replace documents; Skip ahead in long posting lists instead of decoding every entry
---
A company that sells kitchen appliances has a few thousand help articles. Its search box runs `find` over every article for every keystroke, returns them in the order they were written, and the support team has given up on it. Priya wants it replaced with a small C++ library that runs on the same modest machine as everything else.

"People type two or three words and expect the best article first," she says. "They give up halfway through a word, so suggest the rest. Some of our articles are about the café range, so don't butcher the accents. And the box it runs on is small, so I want to know what the index costs in memory, with a number."

The top of the file counts every byte the program has allocated and not freed. `liveBytes()` reads it, and the last part uses it.

@start
== starter
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <cstdlib>
#include <map>
#include <new>
#include <string>
#include <utility>
#include <vector>

// ---------- memory meter. Leave this as it is. ----------
static std::size_t g_live = 0;
std::size_t liveBytes() { return g_live; }
void* operator new(std::size_t n) {
  char* block = static_cast<char*>(std::malloc(n + 16));
  if (!block) std::abort();
  *reinterpret_cast<std::size_t*>(block) = n;
  g_live += n;
  return block + 16;
}
void operator delete(void* p) noexcept {
  if (!p) return;
  char* block = static_cast<char*>(p) - 16;
  g_live -= *reinterpret_cast<std::size_t*>(block);
  std::free(block);
}
void operator delete(void* p, std::size_t) noexcept { operator delete(p); }
void* operator new(std::size_t n, const std::nothrow_t&) noexcept { return operator new(n); }
void operator delete(void* p, const std::nothrow_t&) noexcept { operator delete(p); }
// ---------------------------------------------------------

std::vector<std::string> tokenize(const std::string& text) {
  return {};
}

// Press Run to try things here. The checks don't need it.
int main() {
    return 0;
}
@end

@milestone Cut text into words
Write `tokenize(text)`, returning the words in order.

- ASCII letters become lower case. Letters and digits make words, and anything else splits them.
- An apostrophe is dropped without splitting, so `won't` becomes `wont`.
- Bytes of 128 and above are part of the word. That keeps `café` in one piece.
== tests
{
using W = std::vector<std::string>;
check("lower case, split on anything else", tokenize("Descale the kettle, THEN rinse!"), W{"descale", "the", "kettle", "then", "rinse"});
check("an apostrophe doesn't split a word", tokenize("won't heat"), W{"wont", "heat"});
check("accented words stay whole", tokenize("the café range"), W{"the", "café", "range"});
check("numbers are words too", tokenize("model KX-200 (2024)"), W{"model", "kx", "200", "2024"});
check("nothing but punctuation", tokenize(" -- !? "), W{});
}
== hint
Walk the text one character at a time, building up the current word.
== hint
Loop with `unsigned char`. A plain `char` holding part of `é` may be negative, and then comparisons with 128 go wrong.
== hint
When you meet a separator, push the word if it isn't empty and start again. Don't forget the last word after the loop.
== solution
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <cstdlib>
#include <map>
#include <new>
#include <string>
#include <utility>
#include <vector>

// ---------- memory meter. Leave this as it is. ----------
static std::size_t g_live = 0;
std::size_t liveBytes() { return g_live; }
void* operator new(std::size_t n) {
  char* block = static_cast<char*>(std::malloc(n + 16));
  if (!block) std::abort();
  *reinterpret_cast<std::size_t*>(block) = n;
  g_live += n;
  return block + 16;
}
void operator delete(void* p) noexcept {
  if (!p) return;
  char* block = static_cast<char*>(p) - 16;
  g_live -= *reinterpret_cast<std::size_t*>(block);
  std::free(block);
}
void operator delete(void* p, std::size_t) noexcept { operator delete(p); }
void* operator new(std::size_t n, const std::nothrow_t&) noexcept { return operator new(n); }
void operator delete(void* p, const std::nothrow_t&) noexcept { operator delete(p); }
// ---------------------------------------------------------

std::vector<std::string> tokenize(const std::string& text) {
  std::vector<std::string> words;
  std::string word;
  for (unsigned char c : text) {
    if (c >= 'A' && c <= 'Z') word += static_cast<char>(c - 'A' + 'a');
    else if ((c >= 'a' && c <= 'z') || (c >= '0' && c <= '9') || c >= 128) word += static_cast<char>(c);
    else if (c != '\'' && !word.empty()) {
      words.push_back(word);
      word.clear();
    }
  }
  if (!word.empty()) words.push_back(word);
  return words;
}

// Press Run to try things here. The checks don't need it.
int main() {
    return 0;
}
== why
Indexing and searching both use this one function, so they can't disagree about what a word is. Treating high bytes as letters is a shortcut with a limit: `CAFÉ` won't match `café`, because lower casing non-ASCII text needs Unicode tables. Say that out loud to Priya instead of letting her find it.
@end

@milestone An inverted index
Scanning every article for every search is the thing you're replacing. Write a class `Index` that keeps, for each word, the documents containing it.

- `int add(const std::string& text)` stores a document and returns its id: 0, 1, 2 and so on.
- `std::vector<int> search(const std::string& query) const` returns the ids of documents containing **all** the query's words, smallest first. A query with no words matches nothing.

Store how many times each word appears in each document. You'll need it next.
== tests
{
using V = std::vector<int>;
Index ix;
const int a = ix.add("Descale the kettle monthly");
ix.add("Clean the toaster tray");
ix.add("The kettle will not boil. Descale it, then descale again.");
check("ids count up from 0", a, 0);
check("finds every document with the word", ix.search("kettle"), V{0, 2});
check("all the words must be there", ix.search("descale BOIL"), V{2});
check("a word repeated in a document lists it once", ix.search("descale"), V{0, 2});
check("an unknown word matches nothing", ix.search("kettle blender"), V{});
check("an empty search matches nothing", ix.search("  "), V{});
}
== hint
A `std::map<std::string, std::vector<std::pair<int, int>>>` from word to `(document, count)` does it.
== hint
Ids only grow, so if the last entry of a word's list is this document, add to its count. Otherwise append.
== hint
Each list is already sorted by id. `std::set_intersection` of two sorted lists gives the documents in both.
== solution
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <cstdlib>
#include <map>
#include <new>
#include <string>
#include <utility>
#include <vector>

// ---------- memory meter. Leave this as it is. ----------
static std::size_t g_live = 0;
std::size_t liveBytes() { return g_live; }
void* operator new(std::size_t n) {
  char* block = static_cast<char*>(std::malloc(n + 16));
  if (!block) std::abort();
  *reinterpret_cast<std::size_t*>(block) = n;
  g_live += n;
  return block + 16;
}
void operator delete(void* p) noexcept {
  if (!p) return;
  char* block = static_cast<char*>(p) - 16;
  g_live -= *reinterpret_cast<std::size_t*>(block);
  std::free(block);
}
void operator delete(void* p, std::size_t) noexcept { operator delete(p); }
void* operator new(std::size_t n, const std::nothrow_t&) noexcept { return operator new(n); }
void operator delete(void* p, const std::nothrow_t&) noexcept { operator delete(p); }
// ---------------------------------------------------------

std::vector<std::string> tokenize(const std::string& text) {
  std::vector<std::string> words;
  std::string word;
  for (unsigned char c : text) {
    if (c >= 'A' && c <= 'Z') word += static_cast<char>(c - 'A' + 'a');
    else if ((c >= 'a' && c <= 'z') || (c >= '0' && c <= '9') || c >= 128) word += static_cast<char>(c);
    else if (c != '\'' && !word.empty()) {
      words.push_back(word);
      word.clear();
    }
  }
  if (!word.empty()) words.push_back(word);
  return words;
}

// Which documents hold a word, and how often.
using Postings = std::vector<std::pair<int, int>>;  // (document, count), by document

class Index {
  std::map<std::string, Postings> words_;
  int docs_ = 0;

 public:
  int add(const std::string& text) {
    const int id = docs_++;
    for (const std::string& word : tokenize(text)) {
      Postings& list = words_[word];
      if (!list.empty() && list.back().first == id) ++list.back().second;
      else list.push_back({id, 1});
    }
    return id;
  }

  std::vector<int> search(const std::string& query) const {
    std::vector<int> result;
    bool first = true;
    for (const std::string& word : tokenize(query)) {
      const auto found = words_.find(word);
      if (found == words_.end()) return {};
      std::vector<int> ids;
      for (const auto& [id, count] : found->second) ids.push_back(id);
      if (first) result = ids;
      else {
        std::vector<int> both;
        std::set_intersection(result.begin(), result.end(), ids.begin(), ids.end(), std::back_inserter(both));
        result = both;
      }
      first = false;
    }
    return result;
  }
};

// Press Run to try things here. The checks don't need it.
int main() {
    return 0;
}
== why
This is an **inverted index**: instead of document to words, it stores word to documents. A search now costs about as much as the lists it reads, not as much as all the text. `std::map` keeps words in order, which is slower for lookups than a hash map and will pay for itself when you add suggestions.
@end

@milestone Best article first
Write `std::vector<std::pair<int, double>> rank(const std::string& query, std::size_t limit) const`: up to `limit` pairs of `(id, score)`, best first, ties by id. A document needs only one of the words. Repeated query words count once.

Score with **BM25**. For each query word found in a document:

```
idf    = ln(1 + (N - df + 0.5) / (df + 0.5))
length = 0.25 + 0.75 * words_in_doc / average_words_per_doc
score += idf * count * 2.2 / (count + 1.2 * length)
```

`N` is the number of documents and `df` the number containing the word.
== tests
{
Index ix;
ix.add("kettle kettle limescale");
ix.add("kettle warranty and the many other things we cover for every product we sell to you");
ix.add("toaster warranty");
ix.add("kettle filter");
auto ids = [&](const std::string& q, std::size_t n) { std::vector<int> out; for (auto& [id, score] : ix.rank(q, n)) out.push_back(id); return out; };
check("more mentions in a shorter article rank higher", ids("kettle", 10), std::vector<int>{0, 3, 1});
check("a rare word counts for more than a common one", ids("kettle toaster", 1), std::vector<int>{2});
check("any of the words is enough", ids("limescale filter", 10).size(), (std::size_t)2);
check("the limit is respected", ids("kettle", 2).size(), (std::size_t)2);
check("typing a word twice changes nothing", ix.rank("filter filter", 1), ix.rank("filter", 1));
Index same; same.add("blade"); same.add("blade");
auto tie = same.rank("blade", 2);
check("ties go to the older article", tie.size() == 2 && tie[0].first == 0 && tie[0].second == tie[1].second, true);
check("the score is BM25", tie.size() == 2 && std::abs(tie[0].second - 0.1823) < 0.001, true);
check("no match, no results", ix.rank("blender", 5).size(), (std::size_t)0);
}
== hint
`add` now has to remember each document's length, and the total, so the average is cheap.
== hint
Add up scores per document in a `std::map<int, double>`, then copy to a vector and sort.
== hint
Sort with a lambda: higher score first, and when equal, lower id. Then `resize` if there are more than `limit`.
== solution
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <cstdlib>
#include <map>
#include <new>
#include <string>
#include <utility>
#include <vector>

// ---------- memory meter. Leave this as it is. ----------
static std::size_t g_live = 0;
std::size_t liveBytes() { return g_live; }
void* operator new(std::size_t n) {
  char* block = static_cast<char*>(std::malloc(n + 16));
  if (!block) std::abort();
  *reinterpret_cast<std::size_t*>(block) = n;
  g_live += n;
  return block + 16;
}
void operator delete(void* p) noexcept {
  if (!p) return;
  char* block = static_cast<char*>(p) - 16;
  g_live -= *reinterpret_cast<std::size_t*>(block);
  std::free(block);
}
void operator delete(void* p, std::size_t) noexcept { operator delete(p); }
void* operator new(std::size_t n, const std::nothrow_t&) noexcept { return operator new(n); }
void operator delete(void* p, const std::nothrow_t&) noexcept { operator delete(p); }
// ---------------------------------------------------------

std::vector<std::string> tokenize(const std::string& text) {
  std::vector<std::string> words;
  std::string word;
  for (unsigned char c : text) {
    if (c >= 'A' && c <= 'Z') word += static_cast<char>(c - 'A' + 'a');
    else if ((c >= 'a' && c <= 'z') || (c >= '0' && c <= '9') || c >= 128) word += static_cast<char>(c);
    else if (c != '\'' && !word.empty()) {
      words.push_back(word);
      word.clear();
    }
  }
  if (!word.empty()) words.push_back(word);
  return words;
}

// Which documents hold a word, and how often.
using Postings = std::vector<std::pair<int, int>>;  // (document, count), by document

class Index {
  std::map<std::string, Postings> words_;
  std::vector<int> lengths_;  // words in each document
  long long totalLength_ = 0;
  int docs_ = 0;

 public:
  int add(const std::string& text) {
    const int id = docs_++;
    const std::vector<std::string> found = tokenize(text);
    lengths_.push_back(static_cast<int>(found.size()));
    totalLength_ += found.size();
    for (const std::string& word : found) {
      Postings& list = words_[word];
      if (!list.empty() && list.back().first == id) ++list.back().second;
      else list.push_back({id, 1});
    }
    return id;
  }

  std::vector<int> search(const std::string& query) const {
    std::vector<int> result;
    bool first = true;
    for (const std::string& word : tokenize(query)) {
      const auto found = words_.find(word);
      if (found == words_.end()) return {};
      std::vector<int> ids;
      for (const auto& [id, count] : found->second) ids.push_back(id);
      if (first) result = ids;
      else {
        std::vector<int> both;
        std::set_intersection(result.begin(), result.end(), ids.begin(), ids.end(), std::back_inserter(both));
        result = both;
      }
      first = false;
    }
    return result;
  }

  std::vector<std::pair<int, double>> rank(const std::string& query, std::size_t limit) const {
    constexpr double k1 = 1.2, b = 0.75;
    std::vector<std::string> terms = tokenize(query);
    std::sort(terms.begin(), terms.end());
    terms.erase(std::unique(terms.begin(), terms.end()), terms.end());

    const double average = docs_ ? static_cast<double>(totalLength_) / docs_ : 0;
    std::map<int, double> scores;
    for (const std::string& term : terms) {
      const auto found = words_.find(term);
      if (found == words_.end()) continue;
      const Postings& list = found->second;
      const double df = list.size();
      const double idf = std::log(1 + (docs_ - df + 0.5) / (df + 0.5));
      for (const auto& [id, count] : list) {
        const double length = 1 - b + b * lengths_[id] / average;
        scores[id] += idf * count * (k1 + 1) / (count + k1 * length);
      }
    }
    std::vector<std::pair<int, double>> best(scores.begin(), scores.end());
    std::sort(best.begin(), best.end(), [](const auto& x, const auto& y) {
      return x.second != y.second ? x.second > y.second : x.first < y.first;
    });
    if (best.size() > limit) best.resize(limit);
    return best;
  }
};

// Press Run to try things here. The checks don't need it.
int main() {
    return 0;
}
== why
BM25 rests on three ideas you can check in the formula. A rare word says more than a common one (`idf`). Ten mentions are better than one, but not ten times better (`count` is above and below the line). And a long article mentions everything by accident, so length is held against it. It beats plain tf-idf mainly on the second and third.
@end

@milestone Finish their word
Write `std::vector<std::string> suggest(const std::string& prefix, std::size_t limit) const`. Take the **last** word of what's in the box, and return indexed words that start with it: the ones in the most documents first, then alphabetical.
== tests
{
using W = std::vector<std::string>;
Index ix;
ix.add("descale descale descale");
ix.add("descaling your machine");
ix.add("how to descale");
ix.add("descaling tablets and a dent");
ix.add("descaling again");
check("words in the most articles first", ix.suggest("desc", 5), W{"descaling", "descale"});
check("ties are alphabetical", ix.suggest("d", 5), W{"descaling", "descale", "dent"});
check("the limit is respected", ix.suggest("d", 1), W{"descaling"});
check("the last word of the box is completed", ix.suggest("how to Desc", 1), W{"descaling"});
check("nothing typed, nothing suggested", ix.suggest("", 5), W{});
check("no such beginning", ix.suggest("zz", 5), W{});
}
== hint
In a sorted map, all words with the same beginning sit next to each other.
== hint
`words_.lower_bound(start)` jumps to the first candidate. Walk forwards while `it->first.starts_with(start)`.
== hint
Collect pairs of `(-document_count, word)` and sort them. Negating the count gives both orderings with the normal `<`.
== solution
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <cstdlib>
#include <map>
#include <new>
#include <string>
#include <utility>
#include <vector>

// ---------- memory meter. Leave this as it is. ----------
static std::size_t g_live = 0;
std::size_t liveBytes() { return g_live; }
void* operator new(std::size_t n) {
  char* block = static_cast<char*>(std::malloc(n + 16));
  if (!block) std::abort();
  *reinterpret_cast<std::size_t*>(block) = n;
  g_live += n;
  return block + 16;
}
void operator delete(void* p) noexcept {
  if (!p) return;
  char* block = static_cast<char*>(p) - 16;
  g_live -= *reinterpret_cast<std::size_t*>(block);
  std::free(block);
}
void operator delete(void* p, std::size_t) noexcept { operator delete(p); }
void* operator new(std::size_t n, const std::nothrow_t&) noexcept { return operator new(n); }
void operator delete(void* p, const std::nothrow_t&) noexcept { operator delete(p); }
// ---------------------------------------------------------

std::vector<std::string> tokenize(const std::string& text) {
  std::vector<std::string> words;
  std::string word;
  for (unsigned char c : text) {
    if (c >= 'A' && c <= 'Z') word += static_cast<char>(c - 'A' + 'a');
    else if ((c >= 'a' && c <= 'z') || (c >= '0' && c <= '9') || c >= 128) word += static_cast<char>(c);
    else if (c != '\'' && !word.empty()) {
      words.push_back(word);
      word.clear();
    }
  }
  if (!word.empty()) words.push_back(word);
  return words;
}

// Which documents hold a word, and how often.
using Postings = std::vector<std::pair<int, int>>;  // (document, count), by document

class Index {
  std::map<std::string, Postings> words_;
  std::vector<int> lengths_;  // words in each document
  long long totalLength_ = 0;
  int docs_ = 0;

 public:
  int add(const std::string& text) {
    const int id = docs_++;
    const std::vector<std::string> found = tokenize(text);
    lengths_.push_back(static_cast<int>(found.size()));
    totalLength_ += found.size();
    for (const std::string& word : found) {
      Postings& list = words_[word];
      if (!list.empty() && list.back().first == id) ++list.back().second;
      else list.push_back({id, 1});
    }
    return id;
  }

  std::vector<int> search(const std::string& query) const {
    std::vector<int> result;
    bool first = true;
    for (const std::string& word : tokenize(query)) {
      const auto found = words_.find(word);
      if (found == words_.end()) return {};
      std::vector<int> ids;
      for (const auto& [id, count] : found->second) ids.push_back(id);
      if (first) result = ids;
      else {
        std::vector<int> both;
        std::set_intersection(result.begin(), result.end(), ids.begin(), ids.end(), std::back_inserter(both));
        result = both;
      }
      first = false;
    }
    return result;
  }

  std::vector<std::pair<int, double>> rank(const std::string& query, std::size_t limit) const {
    constexpr double k1 = 1.2, b = 0.75;
    std::vector<std::string> terms = tokenize(query);
    std::sort(terms.begin(), terms.end());
    terms.erase(std::unique(terms.begin(), terms.end()), terms.end());

    const double average = docs_ ? static_cast<double>(totalLength_) / docs_ : 0;
    std::map<int, double> scores;
    for (const std::string& term : terms) {
      const auto found = words_.find(term);
      if (found == words_.end()) continue;
      const Postings& list = found->second;
      const double df = list.size();
      const double idf = std::log(1 + (docs_ - df + 0.5) / (df + 0.5));
      for (const auto& [id, count] : list) {
        const double length = 1 - b + b * lengths_[id] / average;
        scores[id] += idf * count * (k1 + 1) / (count + k1 * length);
      }
    }
    std::vector<std::pair<int, double>> best(scores.begin(), scores.end());
    std::sort(best.begin(), best.end(), [](const auto& x, const auto& y) {
      return x.second != y.second ? x.second > y.second : x.first < y.first;
    });
    if (best.size() > limit) best.resize(limit);
    return best;
  }

  std::vector<std::string> suggest(const std::string& prefix, std::size_t limit) const {
    const std::vector<std::string> parts = tokenize(prefix);
    if (parts.empty()) return {};
    const std::string& start = parts.back();

    std::vector<std::pair<int, std::string>> found;  // (-documents, word)
    for (auto it = words_.lower_bound(start); it != words_.end() && it->first.starts_with(start); ++it)
      found.push_back({-static_cast<int>(it->second.size()), it->first});
    const std::size_t n = std::min(limit, found.size());
    std::partial_sort(found.begin(), found.begin() + n, found.end());

    std::vector<std::string> out;
    for (std::size_t i = 0; i < n; ++i) out.push_back(found[i].second);
    return out;
  }
};

// Press Run to try things here. The checks don't need it.
int main() {
    return 0;
}
== why
`lower_bound` finds the range in logarithmic time, so suggestions don't look at the rest of the vocabulary. A trie would do the same job with more code and many small allocations. Counting documents and not mentions stops one article that repeats a word from pushing it to the top.
@end

@milestone Make it small, and prove it
Each posting costs 8 bytes now: two `int`s. Most numbers in it are tiny. Pack each word's list into bytes:

- store the **gap** from the previous document, not the id
- write gaps and counts as variable length numbers: 7 bits per byte, with the top bit meaning "more follows"

Add `std::size_t postingBytes() const`, the packed bytes used by all lists. Everything that worked before must give the same answers. The checks index 4,000 articles and read `liveBytes()` before and after, so the whole index, not only your estimate, has to fit in 160 KB.
== tests
{
const char* vocabulary[] = {"kettle", "toaster", "descale", "filter", "warranty", "blade", "lid", "heat", "clean", "reset", "cord", "base", "jug", "tray", "dial", "steam", "drip", "light", "beep", "seal"};
std::size_t made = 0;
Index* big = nullptr;
const std::size_t before = liveBytes();
{
  big = new Index();
  unsigned seed = 1;
  for (int d = 0; d < 4000; d++) {
    std::string article;
    for (int w = 0; w < 12; w++) { seed = seed * 1103515245u + 12345u; article += vocabulary[(seed >> 16) % 20]; article += ' '; }
    big->add(article);
  }
  made = liveBytes() - before;
}
std::size_t postings = 0;
for (const char* w : vocabulary) postings += big->rank(w, 100000).size();
check("the index is not empty", postings > 30000, true);
check("about two bytes for each word in each article", big->postingBytes() >= postings && big->postingBytes() <= postings * 5 / 2, true);
check("4,000 articles cost under 160 KB in all", made < 160000, true);
Index gaps;
for (int i = 0; i < 1000; i++) gaps.add(i == 0 || i == 999 ? "rare" : "filler");
std::string many; for (int i = 0; i < 300; i++) many += "loud ";
gaps.add(many); gaps.add("loud");
check("large gaps survive packing", gaps.search("rare"), std::vector<int>{0, 999});
auto loud = gaps.rank("loud", 2);
check("so do large counts", loud.size() == 2 && loud[0].first == 1000 && loud[1].first == 1001, true);
delete big;
}
== hint
Make `Postings` a class with `add(doc)` and a `decode()` that gives back the pairs. The rest of the index barely changes.
== hint
To write a number: while it's 128 or more, push its low 7 bits with the top bit set and shift right by 7. Then push what's left.
== hint
The newest document's count can still grow, so keep it in a normal `int` and pack it only when the next document arrives.
== solution
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <cstdlib>
#include <map>
#include <new>
#include <string>
#include <utility>
#include <vector>

// ---------- memory meter. Leave this as it is. ----------
static std::size_t g_live = 0;
std::size_t liveBytes() { return g_live; }
void* operator new(std::size_t n) {
  char* block = static_cast<char*>(std::malloc(n + 16));
  if (!block) std::abort();
  *reinterpret_cast<std::size_t*>(block) = n;
  g_live += n;
  return block + 16;
}
void operator delete(void* p) noexcept {
  if (!p) return;
  char* block = static_cast<char*>(p) - 16;
  g_live -= *reinterpret_cast<std::size_t*>(block);
  std::free(block);
}
void operator delete(void* p, std::size_t) noexcept { operator delete(p); }
void* operator new(std::size_t n, const std::nothrow_t&) noexcept { return operator new(n); }
void operator delete(void* p, const std::nothrow_t&) noexcept { operator delete(p); }
// ---------------------------------------------------------

std::vector<std::string> tokenize(const std::string& text) {
  std::vector<std::string> words;
  std::string word;
  for (unsigned char c : text) {
    if (c >= 'A' && c <= 'Z') word += static_cast<char>(c - 'A' + 'a');
    else if ((c >= 'a' && c <= 'z') || (c >= '0' && c <= '9') || c >= 128) word += static_cast<char>(c);
    else if (c != '\'' && !word.empty()) {
      words.push_back(word);
      word.clear();
    }
  }
  if (!word.empty()) words.push_back(word);
  return words;
}

// A posting list packed into bytes: for each document, the gap from the one
// before and then the count, each as a variable length number.
class Postings {
  std::vector<std::uint8_t> bytes_;
  int lastDoc_ = -1;
  int lastCount_ = 0;
  int docs_ = 0;

  static void write(std::vector<std::uint8_t>& out, unsigned n) {
    while (n >= 128) {
      out.push_back(static_cast<std::uint8_t>(n | 128));
      n >>= 7;
    }
    out.push_back(static_cast<std::uint8_t>(n));
  }
  unsigned read(std::size_t& at) const {
    unsigned n = 0;
    for (int shift = 0;; shift += 7) {
      const std::uint8_t byte = bytes_[at++];
      n |= static_cast<unsigned>(byte & 127) << shift;
      if (byte < 128) return n;
    }
  }

 public:
  // Documents arrive in increasing order. The newest one stays unpacked,
  // because its count can still grow.
  void add(int doc) {
    if (docs_ && doc == lastDoc_) {
      ++lastCount_;
      return;
    }
    if (docs_) write(bytes_, lastCount_);
    write(bytes_, doc - lastDoc_);
    lastDoc_ = doc;
    lastCount_ = 1;
    ++docs_;
  }
  std::size_t size() const { return docs_; }
  std::size_t packedBytes() const { return bytes_.size(); }

  std::vector<std::pair<int, int>> decode() const {
    std::vector<std::pair<int, int>> out;
    out.reserve(docs_);
    std::size_t at = 0;
    int doc = -1;
    for (int i = 0; i < docs_; ++i) {
      doc += read(at);
      out.push_back({doc, i + 1 == docs_ ? lastCount_ : static_cast<int>(read(at))});
    }
    return out;
  }
};

class Index {
  std::map<std::string, Postings> words_;
  std::vector<int> lengths_;  // words in each document
  long long totalLength_ = 0;
  int docs_ = 0;

 public:
  int add(const std::string& text) {
    const int id = docs_++;
    const std::vector<std::string> found = tokenize(text);
    lengths_.push_back(static_cast<int>(found.size()));
    totalLength_ += found.size();
    for (const std::string& word : found) {
      words_[word].add(id);
    }
    return id;
  }

  std::vector<int> search(const std::string& query) const {
    std::vector<int> result;
    bool first = true;
    for (const std::string& word : tokenize(query)) {
      const auto found = words_.find(word);
      if (found == words_.end()) return {};
      std::vector<int> ids;
      for (const auto& [id, count] : found->second.decode()) ids.push_back(id);
      if (first) result = ids;
      else {
        std::vector<int> both;
        std::set_intersection(result.begin(), result.end(), ids.begin(), ids.end(), std::back_inserter(both));
        result = both;
      }
      first = false;
    }
    return result;
  }

  std::size_t postingBytes() const {
    std::size_t total = 0;
    for (const auto& [word, list] : words_) total += list.packedBytes();
    return total;
  }

  std::vector<std::pair<int, double>> rank(const std::string& query, std::size_t limit) const {
    constexpr double k1 = 1.2, b = 0.75;
    std::vector<std::string> terms = tokenize(query);
    std::sort(terms.begin(), terms.end());
    terms.erase(std::unique(terms.begin(), terms.end()), terms.end());

    const double average = docs_ ? static_cast<double>(totalLength_) / docs_ : 0;
    std::map<int, double> scores;
    for (const std::string& term : terms) {
      const auto found = words_.find(term);
      if (found == words_.end()) continue;
      const auto list = found->second.decode();
      const double df = list.size();
      const double idf = std::log(1 + (docs_ - df + 0.5) / (df + 0.5));
      for (const auto& [id, count] : list) {
        const double length = 1 - b + b * lengths_[id] / average;
        scores[id] += idf * count * (k1 + 1) / (count + k1 * length);
      }
    }
    std::vector<std::pair<int, double>> best(scores.begin(), scores.end());
    std::sort(best.begin(), best.end(), [](const auto& x, const auto& y) {
      return x.second != y.second ? x.second > y.second : x.first < y.first;
    });
    if (best.size() > limit) best.resize(limit);
    return best;
  }

  std::vector<std::string> suggest(const std::string& prefix, std::size_t limit) const {
    const std::vector<std::string> parts = tokenize(prefix);
    if (parts.empty()) return {};
    const std::string& start = parts.back();

    std::vector<std::pair<int, std::string>> found;  // (-documents, word)
    for (auto it = words_.lower_bound(start); it != words_.end() && it->first.starts_with(start); ++it)
      found.push_back({-static_cast<int>(it->second.size()), it->first});
    const std::size_t n = std::min(limit, found.size());
    std::partial_sort(found.begin(), found.begin() + n, found.end());

    std::vector<std::string> out;
    for (std::size_t i = 0; i < n; ++i) out.push_back(found[i].second);
    return out;
  }
};

// Press Run to try things here. The checks don't need it.
int main() {
    return 0;
}
== why
Gaps turn large ids into small numbers, and small numbers fit in one byte. The price is that you can't jump into the middle of a list any more: finding document 3,000 means adding up every gap before it, and each search decodes whole lists. Here the index for the 4,000 test articles drops from about 340 KB to about 100 KB, a good trade for a few thousand articles. At web scale, engines pack in blocks with a table of where each block starts, to get both. Measure before and after: keep your part 4 version, run the same check, and put both numbers in the report to Priya.
@end
