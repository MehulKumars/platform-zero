const fill = async (label, value) => { const box = screen.getByLabelText(label); await user.clear(box); await user.type(box, String(value)); };
for (const [code, qty, job] of [['BRK-014', 4, 'J-214'], ['CAB-001', 6, 'J-217'], ['TUB-700', 3, 'J-219']]) {
  const select = screen.getByRole('combobox', { name: 'Part' });
  await user.selectOptions(select, Array.from(select.options).find((o) => o.textContent.includes(code)));
  await fill('Quantity', qty);
  await fill('Job number', job);
  await user.click(screen.getByRole('button', { name: 'Reserve' }));
}
