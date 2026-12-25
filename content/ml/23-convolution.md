---
title: Convolution
goal: Compute a convolution and explain why networks for images use it.
min: 26
needs: ml/neural-networks, ml/gradients
---
Here is one row of a photo, as brightness from 0 (black) to 9 (white): `[0, 0, 9, 9]`. Something changes in the middle of it, and you'd like a program to find where.

@predict py Slide the pair [-1, 1] along the row
row = [0, 0, 9, 9]
w = [-1, 1]
out = []
for i in range(len(row) - 1):
    out.append(w[0] * row[i] + w[1] * row[i + 1])
print(out)
== options
[0, 9, 0]
[0, 0, 9]
[0, -9, 0]
[0, 9, 18]
== output
[0, 9, 0]
== why
Each output looks at two neighbours and works out the right one minus the left one. Where they're equal the result is 0. The only large number sits where dark turns into light, so you've built an edge detector out of two weights.
== step
| i = 0
| out = [0]
The pair covers `0, 0`. That gives -1 × 0 + 1 × 0 = 0.
== step
| i = 1
| out = [0, 9]
The pair moves one place right and covers `0, 9`. That gives -1 × 0 + 1 × 9 = 9.
== step
| i = 2
| out = [0, 9, 0]
Now it covers `9, 9`, so -9 + 9 = 0.
@end

The small list of weights is called a **filter** (or kernel). Sliding it over the input, and at each place multiplying matching numbers and adding them up, is called **convolution**. The list of results is a **feature map**: it says where in the input the filter's pattern shows up.

## Images are grids

A grey image is a grid of numbers, one per pixel. A colour image is three grids stacked, for red, green and blue. Each grid in the stack is called a **channel**.

For a grid, the filter is a small square, often 3 by 3. You lay it over a patch of the image, multiply the nine pairs, add them, and write down one number. Then you move it along and do it again.

@viz A 3 by 3 filter crossing an edge
The image is dark on the left and bright on the right. The filter's left column is -1 and its right column is 1.
== draw
img = [[0, 0, 0, 9, 9] for _ in range(4)]
f = [[-1, 0, 1] for _ in range(3)]
out = [["?"] * 3 for _ in range(2)]
show(grid(img, name="image, 4 by 5"), grid(f, name="filter, 3 by 3"), grid(out, name="feature map"), note="The filter fits in 2 places going down and 3 going across, so the feature map is 2 by 3.")
for r in range(2):
    for c in range(3):
        patch = [(r + i, c + j) for i in range(3) for j in range(3)]
        left = sum(img[r + i][c] for i in range(3))
        right = sum(img[r + i][c + 2] for i in range(3))
        total = sum(f[i][j] * img[r + i][c + j] for i in range(3) for j in range(3))
        out[r][c] = total
        show(grid(img, hi=patch, name="image, 4 by 5"), grid(f, name="filter, 3 by 3"), grid(out, hi=[(r, c)], name="feature map"), note=f"Right column of the patch adds to {right}, left column to {left}. The middle column is multiplied by 0. So this place gets {right} - {left} = **{total}**.")
show(grid(out, ok=[(r, c) for r in range(2) for c in range(1, 3)], name="feature map"), note="The large values mark the places where the patch contains the dark to bright edge. The first column saw only dark, so it got 0.")
@end

A layer of a network usually adds a bias to each result and then applies ReLU, as with any neuron. So one spot of a feature map is a neuron that is wired to a small patch, and every spot **shares the same weights**.

One naming detail. In mathematics, convolution turns the filter upside down and back to front before sliding it. Networks skip the flip: the weights are learned, so a flipped set would be learned just as well.

@code py Write conv2d
`image` and `filt` are lists of rows. `filt` is square, F by F. Slide it over the image, moving `stride` places each step, both across and down, and return the feature map. Use only positions where the whole filter is inside the image. Don't flip the filter.
== starter
def conv2d(image, filt, stride=1):
    f = len(filt)
    out = []
    # one row of results for each top position of the filter
    return out
