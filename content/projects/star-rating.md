---
kind: challenge
title: Star rating
pitch: Five stars you can hover, click and clear, that also work from the keyboard.
line: react
kit: react
level: 1
hours: 0.5
skills: state, events, accessibility
needs: react/state
stretch: Allow half stars; Save the rating and restore it after a reload
---
A product page needs a rating control. It looks tiny. It's also a favourite interview question, because it's easy to make it work for a mouse and forget everyone else.

@start
== file src/Rating.jsx
export default function Rating({ value, onChange }) {
  return <p>Rating: {value}</p>;
}
== file src/App.jsx
import { useState } from 'react';
import Rating from './Rating.jsx';

export default function App() {
  const [value, setValue] = useState(0);
  return (
    <main>
      <h1>How was your stay?</h1>
      <Rating value={value} onChange={setValue} />
      <p data-testid="saved">Saved: {value}</p>
    </main>
  );
}
== file src/style.css
body { font: 1.05rem/1.5 system-ui, sans-serif; color: #1d2733; background: #f4f6f8; margin: 0; }
main { max-width: 22rem; margin: 3rem auto; padding: 1.5rem 1.75rem; background: white; border-radius: 1rem; box-shadow: 0 12px 32px -18px rgb(20 40 60 / 0.45); }
h1 { font-size: 1.4rem; margin: 0 0 0.5rem; }
.star { font-size: 2rem; background: none; border: 0; cursor: pointer; color: #8a94a0; }
.star.on { color: #b7791f; }
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import './style.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
@end

@milestone Build the control
Show five buttons named "1 star", "2 stars" and so on. Stars up to the current value get the class `on`. The chosen star has `aria-pressed="true"` and the others `"false"`. Hovering previews a rating. Clicking the chosen star again clears it to 0.
== tests
test('five buttons with clear names', () => {
  expect(screen.getAllByRole('button')).toHaveLength(5);
  expect(screen.getByRole('button', { name: '1 star' })).toBeVisible();
  expect(screen.getByRole('button', { name: '4 stars' })).toBeVisible();
});
test('clicking fills the stars and saves the value', async () => {
  await user.click(screen.getByRole('button', { name: '3 stars' }));
  expect($$('.star.on')).toHaveLength(3);
  expect(screen.getByTestId('saved')).toHaveTextContent('Saved: 3');
});
test('hovering previews without saving', async () => {
  await user.hover(screen.getByRole('button', { name: '4 stars' }));
  expect($$('.star.on')).toHaveLength(4);
  expect(screen.getByTestId('saved')).toHaveTextContent('Saved: 0');
  await user.unhover(screen.getByRole('button', { name: '4 stars' }));
  expect($$('.star.on')).toHaveLength(0);
});
test('clicking the chosen star again clears it', async () => {
  const two = screen.getByRole('button', { name: '2 stars' });
  await user.click(two);
  await user.click(two);
  await user.unhover(two);
  expect(screen.getByTestId('saved')).toHaveTextContent('Saved: 0');
});
test('the chosen star is announced as pressed', async () => {
  await user.click(screen.getByRole('button', { name: '3 stars' }));
  expect(screen.getByRole('button', { name: '3 stars' })).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByRole('button', { name: '2 stars' })).toHaveAttribute('aria-pressed', 'false');
});
== hint
Keep the hovered number in its own state. What you show is `hover || value`.
== hint
`aria-label={n === 1 ? '1 star' : n + ' stars'}` gives each button its name.
== hint
Clearing: `onChange(n === value ? 0 : n)`.
== solve src/Rating.jsx
import { useState } from 'react';

export default function Rating({ value, onChange }) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;

  return (
    <div onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          className={n <= shown ? 'star on' : 'star'}
          aria-label={n === 1 ? '1 star' : `${n} stars`}
          aria-pressed={n === value}
          onMouseEnter={() => setHover(n)}
          onMouseLeave={() => setHover(0)}
          onClick={() => onChange(n === value ? 0 : n)}
        >
          ★
        </button>
      ))}
    </div>
  );
}
== wrong src/Rating.jsx | saving on hover, so passing the mouse over it changes the rating
export default function Rating({ value, onChange }) {
  return (
    <div>
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} className={n <= value ? 'star on' : 'star'} aria-label={n === 1 ? '1 star' : `${n} stars`} aria-pressed={n === value} onMouseEnter={() => onChange(n)} onClick={() => onChange(n)}>★</button>
      ))}
    </div>
  );
}
== why
Two pieces of state with different jobs: what's saved, and what's being pointed at. Mixing them is the usual mistake.
@end
