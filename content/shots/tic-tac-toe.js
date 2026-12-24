for (const i of [4, 0, 2, 6, 3]) { const b = $$('button').filter((x) => !/start|move/i.test(x.textContent)); await user.click(b[i]); }
