const plan = async (name, servings) => {
  await user.click(screen.getByRole('button', { name }));
  const box = screen.getByRole('spinbutton', { name: 'Servings' });
  await user.clear(box);
  await user.type(box, String(servings));
  await user.click(screen.getByRole('button', { name: 'Add to shopping list' }));
};
await plan('Tomato soup', 4);
await plan('Rice kheer', 8);
await plan('Dal tadka', 12);
await user.click(screen.getByRole('checkbox', { name: 'milk: 1.43 l' }));
await user.click(screen.getByRole('checkbox', { name: 'sugar: 200 g' }));
