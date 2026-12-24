const key = (ago) => { const d = new Date(); d.setDate(d.getDate() - ago); return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-'); };
for (const [name, days] of [['Shoulder stretch', [6, 5, 4, 3, 2, 1, 0]], ['Short walk', [6, 5, 3, 2, 1]], ['Heel raises', [4, 3, 1, 0]], ['Ice at night', [5, 2, 1]]]) {
  await user.type(screen.getByRole('textbox', { name: 'New habit' }), name + '{Enter}');
  for (const ago of days) await user.click(screen.getByRole('button', { name: `${name} on ${key(ago)}` }));
}
