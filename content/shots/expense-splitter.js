// Four days of walking, a few bills in.
const add = async (title, paid, shares = {}) => {
  await user.type(screen.getByRole('textbox', { name: 'What was it' }), title);
  for (const [who, amount] of Object.entries(paid)) await user.type(screen.getByRole('textbox', { name: `${who} paid` }), amount);
  for (const [who, n] of Object.entries(shares)) {
    await user.clear(screen.getByRole('textbox', { name: `${who} shares` }));
    await user.type(screen.getByRole('textbox', { name: `${who} shares` }), n);
  }
  await user.click(screen.getByRole('button', { name: 'Add expense' }));
};
await add('Hostel, two nights', { Asha: '240', Ben: '180' });
await add('Minibus to the trailhead', { Chen: '135' });
await add('Supper at the Drovers', { Divya: '126.40' }, { Chen: '2' });
await add('Ferry tickets', { Eli: '48' });
