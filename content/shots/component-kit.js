// A review in progress: one booking made, a number checked, and a saved message held open.
const section = (name) => within(screen.getByRole('region', { name }));
await user.click(section('Button').getByRole('button', { name: 'Book slot' }));
await user.type(section('Field').getByRole('textbox', { name: 'Patient name' }), 'Asha Rao');
await user.type(section('Field').getByRole('textbox', { name: 'Phone number' }), '98450');
await user.click(section('Field').getByRole('button', { name: 'Check number' }));
await wait(1400);
await user.click(section('Toast').getByRole('button', { name: 'Save record' }));
await user.hover(screen.getByText('Record saved'));