== solution
def conv2d(image, filt, stride=1):
    f = len(filt)
    out = []
    for r in range(0, len(image) - f + 1, stride):
        row = []
        for c in range(0, len(image[0]) - f + 1, stride):
            total = 0
            for i in range(f):
                for j in range(f):
                    total += filt[i][j] * image[r + i][c + j]
            row.append(total)
        out.append(row)
    return out
== tests
img = [[0, 0, 0, 9, 9] for _ in range(4)]
edge = [[-1, 0, 1] for _ in range(3)]
check("the edge from the picture", conv2d(img, edge), [[0, 27, 27], [0, 27, 27]])
check("a filter is not flipped", conv2d([[1, 2], [3, 4]], [[1, 0], [0, 0]]), [[1]])
check("a 1 by 1 filter scales every pixel", conv2d([[1, 2], [3, 4]], [[10]]), [[10, 20], [30, 40]])
check("stride 2 skips positions", conv2d([[r * 5 + c for c in range(5)] for r in range(5)], [[1, 0], [0, 0]], 2), [[0, 2], [10, 12]])
check("a wide image gives a wide map", conv2d([[1, 2, 3, 4]], [[2]]), [[2, 4, 6, 8]])
== wrong
def conv2d(image, filt, stride=1):
    f = len(filt)
    return [[sum(filt[f - 1 - i][f - 1 - j] * image[r + i][c + j] for i in range(f) for j in range(f))
             for c in range(0, len(image[0]) - f + 1, stride)] for r in range(0, len(image) - f + 1, stride)]
== wrong
def conv2d(image, filt, stride=1):
    f = len(filt)
    return [[sum(filt[i][j] * image[r + i][c + j] for i in range(f) for j in range(f))
             for c in range(0, len(image[0]) - f, stride)] for r in range(0, len(image) - f, stride)]
== hint
The top row of the filter can start at image rows 0 up to `len(image) - f`, including that last one.
== hint
`range(0, len(image) - f + 1, stride)` gives the top positions. Do the same across with `len(image[0])`.
== hint
Inside, add up `filt[i][j] * image[r + i][c + j]` for all `i` and `j` below `f`.
== why
Two mistakes are common here. Leaving out the `+ 1` loses the last row and column of positions. Reading the filter backwards is what a maths textbook does, and it gives different numbers from any network library.
@end

## How big is the output

You've now seen three things that change the size of a feature map.

- A wider **filter** fits in fewer places.
- A larger **stride**, the number of pixels the filter moves each step, gives fewer results.
- **Padding** means adding a border of zeros around the image first. It gives the filter more places, and lets it centre on edge pixels.

Count with numbers first. The image is 7 wide, the filter 3 wide, no padding, stride 1. The filter's left edge can be at 0, 1, 2, 3 or 4: five places. Add 1 pixel of padding on each side and the width becomes 9, so there are 7 places, the same as the original width.

@rule The width of a feature map
With image width W, filter width F, padding P on each side and stride S:

```math
\text{output width} = \left\lfloor \frac{W - F + 2P}{S} \right\rfloor + 1
```

