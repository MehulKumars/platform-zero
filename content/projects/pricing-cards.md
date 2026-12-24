---
kind: challenge
title: Pricing cards
pitch: Three plans whose rows still line up after someone in marketing writes a much longer sentence.
line: web
kit: html
level: 2
hours: 0.5
skills: grid, flexbox, resilient layout
needs: web/flexbox, web/grid
stretch: Start all three feature lists at the same height with subgrid; Add a monthly and yearly switch that changes the prices without shifting the layout
---
Dan runs a cooperative that rents out garden tools. "The badge shoves one card down and the buttons are all over the place. The wording changes every month, so please don't fix it by trimming the text."

@start
== file index.html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Shed Share plans</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <main>
    <h1>Pick a plan</h1>
    <div class="plans">
      <article class="plan">
        <h2>Starter</h2>
        <p class="price">£6 a month</p>
        <p>Hand tools for a balcony or a small yard.</p>
        <ul>
          <li>2 tools at a time</li>
          <li>Keep them 7 days</li>
        </ul>
        <a href="#starter">Choose Starter</a>
      </article>

      <article class="plan popular">
        <p class="badge">Most popular</p>
        <h2>Family</h2>
        <p class="price">£11 a month</p>
        <p>Everything in Starter, plus the mower, the hedge trimmer and the long ladder, for people with a lawn that will not wait.</p>
        <ul>
          <li>5 tools at a time</li>
          <li>Keep them 14 days</li>
          <li>Free sharpening</li>
          <li>Weekend booking</li>
        </ul>
        <a href="#family">Choose Family</a>
      </article>

      <article class="plan">
        <h2>Studio</h2>
        <p class="price">£24 a month</p>
        <p>For people who garden for a living.</p>
        <ul>
          <li>12 tools at a time</li>
          <li>Keep them a month</li>
          <li>Delivery by cargo bike</li>
        </ul>
        <a href="#studio">Choose Studio</a>
      </article>
    </div>
  </main>
