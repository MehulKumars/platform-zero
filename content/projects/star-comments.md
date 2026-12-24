---
kind: challenge
title: Comment threads
pitch: Replies inside replies, threads you can fold away, and sorting that works at every level.
line: frame
kit: vue
level: 2
hours: 1
skills: recursive components, computed, keys, component state
needs: frame/vue-basics
stretch: Add a reply form under any comment; How would you load a thread with 5,000 replies?
---
"Our gardening forum prints every comment in one long column," says Tomasz, a moderator. "Indent the replies, let people fold a squabble away, and let them see either the newest or the best rated."

@start
== file src/Comment.vue
<script setup>
defineProps({ comment: Object });
</script>

<template>
  <article>
    <p><strong>{{ comment.author }}</strong> · score {{ comment.score }}</p>
    <p>{{ comment.text }}</p>
  </article>
</template>
== file src/App.vue
<script setup>
import Comment from './Comment.vue';
import { comments } from './data.js';
</script>

<template>
  <main>
    <h1>Blight on my tomatoes</h1>
    <Comment v-for="comment in comments" :key="comment.id" :comment="comment" />
  </main>
</template>
== file src/sort.js
// Shared by App.vue and Comment.vue: how each choice orders a list.
== lock src/data.js
export const comments = [
  {
    id: 1, author: 'Ana', score: 4, minutesAgo: 120, text: 'Cut off the marked leaves today.',
    replies: [
      {
        id: 2, author: 'Ben', score: 9, minutesAgo: 90, text: 'And burn them, or bin them.',
        replies: [{ id: 3, author: 'Cleo', score: 2, minutesAgo: 30, text: 'Binned mine.', replies: [] }],
      },
      { id: 4, author: 'Dev', score: 1, minutesAgo: 10, text: 'Is it safe to eat the green ones?', replies: [] },
    ],
  },
  { id: 5, author: 'Eli', score: 12, minutesAgo: 300, text: 'Water at the soil, never over the leaves.', replies: [] },
  {
    id: 6, author: 'Fay', score: 7, minutesAgo: 5, text: 'A photo would help.',
    replies: [{ id: 7, author: 'Gus', score: 3, minutesAgo: 2, text: 'Adding one now.', replies: [] }],
  },
];
== file src/style.css
body { margin: 0; font: 16px/1.5 system-ui, sans-serif; color: #1f2933; background: #f6f5f2; }
main { max-width: 34rem; margin: 0 auto; padding: 1.5rem 1rem; }
h1 { font-size: 1.4rem; }
article { margin-top: 1rem; }
article p { margin: 0.15rem 0; }
article article { margin-left: 0.25rem; padding-left: 0.9rem; border-left: 2px solid #c9d3cd; }
button, select { font: inherit; padding: 0.25rem 0.6rem; background: #fff; border: 1px solid #7b8794; border-radius: 8px; cursor: pointer; }
:focus-visible { outline: 3px solid #1c6dd0; outline-offset: 2px; }
== lock src/main.js
import { createApp } from 'vue';
import './style.css';
import App from './App.vue';

createApp(App).mount('#app');
@end

@milestone Thread, fold and sort
- Each comment is an `<article>` with `aria-label="Comment by Ana"` (and so on). Replies sit inside their parent's article, however deep.
- A comment with replies has a button: `Hide replies`, or `Show replies (3)` when folded, counting **every** reply below it. It has `aria-expanded`. Comments without replies have no button.
- A select labelled `Sort by` offers `Newest` (the start) and `Best`. It sorts every level, not only the top.
- A folded thread stays folded when the sort changes.
- Don't change the data in `data.js`.
== tests
const names = () => screen.queryAllByRole('article').map((a) => a.getAttribute('aria-label').replace('Comment by ', ''));
const comment = (who) => screen.getByRole('article', { name: 'Comment by ' + who });
const toggle = (who) => [...comment(who).querySelectorAll('button')].find((b) => b.closest('article') === comment(who));
const sortBy = (label) => user.selectOptions(screen.getByLabelText('Sort by'), label);
test('replies are nested inside their parent, newest first', () => {
  expect(names()).toEqual(['Fay', 'Gus', 'Ana', 'Dev', 'Ben', 'Cleo', 'Eli']);
  expect(comment('Ana').contains(comment('Cleo'))).toBe(true);
  expect(comment('Ben').contains(comment('Cleo'))).toBe(true);
  expect(comment('Ana').contains(comment('Fay'))).toBe(false);
});
test('Best sorts by score at every level', async () => {
  await sortBy('Best');
  expect(names()).toEqual(['Eli', 'Fay', 'Gus', 'Ana', 'Ben', 'Cleo', 'Dev']);
  await sortBy('Newest');
  expect(names()).toEqual(['Fay', 'Gus', 'Ana', 'Dev', 'Ben', 'Cleo', 'Eli']);
});
test('sorting leaves data.js as it was', async () => {
  const { comments } = await load('src/data.js');
  await sortBy('Best');
  await sortBy('Newest');
  expect(comments.map((c) => c.id), 'sort() changes the list it is given. Sort a copy.').toEqual([1, 5, 6]);
  expect(comments[0].replies.map((c) => c.id)).toEqual([2, 4]);
});
test('only comments with replies can be folded', () => {
  expect(toggle('Ana')).toHaveTextContent('Hide replies');
  expect(toggle('Ana')).toHaveAttribute('aria-expanded', 'true');
  expect(toggle('Eli')).toBeUndefined();
  expect(toggle('Dev')).toBeUndefined();
});
test('folding hides the thread and counts everything in it', async () => {
  await user.click(toggle('Ana'));
  expect(toggle('Ana')).toHaveTextContent('Show replies (3)');
  expect(toggle('Ana')).toHaveAttribute('aria-expanded', 'false');
  expect(names()).toEqual(['Fay', 'Gus', 'Ana', 'Eli']);
  await user.click(toggle('Ana'));
  expect(names()).toContain('Cleo');
});
test('a folded thread stays folded when the sort changes', async () => {
  await user.click(toggle('Ana'));
  await sortBy('Best');
  expect(names()).toEqual(['Eli', 'Fay', 'Gus', 'Ana']);
  expect(toggle('Fay')).toHaveAttribute('aria-expanded', 'true');
});
== hint
A `.vue` file can use itself by its own name: inside `Comment.vue`, write `<Comment v-for="reply in ..." :key="reply.id" />`.
== hint
Pass the chosen sort down as a prop. A `computed` made from `[...props.comment.replies].sort(...)` sorts a copy.
== hint
`const folded = ref(false)` inside `Comment` is enough, as long as each one is keyed by `comment.id`. Count with a function that calls itself.
== solve src/Comment.vue
<script setup>
import { computed, ref } from 'vue';
import { sorted } from './sort.js';

const props = defineProps({ comment: Object, order: String });

const folded = ref(false);
const replies = computed(() => sorted(props.comment.replies, props.order));
const count = (comment) => comment.replies.reduce((n, reply) => n + 1 + count(reply), 0);
</script>

<template>
  <article :aria-label="`Comment by ${comment.author}`">
    <p><strong>{{ comment.author }}</strong> · score {{ comment.score }}</p>
    <p>{{ comment.text }}</p>
    <template v-if="comment.replies.length">
      <button type="button" :aria-expanded="!folded" @click="folded = !folded">
        {{ folded ? `Show replies (${count(comment)})` : 'Hide replies' }}
      </button>
      <div v-show="!folded">
        <Comment v-for="reply in replies" :key="reply.id" :comment="reply" :order="order" />
      </div>
    </template>
  </article>
</template>
== solve src/sort.js
const by = {
  newest: (a, b) => a.minutesAgo - b.minutesAgo,
  best: (a, b) => b.score - a.score,
};

export const sorted = (list, order) => [...list].sort(by[order]);
== solve src/App.vue
<script setup>
import { computed, ref } from 'vue';
import Comment from './Comment.vue';
import { comments } from './data.js';
import { sorted } from './sort.js';

const order = ref('newest');
const top = computed(() => sorted(comments, order.value));
</script>

<template>
  <main>
    <h1>Blight on my tomatoes</h1>
    <label>
      Sort by
      <select v-model="order">
        <option value="newest">Newest</option>
        <option value="best">Best</option>
      </select>
    </label>
    <Comment v-for="comment in top" :key="comment.id" :comment="comment" :order="order" />
  </main>
</template>
== wrong src/App.vue | keying the rows by position, so a folded state jumps to another comment after sorting
<script setup>
import { computed, ref } from 'vue';
import Comment from './Comment.vue';
import { comments } from './data.js';
import { sorted } from './sort.js';

const order = ref('newest');
const top = computed(() => sorted(comments, order.value));
</script>

<template>
  <main>
    <label>Sort by <select v-model="order"><option value="newest">Newest</option><option value="best">Best</option></select></label>
    <Comment v-for="(comment, i) in top" :key="i" :comment="comment" :order="order" />
  </main>
</template>
== wrong src/Comment.vue | sorting the top level only and counting only direct replies
<script setup>
import { ref } from 'vue';

defineProps({ comment: Object, order: String });
const folded = ref(false);
</script>

<template>
  <article :aria-label="`Comment by ${comment.author}`">
    <p>{{ comment.author }}: {{ comment.text }}</p>
    <template v-if="comment.replies.length">
      <button type="button" :aria-expanded="!folded" @click="folded = !folded">
        {{ folded ? `Show replies (${comment.replies.length})` : 'Hide replies' }}
      </button>
      <div v-show="!folded">
        <Comment v-for="reply in comment.replies" :key="reply.id" :comment="reply" :order="order" />
      </div>
    </template>
  </article>
</template>
== why
The interviewer wants a component that renders itself, sorting done on a copy inside a `computed`, and keys that follow the comment and not its position. Folded or not belongs to one comment on one screen, so it can live in that component. If it had to survive a reload, it would move up, keyed by id.
@end
