await user.type(screen.getByLabelText('Your name'), 'asha');
for (const [key, about] of [['new-address-form', 'Shorter address form, fits long society names'], ['cash-on-delivery', 'Pay the rider at the door'], ['live-rider-map', 'Show the rider on a map']]) {
  await user.type(screen.getByLabelText('New flag key'), key);
  await user.type(screen.getByLabelText('Description'), about);
  await user.click(screen.getByRole('button', { name: 'Add flag' }));
  await screen.findByRole('switch', { name: `${key} on` });
}
const set = async (key, percent) => {
  await user.click(screen.getByRole('switch', { name: `${key} on` }));
  await wait(60);
  const box = screen.getByRole('spinbutton', { name: `${key} percent` });
  await user.clear(box);
  await user.type(box, String(percent));
  await user.click(screen.getByRole('button', { name: `Save ${key}` }));
  await wait(60);
};
await set('new-address-form', 25);
await set('cash-on-delivery', 80);
await set('live-rider-map', 5);
await user.click(screen.getByRole('button', { name: 'Kill live-rider-map' }));
await user.type(screen.getByRole('textbox', { name: 'Reason for killing live-rider-map' }), 'map was blank on old phones');
await user.click(screen.getByRole('button', { name: 'Confirm kill live-rider-map' }));
await wait(80);
await user.click(screen.getByRole('button', { name: 'History for new-address-form' }));