</body>
</html>
== file style.css
body { font-family: system-ui, sans-serif; color: #1f2933; background: #fbfaf8; line-height: 1.5; margin: 0; }
main { max-width: 60rem; margin: 0 auto; padding: 2rem 1rem; }
h1 { font-size: 1.6rem; margin: 0 0 1.5rem; }
.plan { background: #fff; border: 1px solid #d9d5ce; border-radius: 0.75rem; padding: 1.25rem; }
.plan.popular { border: 2px solid #2f6f4f; }
.plan h2, .plan p, .plan ul { margin: 0; }
.price { font-size: 1.5rem; font-weight: 600; }
.plan ul { padding-left: 1.2rem; }
.badge { display: inline-block; background: #2f6f4f; color: #fff; border-radius: 1rem; padding: 0.1rem 0.7rem; font-size: 0.85rem; }
.plan a { display: block; text-align: center; padding: 0.65rem; border-radius: 0.5rem; background: #27445c; color: #fff; text-decoration: none; }
.plan a:focus-visible { outline: 3px solid #2f6bb8; outline-offset: 2px; }
@end

@milestone Line the plans up
Use grid, flexbox or both. The Goal tab shows the idea. Keep the `article`, `h2`, `.price` and link elements.

- On a wide screen the three plans are side by side, equal in width and height.
- Names line up with each other, prices line up, and the three **Choose** links sit level at the bottom.
- The **Most popular** badge stays visible without pushing the Family card's contents down.
- This holds when any text gets longer. No fixed heights.
- Below 40rem the plans stack in one column, with no sideways scrolling.
== goal
== tests
const names = ['Starter', 'Family', 'Studio'];
const card = (n) => screen.getByRole('heading', { name: n }).closest('article');
const link = (n) => screen.getByRole('link', { name: `Choose ${n}` });
const level = (values, what) => expect(Math.max(...values) - Math.min(...values), what).toBeLessThan(2);
const lined = () => {
  const cards = names.map((n) => card(n).getBoundingClientRect());
  level(cards.map((c) => c.top), 'The cards should start at the same height');
  level(cards.map((c) => c.height), 'The cards should be equally tall');
  level(names.map((n) => screen.getByRole('heading', { name: n }).getBoundingClientRect().top), 'The plan names should line up');
  level(names.map((n) => card(n).querySelector('.price').getBoundingClientRect().top), 'The prices should line up');
  level(names.map((n) => link(n).getBoundingClientRect().bottom), 'The links should sit level');
  names.forEach((n, i) => {
    expect(cards[i].bottom - link(n).getBoundingClientRect().bottom, 'Each link should sit at the bottom of its card, inside it').toBeGreaterThanOrEqual(0);
    expect(cards[i].bottom - link(n).getBoundingClientRect().bottom).toBeLessThan(48);
    expect(card(n).scrollHeight, 'Text is spilling out of a card').toBeLessThanOrEqual(card(n).clientHeight + 16);
    expect(card(n).querySelector('ul').getBoundingClientRect().bottom, 'The list runs into the link or out of the card').toBeLessThanOrEqual(link(n).getBoundingClientRect().top + 1);
  });
};
test('three equal columns on a wide screen', () => {
  const cards = names.map((n) => card(n).getBoundingClientRect());
  expect(cards[1].left).toBeGreaterThanOrEqual(cards[0].right);
  expect(cards[2].left).toBeGreaterThanOrEqual(cards[1].right);
  const widths = cards.map((c) => c.width);
  expect(Math.max(...widths) - Math.min(...widths), 'The columns should be equally wide').toBeLessThan(5);
});
test('names, prices and links line up', () => {
  expect(screen.getByText('Most popular')).toBeVisible();
  lined();
});
test('they still line up when the words change', () => {
  card('Starter').querySelectorAll('p')[1].append(' Now with trowels, forks, secateurs, a kneeling pad, two watering cans and a wheelbarrow that only squeaks a little.'.repeat(3));
  card('Studio').querySelector('ul').insertAdjacentHTML('beforeend', '<li>Another thing we now include</li>'.repeat(20));
  lined();
});
test('one column on a phone', async () => {
  await viewport(390);
  const cards = names.map((n) => card(n).getBoundingClientRect());
  for (const c of cards) expect(c.width).toBeGreaterThanOrEqual(320);
  expect(cards[1].top).toBeGreaterThanOrEqual(cards[0].bottom);
  expect(cards[2].top).toBeGreaterThanOrEqual(cards[1].bottom);
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(390);
  expect(screen.getByText('Most popular')).toBeVisible();
});
== hint
Put the cards in a grid or flex row first. Both stretch them to the height of the tallest one.
== hint
Take the badge out of the flow: `position: relative` on the card, `position: absolute` on the badge.
== hint
Inside a card, either use a flex column and give the link `margin-top: auto`, or let each card borrow the parent's rows with `grid-row: span 5` and `grid-template-rows: subgrid`.
== solve style.css
body { font-family: system-ui, sans-serif; color: #1f2933; background: #fbfaf8; line-height: 1.5; margin: 0; }
main { max-width: 60rem; margin: 0 auto; padding: 2rem 1rem; }
h1 { font-size: 1.6rem; margin: 0 0 1.5rem; }
.plan { background: #fff; border: 1px solid #d9d5ce; border-radius: 0.75rem; padding: 1.25rem; }
.plan.popular { border: 2px solid #2f6f4f; }
.plan h2, .plan p, .plan ul { margin: 0; }
.price { font-size: 1.5rem; font-weight: 600; }
.plan ul { padding-left: 1.2rem; }
.badge { display: inline-block; background: #2f6f4f; color: #fff; border-radius: 1rem; padding: 0.1rem 0.7rem; font-size: 0.85rem; }
.plan a { display: block; text-align: center; padding: 0.65rem; border-radius: 0.5rem; background: #27445c; color: #fff; text-decoration: none; }
.plan a:focus-visible { outline: 3px solid #2f6bb8; outline-offset: 2px; }

.plans { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1rem; }
.plan {
  position: relative;
  display: grid;
  grid-row: span 5;
  grid-template-rows: subgrid;
  row-gap: 0.75rem;
}
.plan .badge { position: absolute; top: 0; right: 1rem; transform: translateY(-50%); }

@media (max-width: 40rem) {
  .plans { grid-template-columns: minmax(0, 1fr); gap: 1.5rem; }
  .plan { display: flex; flex-direction: column; }
}
== wrong style.css | lining the cards up with fixed heights and a pinned link, which breaks as soon as the text grows
body { font-family: system-ui, sans-serif; margin: 0; }
main { max-width: 60rem; margin: 0 auto; padding: 2rem 1rem; }
.plans { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1rem; }
.plan { position: relative; height: 27rem; border: 1px solid #d9d5ce; padding: 1.25rem; }
.plan h2, .plan p, .plan ul { margin: 0 0 0.75rem; }
.badge { position: absolute; top: -0.75rem; right: 1rem; }
.plan a { position: absolute; left: 1.25rem; right: 1.25rem; bottom: 1.25rem; }
@media (max-width: 40rem) { .plans { grid-template-columns: minmax(0, 1fr); } }
== wrong style.css | equal cards but the badge left in the flow and the links wherever the text ends
body { font-family: system-ui, sans-serif; margin: 0; }
main { max-width: 60rem; margin: 0 auto; padding: 2rem 1rem; }
.plans { display: flex; gap: 1rem; }
.plan { flex: 1; border: 1px solid #d9d5ce; padding: 1.25rem; }
@media (max-width: 40rem) { .plans { flex-direction: column; } }
== why
Anyone can line up three cards with the text they were given. The interviewer then pastes a paragraph into one of them. Heights that come from the content survive that, fixed numbers don't. With flexbox, `margin-top: auto` pins the link, but each card still sizes its own rows, so a longer description moves its list down. Subgrid shares the rows between cards. Say which you chose and what it doesn't do.
@end
