const box = screen.getByRole('textbox'); for (const t of ['winter', 'quick', 'vegetarian']) await user.type(box, t + '{Enter}');
