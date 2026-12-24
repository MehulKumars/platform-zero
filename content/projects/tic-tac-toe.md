---
kind: challenge
title: Tic-tac-toe with history
pitch: The familiar game, plus a list of moves you can step back through and a line that shows who won.
line: react
kit: react
level: 1
hours: 0.5
skills: immutable state, derived values, lists
needs: react/state, react/lists
stretch: Play against a computer that never loses; Save the game in the address so it can be shared
---
"Our youth club runs a coding taster, and I need a game to show," says Femi, who organises it. "Noughts and crosses, but you can go back a few moves and try something else."

@start
== file src/App.jsx
export default function App() {
  return (
    <main>
      <h1>Noughts and crosses</h1>
      <p role="status">Next: X</p>
      <div className="board">
        {Array.from({ length: 9 }, (_, i) => <button key={i} className="square"></button>)}
      </div>
    </main>
  );
}
== file src/style.css
body { margin: 0; font: 16px/1.5 system-ui, sans-serif; color: #1f2933; background: #f6f5f2; }
main { max-width: 28rem; margin: 0 auto; padding: 2rem 1rem; }
h1 { margin-top: 0; font-size: 1.4rem; }
ul, ol { padding-left: 1.25rem; }
button, input, select { font: inherit; color: inherit; }
button { padding: 0.35rem 0.75rem; background: #fff; border: 1px solid #7b8794; border-radius: 8px; cursor: pointer; }
input, select { padding: 0.45rem 0.65rem; background: #fff; border: 1px solid #7b8794; border-radius: 8px; }
:focus-visible { outline: 3px solid #1c6dd0; outline-offset: 2px; }
.board { display: grid; grid-template-columns: repeat(3, 4.5rem); gap: 6px; }
.square { height: 4.5rem; padding: 0; font-size: 2rem; font-weight: 700; }
.square.win { color: #fff; background: #2f6f62; }
ol { display: flex; flex-wrap: wrap; gap: 0.5rem; padding: 0; list-style: none; }
[aria-current="step"] { font-weight: 700; background: #e6efec; }
== lock src/main.jsx
import { createRoot } from 'react-dom/client';
import './style.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
@end

@milestone Play, win and go back
- The nine buttons are named `Square 1, empty` to `Square 9, empty`, row by row. A filled one is named like `Square 5, X`. X starts.
- The status says `Next: X`, `Next: O`, `Winner: X`, `Winner: O` or `Draw`.
- A taken square can't change, and nobody can play after a win. The three winning squares get the class `win`.
- Under the board, buttons read `Go to start`, `Go to move 1`, `Go to move 2` and so on. The one being shown has `aria-current="step"`.
- Playing from an earlier move replaces the moves that came after it.
== tests
const square = (n) => screen.getByRole('button', { name: new RegExp('^Square ' + n + ',') });
const play = async (...moves) => { for (const n of moves) await user.click(square(n)); };
const status = () => screen.getByRole('status');
const go = (name) => screen.queryByRole('button', { name });
test('players take turns, and a taken square stays', async () => {
  expect(square(1)).toHaveAccessibleName('Square 1, empty');
  await play(5, 5, 1);
  expect(square(5)).toHaveAccessibleName('Square 5, X');
  expect(square(5)).toHaveTextContent('X');
  expect(square(1)).toHaveAccessibleName('Square 1, O');
  expect(status()).toHaveTextContent('Next: X');
});
test('three in a row wins, lights up and ends the game', async () => {
  await play(1, 4, 2, 5, 3);
  expect(status()).toHaveTextContent('Winner: X');
  expect($$('.win')).toEqual([square(1), square(2), square(3)]);
  await play(9);
  expect(square(9)).toHaveAccessibleName('Square 9, empty');
});
test('a diagonal wins for O too', async () => {
  await play(1, 3, 2, 5, 9, 7);
  expect(status()).toHaveTextContent('Winner: O');
  expect($$('.win')).toHaveLength(3);
});
test('a line made with the last square is a win, not a draw', async () => {
  await play(1, 3, 2, 4, 5, 7, 6, 8, 9);
  expect(status()).toHaveTextContent('Winner: X');
});
test('a full board with no line is a draw', async () => {
  await play(1, 2, 3, 5, 4, 6, 8, 7, 9);
  expect(status()).toHaveTextContent('Draw');
  expect($$('.win')).toHaveLength(0);
});
test('going back shows that moment, and forward again works', async () => {
  await play(1, 4, 2, 5, 3);
  await user.click(go('Go to move 2'));
  expect(square(2)).toHaveAccessibleName('Square 2, empty');
  expect(square(4)).toHaveAccessibleName('Square 4, O');
  expect(status()).toHaveTextContent('Next: X');
  expect($$('.win')).toHaveLength(0);
  expect(go('Go to move 2')).toHaveAttribute('aria-current', 'step');
  await user.click(go('Go to move 5'));
  expect(status()).toHaveTextContent('Winner: X');
});
test('playing from the past replaces what came after', async () => {
  await play(1, 2, 3);
  await user.click(go('Go to move 1'));
  await play(9);
  expect(square(9)).toHaveAccessibleName('Square 9, O');
  expect(square(2)).toHaveAccessibleName('Square 2, empty');
  expect(go('Go to move 2')).toBeVisible();
  expect(go('Go to move 3')).toBeNull();
  await user.click(go('Go to start'));
  expect(square(1)).toHaveAccessibleName('Square 1, empty');
  expect(status()).toHaveTextContent('Next: X');
});
== hint
Store a list of boards, `[Array(9).fill(null)]` to begin with, and the number of the move being shown. The current board is `history[move]`.
== hint
Whose turn it is and who won can be worked out from those two, so they need no state of their own. For the winner, check the eight possible lines.
== hint
A new move makes `[...history.slice(0, move + 1), next]`, where `next` is a changed copy of the board.
== solve src/App.jsx
import { useState } from 'react';

const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];

export default function App() {
  const [history, setHistory] = useState([Array(9).fill(null)]);
  const [move, setMove] = useState(0);

  const board = history[move];
  const turn = move % 2 === 0 ? 'X' : 'O';
  const line = LINES.find(([a, b, c]) => board[a] && board[a] === board[b] && board[a] === board[c]);

  let status = `Next: ${turn}`;
  if (line) status = `Winner: ${board[line[0]]}`;
  else if (board.every(Boolean)) status = 'Draw';

  function play(i) {
    if (board[i] || line) return;
    const next = board.with(i, turn);
    setHistory([...history.slice(0, move + 1), next]);
    setMove(move + 1);
  }

  return (
    <main>
      <h1>Noughts and crosses</h1>
      <p role="status">{status}</p>
      <div className="board">
        {board.map((value, i) => (
          <button
            key={i}
            type="button"
            className={line?.includes(i) ? 'square win' : 'square'}
            aria-label={`Square ${i + 1}, ${value ?? 'empty'}`}
            onClick={() => play(i)}
          >
            {value}
          </button>
        ))}
      </div>
      <ol>
        {history.map((_, i) => (
          <li key={i}>
            <button type="button" aria-current={i === move ? 'step' : undefined} onClick={() => setMove(i)}>
              {i === 0 ? 'Go to start' : `Go to move ${i}`}
            </button>
          </li>
        ))}
      </ol>
    </main>
  );
}
== wrong src/App.jsx | adding to the end of the history, so the undone moves stay in it
import { useState } from 'react';

const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];

export default function App() {
  const [history, setHistory] = useState([Array(9).fill(null)]);
  const [move, setMove] = useState(0);
  const board = history[move];
  const turn = move % 2 === 0 ? 'X' : 'O';
  const line = LINES.find(([a, b, c]) => board[a] && board[a] === board[b] && board[a] === board[c]);
  const status = line ? `Winner: ${board[line[0]]}` : board.every(Boolean) ? 'Draw' : `Next: ${turn}`;

  function play(i) {
    if (board[i] || line) return;
    setHistory([...history, board.with(i, turn)]);
    setMove(history.length);
  }

  return (
    <main>
      <p role="status">{status}</p>
      <div className="board">
        {board.map((v, i) => <button key={i} className={line?.includes(i) ? 'square win' : 'square'} aria-label={`Square ${i + 1}, ${v ?? 'empty'}`} onClick={() => play(i)}>{v}</button>)}
      </div>
      {history.map((_, i) => <button key={i} aria-current={i === move ? 'step' : undefined} onClick={() => setMove(i)}>{i === 0 ? 'Go to start' : `Go to move ${i}`}</button>)}
    </main>
  );
}
== wrong src/App.jsx | keeping the turn in its own state, which is wrong after going back
import { useState } from 'react';

const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];

export default function App() {
  const [history, setHistory] = useState([Array(9).fill(null)]);
  const [move, setMove] = useState(0);
  const [turn, setTurn] = useState('X');
  const board = history[move];
  const line = LINES.find(([a, b, c]) => board[a] && board[a] === board[b] && board[a] === board[c]);
  const status = line ? `Winner: ${board[line[0]]}` : board.every(Boolean) ? 'Draw' : `Next: ${turn}`;

  function play(i) {
    if (board[i] || line) return;
    setHistory([...history.slice(0, move + 1), board.with(i, turn)]);
    setMove(move + 1);
    setTurn(turn === 'X' ? 'O' : 'X');
  }

  return (
    <main>
      <p role="status">{status}</p>
      <div className="board">
        {board.map((v, i) => <button key={i} className={line?.includes(i) ? 'square win' : 'square'} aria-label={`Square ${i + 1}, ${v ?? 'empty'}`} onClick={() => play(i)}>{v}</button>)}
      </div>
      {history.map((_, i) => <button key={i} aria-current={i === move ? 'step' : undefined} onClick={() => setMove(i)}>{i === 0 ? 'Go to start' : `Go to move ${i}`}</button>)}
    </main>
  );
}
== why
Almost everyone can draw the board. The interviewer watches how much state you keep. The history and the move number are enough, and turn, winner and draw follow from them, so they can't disagree. Copying the board instead of changing it is why the past is still there to return to.
@end