1. W + 2P is the width after padding.
2. Taking away F leaves how far the filter can slide.
3. Divide by S to count the moves, and drop any remainder (that's what the half brackets mean).
4. Add 1 for the starting place.

The height follows the same rule. With stride 1, padding (F - 1) / 2 keeps the size unchanged, for an odd F.
@end

@predict py Work each out before you run it
def width(w, f, p, s):
    return (w - f + 2 * p) // s + 1

print(width(32, 5, 0, 1))
print(width(32, 3, 1, 1))
print(width(32, 3, 1, 2))
== options
28\n32\n16
27\n32\n16
28\n32\n17
28\n34\n16
== output
28
32
16
== why
The first filter can start at 0 to 27, which is 28 places. The second has padding 1 with a 3 wide filter, so the size stays at 32. In the third, (32 - 3 + 2) / 2 is 15.5, the half move is dropped, and adding 1 gives 16.
@end

## Many filters, many channels

One filter finds one pattern, so a layer has many. A layer with 32 filters produces 32 feature maps, stacked as 32 channels. The next layer treats that stack as its input image.

A filter always reaches through **all** the input channels. On a colour image a "3 by 3" filter is really 3 by 3 by 3, with 27 weights. It multiplies 27 pairs and adds them into one number.

@rule Parameters of a convolution layer
With filter width F, C input channels and K filters:

```math
\text{parameters} = (F \times F \times C + 1) \times K
```

F × F × C weights per filter, plus 1 bias, times the number of filters. The layer gives K output channels. The image's width and height don't appear.
@end

@quiz A layer has 16 filters of 3 by 3, and its input has 8 channels. How many parameters does it have?
- 160 | That's (3 × 3 + 1) × 16. Each filter also has to reach through all 8 input channels.
+ 1,168 | Right: (3 × 3 × 8 + 1) × 16 = 73 × 16.
- 1,160 | Close. That's 72 weights times 16, plus 8 biases. There's one bias per filter, so 16 of them.
- It depends on the image size | It doesn't. The same weights are used at every position, however many positions there are.
@end

@why Why share weights
Take a colour image of 200 by 200 pixels. That's 120,000 numbers. A full layer, where every neuron reads every number, needs 120,000 weights per neuron, so 1,000 neurons cost 120 million. A layer of 32 filters of 3 by 3 costs 896.

The full layer also has to learn "edge here" separately for every place in the picture. Convolution builds in two guesses about images: nearby pixels belong together, and a pattern worth finding in one corner is worth finding in the others. The price is that it's a poor fit for data where those guesses are false, such as the columns of a spreadsheet.
@end

## Shrinking, and seeing further

**Max pooling** cuts a feature map into small windows, usually 2 by 2, and keeps the largest number in each. It has no weights. A 4 by 4 map becomes 2 by 2, which means less work later, and a pattern that shifts by a pixel often gives the same result. **Average pooling** takes the mean instead.

@code py Max pooling
Return the max pooled version of `grid` using windows of `size` by `size` that don't overlap. Ignore leftover rows or columns that can't fill a window.
== starter
def max_pool(grid, size=2):
    return grid
== solution
def max_pool(grid, size=2):
    out = []
    for r in range(0, len(grid) - size + 1, size):
        row = []
        for c in range(0, len(grid[0]) - size + 1, size):
            row.append(max(grid[r + i][c + j] for i in range(size) for j in range(size)))
        out.append(row)
    return out
== tests
g = [[1, 3, 2, 0], [4, 2, 1, 1], [0, 0, 5, 6], [0, 9, 7, 8]]
check("four windows", max_pool(g), [[4, 2], [9, 8]])
check("negative numbers", max_pool([[-5, -2], [-9, -3]]), [[-2]])
check("leftovers are dropped", max_pool([[1, 2, 100], [3, 4, 100], [100, 100, 100]]), [[4]])
check("windows of 3", max_pool([[1, 2, 3], [4, 5, 6], [7, 8, 9]], 3), [[9]])
== wrong
def max_pool(grid, size=2):
    return [[max(grid[r + i][c + j] for i in range(size) for j in range(size))
             for c in range(len(grid[0]) - size + 1)] for r in range(len(grid) - size + 1)]
== hint
This is your `conv2d` loop with a stride equal to the window size.
== hint
In place of the sum of products, take `max` of the values in the window.
== why
The window moves by its own width, so each number is looked at once. Moving by 1 would give a map that's hardly smaller.
@end

The patch of the original image that can affect one number is called its **receptive field**. After one 3 by 3 layer it's 3 by 3. A second 3 by 3 layer reads a 3 by 3 patch of the first layer's map, and those nine spots together cover 5 by 5 pixels. A third covers 7 by 7.

So depth lets small filters see large things. In trained image networks the first layers tend to respond to edges and colours, and later ones to textures and parts of objects. Nobody types those filters in. They start random, and gradient descent changes them, as it does any other weight.

@code py Learn a filter instead of writing it
Someone ran a secret 2 value filter `w` over some rows, and you have the rows and the results. Find `w` by gradient descent, starting from `[0.0, 0.0]`. Each output is `w[0]*row[i] + w[1]*row[i+1]`. The loss is the mean of the squared errors over all positions of all rows. Take `steps` steps of size `lr`.
== starter
def learn(rows, targets, lr, steps):
    w = [0.0, 0.0]
    for _ in range(steps):
        grad = [0.0, 0.0]
        # visit every position of every row
    return w
== solution
def learn(rows, targets, lr, steps):
    w = [0.0, 0.0]
    for _ in range(steps):
        grad = [0.0, 0.0]
        n = 0
        for row, want in zip(rows, targets):
            for i in range(len(row) - 1):
                error = w[0] * row[i] + w[1] * row[i + 1] - want[i]
                grad[0] += 2 * error * row[i]
                grad[1] += 2 * error * row[i + 1]
                n += 1
        w[0] -= lr * grad[0] / n
        w[1] -= lr * grad[1] / n
    return w
== tests
rows = [[0, 0, 1, 1, 0], [1, 0, 1, 0, 1]]
def apply(f): return [[f[0] * r[i] + f[1] * r[i + 1] for i in range(len(r) - 1)] for r in rows]
check("finds the edge filter", [round(x, 3) for x in learn(rows, apply([-1, 1]), 0.3, 300)], [-1.0, 1.0])
check("finds a blur filter", [round(x, 3) for x in learn(rows, apply([0.5, 0.5]), 0.3, 300)], [0.5, 0.5])
check("one step from zero", [round(x, 4) for x in learn([[1, 2, 1]], [[3, 0]], 0.1, 1)], [0.3, 0.6])
== wrong
def learn(rows, targets, lr, steps):
    w = [0.0, 0.0]
    for _ in range(steps):
        for row, want in zip(rows, targets):
            for i in range(len(row) - 1):
                error = w[0] * row[i] + w[1] * row[i + 1] - want[i]
                w[0] -= lr * 2 * error * row[i]
                w[1] -= lr * 2 * error * row[i + 1]
    return w
== hint
There is one pair of weights, used at every position. So every position adds its own blame to the same two gradients.
== hint
At position `i`, `error = output - target`. The slope for `w[0]` gets `2 * error * row[i]`, and for `w[1]` gets `2 * error * row[i + 1]`.
== hint
Count the positions, divide both sums by the count, then update once per step.
== why
Shared weights change one thing in training: the slopes from all positions are added (here, averaged) into one update. Updating after every position is a different method, and the one step test tells them apart.
@end

@quiz A network learned to recognise upright cats. You show it a cat turned upside down. What should you expect from convolution?
- It works, because the filters slide over the whole image | Sliding handles a pattern that **moves**. A turned pattern is a different pattern to the same filter.
+ It may well fail, unless it saw turned cats in training | Right. Nothing in convolution handles rotation or a change of size.
- Pooling takes care of it | Pooling forgives shifts of a pixel or so inside a window. It can't turn anything.
@end

You can teach such things with **augmentation**: during training, show flipped, shifted, rotated or recoloured copies of your images, with the same label. Choose only changes that keep the label true. A turned cat is still a cat, and a turned 6 can become a 9.

With little data, the usual route is to start from a network someone already trained on millions of images, replace its last layer with one for your classes, and train that. The early filters for edges and textures carry over.

Very deep stacks are hard to train. The common fix is a **residual** or shortcut connection, which adds a block's input to its output, `output = x + F(x)`, so the gradient has a direct path back. You'll meet it again in transformers.

@code py Vertical bar or horizontal bar
Each image is 6 by 6, all zeros except one straight bar of three bright pixels, standing up or lying down, anywhere in the image, **including along the border**. Write `which(image)` to return `"vertical"` or `"horizontal"`, using two filters that you choose. `conv2d` is given.
== starter
def conv2d(image, f):
    n = len(f)
    return [[sum(f[i][j] * image[r + i][c + j] for i in range(n) for j in range(n))
             for c in range(len(image[0]) - n + 1)] for r in range(len(image) - n + 1)]

def which(image):
    return "vertical"
== solution
def conv2d(image, f):
    n = len(f)
    return [[sum(f[i][j] * image[r + i][c + j] for i in range(n) for j in range(n))
             for c in range(len(image[0]) - n + 1)] for r in range(len(image) - n + 1)]

def pad(image):
    wide = len(image[0]) + 2
    return [[0] * wide] + [[0] + row + [0] for row in image] + [[0] * wide]

def which(image):
    upright = [[-1, 2, -1], [-1, 2, -1], [-1, 2, -1]]
    flat = [[-1, -1, -1], [2, 2, 2], [-1, -1, -1]]
    big = pad(image)
    v = max(max(row) for row in conv2d(big, upright))
    h = max(max(row) for row in conv2d(big, flat))
    return "vertical" if v > h else "horizontal"
== tests
def bar(r, c, dr, dc, bright=9):
    g = [[0] * 6 for _ in range(6)]
    for k in range(3): g[r + dr * k][c + dc * k] = bright
    return g
check("upright, in the middle", which(bar(1, 3, 1, 0)), "vertical")
check("flat, in the middle", which(bar(3, 1, 0, 1)), "horizontal")
check("every upright bar", all(which(bar(r, c, 1, 0)) == "vertical" for r in range(4) for c in range(6)), True)
check("every flat bar", all(which(bar(r, c, 0, 1)) == "horizontal" for r in range(6) for c in range(4)), True)
check("dim bars too", (which(bar(0, 0, 1, 0, 2)), which(bar(5, 3, 0, 1, 2))), ("vertical", "horizontal"))
== wrong
def conv2d(image, f):
    n = len(f)
    return [[sum(f[i][j] * image[r + i][c + j] for i in range(n) for j in range(n))
             for c in range(len(image[0]) - n + 1)] for r in range(len(image) - n + 1)]
def which(image):
    v = max(max(row) for row in conv2d(image, [[-1, 2, -1]] * 3))
    h = max(max(row) for row in conv2d(image, [[-1, -1, -1], [2, 2, 2], [-1, -1, -1]]))
    return "vertical" if v > h else "horizontal"
== hint
A filter for an upright line has a positive middle column and negative sides. Turn it for the flat one.
== hint
You don't care where the bar is, so take the largest value of each whole feature map and compare the two.
== hint
If border bars fail, look at where the middle column of your filter can reach without padding. Add a border of zeros first.
== why
Without padding, a bar in column 0 only ever meets the filter's negative left column, so the upright filter never fires on it. Taking the largest value of a whole map is **global max pooling**: it answers "is the pattern anywhere?" and throws the position away.
@end

@deep Filters, strides and libraries
In PyTorch a layer like the ones above is `nn.Conv2d(3, 32, kernel_size=3, padding=1)`: 3 channels in, 32 out. On your own machine you can print the sizes of its `weight` and `bias` and count 896 numbers. It runs thousands of these multiplications at once on a graphics processor, which is why real code never loops over pixels in Python.

A 1 by 1 filter looks useless on one channel. On many channels it mixes them at each pixel, and networks use it to change the number of channels cheaply.
@end

@ask
? Who decides how many filters and layers there are?
You do. These are settings, chosen by trying options and comparing on validation data. Most people start from a published design.
? Why odd filter widths like 3 and 5?
An odd width has a middle pixel, and padding of (F - 1) / 2 on each side keeps the size the same.
? Are image models still built this way?
Many are. Transformers, which you'll meet at the end of the next unit, are also used on images, by cutting a picture into patches.
@end

@card How wide is a feature map for width W, filter F, padding P, stride S? :: (W - F + 2P) / S, rounded down, plus 1.
@card How many parameters does a convolution layer have? :: (F × F × input channels + 1) × filters. The image size doesn't matter.
@card Why does convolution share weights across positions? :: Far fewer parameters, and a pattern learned in one place is found everywhere.
