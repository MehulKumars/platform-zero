# Machine learning

**For:** people who finished the Python basics (lists, dicts, functions, classes) and school maths (algebra, graphs, percentages). No calculus or linear algebra assumed.
**By the end:** frame a problem as learning from data, or say why not; build linear and logistic regression, a tree and a small neural network in plain Python; test a model without fooling themselves; pick a metric and threshold from what mistakes cost; say what happens inside a language model; answer the usual ML interview questions with reasons.
**What was wrong:** there is no ML course. The nearest thing is in `ai`: "How a model learns" (`gradients`) jumps from a slider to writing autograd with no lines, loss or slope taught first. "Attention" gives query, key, value without vectors, dot products or matrices. "Overfitting" is one quiz. "Evals: proving it works" has precision and recall but no train/test split or leakage.
**Compared with:** [Google ML Crash Course](https://developers.google.com/machine-learning/crash-course) (categorical and numerical data, production, fairness, AutoML); [CS229 syllabus, Fall 2021](https://cs229.stanford.edu/syllabus-fall2021.html) (naive Bayes, kernels and SVM, EM, RL, fairness); [CS231n notes](https://cs231n.github.io/) (backprop, initialisation, sanity checks, convolution); [Dive into Deep Learning](https://d2l.ai/) (from scratch code, optimisers, attention, distribution shift); [fast.ai](https://course.fast.ai/) (deployment, random forests, collaborative filtering, ethics); [Hugging Face courses](https://huggingface.co/learn) (tokens, transformers, fine-tuning). Left out on purpose, mention in passing only: SVM and kernels, EM, GANs, diffusion.

## Units
1. Learning from data | what a model is and a first one by hand | learning-from-data, features, first-model
2. Fitting numbers | loss, slopes and a line from scratch | loss, gradient-descent, linear-regression
3. Choosing a class | probabilities, honest testing and a real decision | logistic-regression, softmax, splits, metrics, decisions
4. New data and other models | why models fail on it, and the classics | overfitting, regularisation, simple-classifiers, trees, ensembles
5. Other ways to learn | no labels, rewards, taste | clustering, pca, reinforcement, recommenders
6. Neural networks | from one neuron to a training recipe | neural-networks, gradients, convolution, optimisers
7. Language | from sequences to a transformer | sequences, embeddings, attention, transformers
8. In the world | harm, running it, reading research, one whole build | fairness, shipping, papers, churn-model

## Lessons

"NumPy: gains" marks lessons that would benefit if we ship it. All of them build the idea in plain Python first. "(new sim)" marks a picture that doesn't exist yet.

### 01 learning-from-data (new) Rules you write, rules you fit
- **Goal:** Decide whether a problem wants a learned model, written rules or neither.
- **Needs:** Functions.
- **Teach:** A program maps input to output; normally you write the mapping. In ML you give examples and a procedure picks the mapping. Words: example, feature (input), label (wanted output), model (function with adjustable numbers, the parameters), training (choosing them), inference (using them). Supervised: labels exist; regression predicts a number, classification a class. Unsupervised: no labels. Reinforcement: rewards after actions. Don't use ML when a rule is exact (tax slabs), there are no or few examples, you can't say what a right answer is, or a wrong answer can't be tolerated and can't be checked. Try a heuristic first and keep it as the baseline to beat.
- **Why it's like this:** Hand-written rules become unmanageable where the pattern is real but hard to state (spam, handwriting). The price is that behaviour now depends on the data. Google's first rule of ML is not to be afraid to launch without it.
- **Walk through:** A library's late fee (a rule); guessing which returned books are damaged from photos (learning); next week's visitors (try last week's number first).
- **People get wrong:** Thinking a model understands the task. Thinking more data fixes a wrong label. Reaching for ML with no baseline.
- **Practise:** @sort problems into rules, supervised, unsupervised; @quiz regression or classification; @code a rule-based spam check and measure how many of 12 messages it gets; @spot the label that leaks the answer into the input; @open a clinic wants AI to set appointment lengths: what do you ask first?
- **Sources:** https://developers.google.com/machine-learning/crash-course, https://developers.google.com/machine-learning/guides/rules-of-ml

### 02 features (new) Turning things into numbers
- **Goal:** Turn raw rows into numbers a model can use, without inventing meaning.
- **Needs:** learning-from-data.
- **Teach:** A row becomes a list of numbers, a vector. Numbers: keep or scale. Scale to 0 to 1: `(x-min)/(max-min)`. Z-score: subtract mean, divide by standard deviation (teach both here: mean, then average squared distance from it, then square root). Long tails (prices, views): take the log. Clip wild values only if they aren't real signal. Categories: one column per value, 1 or 0 (one-hot); never number cities 1, 2, 3. Unknown category at prediction time needs a slot. Missing values: fill from training data and add a `was_missing` column. Every statistic (min, mean, category list) comes from training data and is reused unchanged later.
- **Why it's like this:** Models do arithmetic, so 3 is three times 1 to them. Scale decides which column dominates distances and how fast gradient descent goes.
- **Walk through:** Scale sizes 30, 50, 100 square metres both ways; one-hot three cities including one never seen.
- **People get wrong:** Numbering categories. Scaling new data with its own min and max. Treating 0 and missing as the same.
- **Practise:** @quiz which columns are categories; @code `zscore` fit and apply as two functions; @code one-hot with an unknown slot; @predict apply training min/max to a bigger value (above 1); @code build vectors from messy bike-rental rows.
- **Sources:** https://developers.google.com/machine-learning/crash-course/numerical-data/normalization, https://scikit-learn.org/stable/common_pitfalls.html

### 03 first-model (new) A model you fit by hand
- **Goal:** Fit a one-number classifier and compare it with a baseline.
- **Needs:** features.
- **Teach:** Task: flag parcels as fragile-handling from weight. Model: `heavy if weight > t`. The parameter is t. Training is trying every useful t (midpoints between sorted values) and keeping the one with fewest mistakes. Baseline: always answer the most common class; a model that can't beat it has learned nothing. Then score on examples not used to choose t. Two features: a weighted sum `w1*x1 + w2*x2 + b > 0` is a straight line; introduce weights and bias. Some data no line separates (XOR), which later models address.
- **Why it's like this:** This is the whole of ML in small: a family of functions, a score, a search, a fresh test. Later lessons only change the family and search smarter, because trying every value fails with many parameters.
- **Walk through:** Six labelled weights, five thresholds, mistakes at each; then 3 new parcels where the best t makes one mistake.
- **People get wrong:** Judging on the training examples. Forgetting the baseline: 95% accuracy when 95% are one class.
- **Practise:** @sim fitline (new sim, threshold mode); @predict baseline accuracy; @code best_threshold; @order the train then test steps; @open why 100% on 6 examples means little; @code checkpoint: search w1, w2, b on a small grid and report train and new-data scores.
- **Sources:** https://developers.google.com/machine-learning/crash-course, https://developers.google.com/machine-learning/guides/rules-of-ml, https://cs231n.github.io/classification/

### 04 loss (new) Measuring how wrong
- **Goal:** Compute a loss and choose one that matches what errors cost.
- **Needs:** first-model.
- **Teach:** Regression model `pred = w*x + b`: w is slope, b the value at 0. Error = pred - truth. Loss is one number over all examples, lower is better. MAE: mean of absolute errors. MSE: mean of squares. RMSE: root of MSE, back in the label's unit. Signed errors cancel, so they aren't a loss. Squaring makes one error of 10 weigh as much as a hundred errors of 1, so MSE pulls the line toward outliers; MAE doesn't. Counting mistakes is flat almost everywhere, so it gives no direction to improve. For a constant guess, MSE is lowest at the mean, MAE at the median (let them find this by trying).
- **Why it's like this:** A loss turns 'better' into arithmetic a search can use. MSE is smooth and has a tidy slope; MAE is sturdier against bad rows.
- **Walk through:** Three delivery-time predictions with errors 1, -1, 10 give MAE 4, MSE 34, RMSE 5.83.
- **People get wrong:** Comparing MSE across different units or data sets. Thinking loss 0 is the goal. Removing outliers because they hurt the score.
- **Practise:** @predict MAE and MSE; @code mse and mae; @sim fitline (new sim: drag w and b, see residuals and loss); @code find the best constant for both losses; @quiz which loss when rare huge delays are what matters; @open an outlier that might be a typo or a real event.
- **Sources:** https://developers.google.com/machine-learning/crash-course/linear-regression/loss

### 05 gradient-descent (new) Walking downhill
- **Goal:** Run gradient descent by hand with real numbers and tune the learning rate.
- **Needs:** loss, slope of a line.
- **Teach:** Slope of loss: nudge w by h, `(L(w+h) - L(w-h)) / 2h`. Positive slope means increasing w makes it worse. Update `w = w - lr * slope`, all parameters from the same old values. Gradient: the list of slopes, one per parameter. For MSE on a line: `dw = mean(2*error*x)`, `db = mean(2*error)` (explain from the nudge, then the power rule in one step). Too small a rate crawls; too large overshoots and grows. Stop when loss stops falling. Unscaled features force a tiny rate. Batch: all rows; stochastic or mini-batch: a few shuffled rows, noisier and cheaper; an epoch is one pass. A line with MSE has one bowl; networks don't.
- **Why it's like this:** Trying all values is hopeless with many parameters; the slope says which way at each one for the cost of a pass.
- **Walk through:** Data (1,3), (2,5), (3,7), start 0, 0, lr 0.1. Loss 27.67, slopes -22.67 and -10, so w 2.27, b 1.0; loss 0.33; next w 2.02, b 0.89, loss 0.005.
- **People get wrong:** Adding the gradient. Updating w then using the new w for b. Thinking a zero slope is always the best point.
- **Practise:** @sim descent; @predict one step; @code numeric slope; @code train `w, b` for n steps; @spot sequential update bug; @code mini-batches with a given rng; @open loss goes 5, 9, 40: what and why.
- **Sources:** https://developers.google.com/machine-learning/crash-course/linear-regression/gradient-descent, https://cs231n.github.io/neural-networks-3/

### 06 linear-regression (new) Many features, one line of code
- **Goal:** Build and check linear regression with several features from scratch.
- **Needs:** gradient-descent, features.
- **Teach:** `pred = dot(w, x) + b`, where dot multiplies matching places and adds. A data set is a matrix: rows are examples, columns features; predictions are each row dotted with w. Gradient for weight j: `mean(2*error*x_j)`. Scale features first, using training statistics. A weight means: change in prediction per one unit of that feature, others held fixed; after scaling, per one standard deviation. Correlated features share credit unpredictably. A line can't bend, but added columns (x squared, x times y) let the same method fit curves. Check: compare with a mean-guess baseline and look at errors against each feature. There is also a direct solution by algebra (normal equations); name it only.
- **Why it's like this:** Vectors are bookkeeping: they let one line serve 2 or 2,000 features, and hardware does them in parallel.
- **Walk through:** Two features, two rows, predictions and both weight slopes by hand.
- **People get wrong:** Reading a weight as proof of cause. Comparing weights of unscaled features. Extrapolating far outside the data.
- **Practise:** @code dot and predict; @code gradient; @code fit with scaling; @predict a weight's meaning; @code add a squared feature and beat the line; @quiz two near-copy columns. Checkpoint of the unit: rent estimator with baseline. NumPy: gains.
- **Sources:** https://developers.google.com/machine-learning/crash-course/linear-regression/gradient-descent, https://developers.google.com/machine-learning/crash-course/numerical-data/normalization

### 07 logistic-regression (new) From a score to a probability
- **Goal:** Build a yes or no classifier that outputs probabilities.
- **Needs:** linear-regression.
- **Teach:** Score `z = dot(w,x)+b` can be any number. Sigmoid `p = 1/(1+e^-z)` squeezes it into 0 to 1; z 0 gives 0.5. z is the log of the odds p/(1-p), so a weight adds to log odds. Teach e^x and log as inverse buttons. Loss (log loss): `-log(p)` if truth is 1, else `-log(1-p)`; confident and wrong costs hugely. Its slope for weight j is `mean((p - y)*x_j)`. Decision boundary is where z = 0, a straight line. Threshold 0.5 is a choice, not part of the model. Compute safely: avoid log(0), branch on sign of z for exp overflow. Perfectly separable data pushes weights up forever without regularisation.
- **Why it's like this:** Squared error on a sigmoid flattens where the model is badly wrong; log loss keeps a strong pull there.
- **Walk through:** w=0.8, b=-1, x=2: z 0.6, p 0.646, loss 0.437 if true, 1.037 if false.
- **People get wrong:** Calling it regression of the label. Reading p=0.9 as certainty. Thinking the boundary curves.
- **Practise:** @sim boundary (new sim); @predict sigmoid of 0 and large z; @code safe sigmoid; @code log loss; @code train it; @quiz what raising b does; @code add a feature so a ring of points separates.
- **Sources:** https://developers.google.com/machine-learning/crash-course/logistic-regression/loss-regularization, https://cs231n.github.io/linear-classify/

### 08 softmax (new) More than two answers
- **Goal:** Turn scores for many classes into probabilities and a loss.
- **Needs:** logistic-regression.
- **Teach:** One weight vector per class gives one score each. Softmax: `p_i = e^z_i / sum(e^z)`; all positive, sum 1. Adding a constant to all scores changes nothing, so subtract the maximum before exp. Loss: minus log of the true class's probability (cross-entropy). Gradient on score i is `p_i - y_i`, y one-hot. Two classes reduce to sigmoid of the score difference. Temperature divides scores: low sharpens, high flattens. Multi-label (several can be true) needs a separate sigmoid per label, not softmax.
- **Why it's like this:** e to a power makes everything positive and turns score differences into ratios.
- **Walk through:** Scores 2, 1, 0 give 0.665, 0.245, 0.090; loss 0.41, 1.41 or 2.41 by which is true.
- **People get wrong:** Treating outputs as independent. Softmax for tags. Believing it can say 'none of these'.
- **Practise:** @sim sampling (temperature); @predict shift all scores; @code stable softmax with scores of 1000; @code cross-entropy and its gradient; @quiz multi-label or multi-class; @code three-class ticket router from two features.
- **Sources:** https://cs231n.github.io/linear-classify/

### 09 splits (new) Testing honestly
- **Goal:** Split data so the score predicts real performance, and find leaks.
- **Needs:** first-model.
- **Teach:** Train fits parameters; validation chooses between models and settings (hyperparameters); test is used once at the end. Every look at a score you act on uses it up. Small data: k-fold cross-validation, average and report spread. Split before any fitting of scalers, fills, vocabularies or feature selection. Split by group (same patient, same customer) when rows are related, by time when predicting the future, stratify rare classes. Remove duplicates across splits. Leakage: information at training that won't exist at prediction time, such as a column filled after the outcome. Suspiciously great scores are a symptom.
- **Why it's like this:** A model can memorise; only unseen data measures what was learned. A review found leakage errors in 329 papers across 17 fields.
- **Walk through:** A hospital readmission model using 'discharge follow-up code'; selecting 25 columns on all data scores 0.76 on random labels, 0.5 done right (scikit-learn's example).
- **People get wrong:** Tuning on test. Random split of time series. Scaling before splitting.
- **Practise:** @sort columns into usable or leak; @predict scaled-before-split; @code split by group; @code k-fold indices; @spot the leaking line; @code checkpoint: repair a pipeline with three leaks.
- **Sources:** https://scikit-learn.org/stable/common_pitfalls.html, https://arxiv.org/abs/2207.07048, https://cs231n.github.io/classification/

### 10 metrics (new) Which mistakes, how many
- **Goal:** Compute and read confusion-matrix metrics, ROC and precision-recall curves.
- **Needs:** splits, logistic-regression.
- **Teach:** Confusion matrix: TP, FP, FN, TN. Accuracy (TP+TN)/all. Precision TP/(TP+FP): of those flagged, how many were right. Recall TP/(TP+FN): of the real ones, how many found. False positive rate FP/(FP+TN). F1: `2PR/(P+R)`, low if either is low. Zero denominators need a stated convention. Lowering the threshold never lowers recall; precision usually falls. ROC: recall against FPR at every threshold; AUC is the chance a random positive scores above a random negative; 0.5 is guessing. With rare positives, read precision-recall instead; its baseline is the positive share. Multi-class: per-class, then macro or weighted average. Regression: MAE, RMSE, against baseline.
- **Why it's like this:** One number hides which way a model is wrong, and the two ways rarely cost the same.
- **Walk through:** 1,000 cases, 20 positive, TP 15, FN 5, FP 30: accuracy 96.5%, precision 33%, recall 75%, F1 0.46. 'Always no' scores 98%.
- **People get wrong:** Accuracy on rare classes. Swapping precision and recall. Thinking AUC picks a threshold.
- **Practise:** @sim threshold (new sim: two score piles, matrix, ROC); @predict the four counts; @code precision and recall; @code ROC points; @code AUC by pairs, ties count half; @quiz which curve for fraud.
- **Sources:** https://developers.google.com/machine-learning/crash-course/classification/roc-and-auc, https://scikit-learn.org/stable/modules/model_evaluation.html

### 11 decisions (new) Thresholds, costs and calibration
- **Goal:** Choose a metric and threshold for a real decision, and check the probabilities.
- **Needs:** metrics.
- **Teach:** Start from the action and cost of each mistake. Expected cost = FP*cost_fp + FN*cost_fn; pick the threshold on validation that minimises it. If probabilities are honest, act when `p > cost_fp/(cost_fp+cost_fn)`. Capacity limits (20 calls a day) mean rank and take the top k: precision at k. Calibrated: of cases given 0.7, about 70% happen. Check with a reliability diagram (bin, compare mean p with share true) and Brier score, mean (p-y)^2. Fix on held-out data: Platt (fit a sigmoid, fine for small sets) or isotonic (needs roughly 1,000 or more). Sigmoid scaling keeps the ranking. Report uncertainty: metric on few positives is noisy.
- **Why it's like this:** Ranking well and stating probabilities well are different skills; modern networks tend to be poorly calibrated, and one temperature number often repairs much of it.
- **Walk through:** Missed fault 500, false visit 5: act above about 0.01.
- **People get wrong:** Keeping 0.5. Calibrating on training data. Choosing the metric after seeing results.
- **Practise:** @predict expected cost; @code best threshold; @code reliability bins; @sim calibration (new sim); @quiz pick a metric for four jobs; @open checkpoint: a triage model, choose metric, threshold and what to report.
- **Sources:** https://scikit-learn.org/stable/modules/calibration.html, https://arxiv.org/abs/1706.04599, https://scikit-learn.org/stable/modules/model_evaluation.html

### 12 overfitting (new) Memorising and missing the point
- **Goal:** Diagnose underfitting and overfitting from curves and act on it.
- **Needs:** splits, linear-regression.
- **Teach:** Underfit: train and validation both poor. Overfit: train good, validation much worse. Capacity: how many shapes a model can take (polynomial degree, tree depth). Learning curves: against training size and against training time. Bias: error because the family can't express the pattern. Variance: how much the fit changes with a different sample. For squared error, expected error = bias^2 + variance + noise; show by fitting many samples. Fixes for variance: more data, simpler model, regularise, average models, stop early. For bias: richer features or model. Say honestly that very large networks can show double descent: test error worsens then improves again, so the U curve isn't a law.
- **Why it's like this:** The training score rewards memorising; the gap to validation is the price paid.
- **Walk through:** Degrees 1, 3, 9 on ten noisy points.
- **People get wrong:** Calling any gap overfitting. More data for an underfit model. Believing bigger always overfits.
- **Practise:** @sim overfit (new sim: degree slider, both errors); @sort symptoms; @code fit k-nearest curves and record both errors; @predict which has higher variance; @code bias and variance by resampling; @open read a learning curve.
- **Sources:** https://arxiv.org/abs/1912.02292, https://developers.google.com/machine-learning/crash-course

### 13 regularisation (new) Keeping weights small
- **Goal:** Add L2 and L1 penalties and choose their strength.
- **Needs:** overfitting, gradient-descent.
- **Teach:** Minimise `loss + lambda * penalty`. L2 (ridge): sum of squared weights; gradient adds `2*lambda*w`, shrinking all toward 0. L1 (lasso): sum of absolute values; a constant pull that can set weights exactly to 0 (explain with soft-thresholding: shrink by a fixed amount, stop at zero). Don't penalise the bias. Scale features first or the penalty is unfair. lambda 0 is no penalty; huge lambda gives the mean. Choose lambda by validation or cross-validation over powers of ten. Other forms: early stopping, more data or augmentation, dropout (later).
- **Why it's like this:** Large weights let small input changes swing the output; the penalty makes the model pay for that.
- **Walk through:** Weights 3 and 0.1 with lr 0.1, lambda 0.5: one L2 pull gives 2.7 and 0.09; L1 gives 2.95 and 0.05.
- **People get wrong:** Picking lambda on test. Penalising unscaled columns. Thinking L2 removes features.
- **Practise:** @predict what huge lambda does; @code ridge step; @code soft-threshold; @code sweep lambdas on validation; @quiz L1 or L2; @code early stopping with patience. NumPy: not needed.
- **Sources:** https://developers.google.com/machine-learning/crash-course/logistic-regression/loss-regularization, https://cs231n.github.io/neural-networks-2/

### 14 simple-classifiers (new) Neighbours and naive Bayes
- **Goal:** Build two classifiers that need no gradient descent, and know when they fail.
- **Needs:** features, splits.
- **Teach:** kNN: keep the data; find the k closest (Euclidean or Manhattan) and vote. No training, slow prediction. Small k follows noise, large k blurs; choose by validation, odd k helps two classes. Scale first. In many dimensions distances become alike (curse of dimensionality). Naive Bayes: `P(class|words)` is proportional to `P(class) * product of P(word|class)`, assuming words independent given the class. Counts give the probabilities; add-one smoothing stops one unseen word zeroing everything; add logs to avoid underflow. Its ranking is often useful while its probabilities are poor. Teach Bayes' rule from counts.
- **Why it's like this:** The independence assumption is false, and makes counting enough to estimate.
- **Walk through:** 4 spam and 6 normal mails; 'free' in 3 and 1; smoothed 0.67 and 0.25; posterior spam 0.64.
- **People get wrong:** Forgetting to scale for kNN. Unsmoothed zeros. Trusting naive Bayes' 0.999.
- **Practise:** @sim knn (new sim); @sim bayes; @predict the vote at k 1 and 5; @code knn; @code naive Bayes with logs; @open which for 50 examples against 5 million.
- **Sources:** https://scikit-learn.org/stable/modules/neighbors.html, https://scikit-learn.org/stable/modules/naive_bayes.html, https://cs231n.github.io/classification/

### 15 trees (new) Asking questions of the data
- **Goal:** Grow a decision tree by choosing the best split.
- **Needs:** metrics, overfitting.
- **Teach:** A node asks `feature <= t`; leaves answer with the majority class or mean. Gini impurity `1 - sum(p^2)`; entropy `-sum(p*log2 p)`; both 0 for a pure node. Score a split by the size-weighted impurity of children; take the lowest. Greedy: never revisits, so not guaranteed best overall. Recurse until pure, too small or too deep. Regression splits minimise squared error. Unlimited depth memorises; use max depth, min samples per leaf, pruning. No scaling needed. Small data changes can reshape the tree; regression output is steps and can't extrapolate.
- **Why it's like this:** Finding the smallest best tree is too expensive, so one question at a time is chosen.
- **Walk through:** 10 rows, 5 and 5 (Gini 0.5); split into 4:1 and 1:4 gives 0.32; split into 5:2 and 0:3 gives 0.29, so it wins.
- **People get wrong:** Thinking the first split is the most 'important' cause. No depth limit. Scaling features for trees.
- **Practise:** @predict Gini; @code gini and best split; @sim tree (new sim); @code grow recursively; @quiz why predictions stop rising; @code limit depth using validation.
- **Sources:** https://scikit-learn.org/stable/modules/tree.html

### 16 ensembles (new) Forests and boosting
- **Goal:** Combine trees two ways and compare models fairly.
- **Needs:** trees, overfitting.
- **Teach:** Random forest: each tree gets a bootstrap sample (draw n with repeats) and each split sees a random subset of features; average. Cuts variance because trees err differently. Rows left out of a tree's sample give an out-of-bag score. Gradient boosting: start with a constant; each shallow tree fits the negative gradient of the loss (the residual for squared error), add it times a learning rate. Cuts bias; too many rounds overfit, so stop early. More forest trees don't overfit more, they stop helping. Impurity importance comes from training data and favours many-valued columns; use permutation importance on held-out data. XGBoost is an engineered boosting system; on tables, try boosted trees before networks.
- **Why it's like this:** Averaging only helps if members differ, hence two sources of randomness.
- **Walk through:** Residual boosting on four points, two rounds, rate 0.5.
- **People get wrong:** Mixing up parallel and sequential. Trusting default importances. Comparing models on one lucky split.
- **Practise:** @quiz bagging or boosting; @code bootstrap and vote; @code boosting with stumps; @code permutation importance; @open checkpoint: compare baseline, logistic, forest, boosting with cross-validation and defend a choice.
- **Sources:** https://scikit-learn.org/stable/modules/ensemble.html, https://arxiv.org/abs/1603.02754

### 17 clustering (new) Finding groups
- **Goal:** Run k-means and judge whether its groups mean anything.
- **Needs:** features.
- **Teach:** k-means: pick k centres; assign each point to the nearest; move each centre to its group's mean; repeat until assignments stop changing. Inertia: sum of squared distances to own centre; it falls as k grows, so it can't pick k alone (look for a bend; silhouette compares own-group with nearest-group distance). Result depends on the start: k-means++ spreads starts, run several. Assumes round, similar groups; fails on rings or long shapes; scale first. Handle an empty cluster. Name hierarchical and density clustering as alternatives. Clusters are proposals: inspect members before naming them.
- **Why it's like this:** Each of the two steps can only lower inertia, so it settles, though maybe not at the best answer.
- **Walk through:** Points 1, 2, 9, 10 starting at 1 and 2: centres end at 1.5 and 9.5.
- **People get wrong:** Expecting true categories. Choosing k by lowest inertia. Skipping scaling.
- **Practise:** @sim kmeans (new sim); @predict one round; @code assign and update; @code full loop with restarts; @quiz shapes it fails on; @open name three customer groups without overclaiming.
- **Sources:** https://scikit-learn.org/stable/modules/clustering.html

### 18 pca (new) Fewer columns, most of the spread
- **Goal:** Project data onto its main directions and say what is lost.
- **Needs:** linear-regression (dot), clustering.
- **Teach:** Centre each column (and usually scale when units differ; PCA itself only centres). A direction is a length-1 vector; projecting is a dot product. The first component is the direction with the largest variance of projections; the next is the largest at right angles. Explained variance ratio says how much each keeps. Find the first with power iteration on the covariance matrix (define it: average products of centred columns). Fit on training data only. Components are mixtures, hard to name; signs are arbitrary; large variance need not be what predicts the label; straight lines only.
- **Why it's like this:** Correlated columns repeat information, so a few directions can carry most of it, for plots, speed and noise removal.
- **Walk through:** Points (-2,-1), (0,0), (2,1): direction (0.89, 0.45), keeps 100%.
- **People get wrong:** Not centring. Treating it as feature selection. Reading distances in a 2D plot as exact.
- **Practise:** @sim projection (new sim: rotate an axis); @predict a projection; @code centre and variance along a direction; @code power iteration; @quiz when PCA hurts; @code compress and rebuild, measure error. NumPy: gains.
- **Sources:** https://scikit-learn.org/stable/modules/decomposition.html

### 19 reinforcement (new) Learning from rewards
- **Goal:** Explain the reinforcement loop and train a tiny agent with a table.
- **Needs:** gradient-descent.
- **Teach:** Agent sees a state, takes an action, gets a reward and a new state. Policy: state to action. Return: sum of rewards, later ones discounted by gamma between 0 and 1. Value V(s), Q(s,a): expected return. Bellman: value = reward + gamma * next value. Q-learning: `Q += a * (r + gamma*max Q(next) - Q)`. Explore with probability epsilon, else take the best. Terminal states have no future. Rewards are what you measure, not what you meant, so agents exploit gaps. Link: language models are first trained on text, then shaped with demonstrations and human preferences (InstructGPT).
- **Why it's like this:** No one labels the right move; only outcomes arrive, often late, so credit must be passed back.
- **Walk through:** Corridor A, B, goal with reward 10, gamma 0.9: V(B)=10, V(A)=9.
- **People get wrong:** Thinking it is supervised learning with rewards as labels. No exploration. Proxy rewards.
- **Practise:** @sim gridworld (new sim); @predict returns; @code bandit with epsilon-greedy and a seeded rng; @code Q-learning on a corridor; @open a support bot rewarded for short chats.
- **Sources:** https://spinningup.openai.com/en/latest/spinningup/rl_intro.html, https://arxiv.org/abs/2203.02155

### 20 recommenders (new) Predicting what someone likes
- **Goal:** Build and judge a small recommender.
- **Needs:** gradient-descent, regularisation, metrics.
- **Teach:** Baselines first: most popular, then item mean plus user bias. Content-based: similar item features. Collaborative: people with similar histories. Matrix factorisation: a short vector per user and item; rating = dot; train by gradient descent on observed cells only, with L2. Clicks and plays are implicit: a blank isn't a dislike, so sample negatives. Cold start: new users and items have no history, fall back to content or popularity. Real systems retrieve candidates, then rank. Judge with precision or recall at k, split by time. Feedback loop: you only learn about what you showed.
- **Why it's like this:** A full user-by-item table is nearly empty; small vectors force it to generalise.
- **Walk through:** User (1,2), film (3,1): predicts 5; truth 3, one update of both vectors.
- **People get wrong:** Filling blanks with 0. Random split over time. Optimising clicks and calling it satisfaction.
- **Practise:** @predict a dot; @code popularity baseline; @code one SGD step; @code train factorisation; @code top-k excluding seen; @open checkpoint: cold start for a new shop. NumPy: gains.
- **Sources:** https://developers.google.com/machine-learning/recommendation/collaborative/matrix

### 21 neural-networks (new) Neurons and layers
- **Goal:** Build a network's forward pass and solve XOR.
- **Needs:** logistic-regression.
- **Teach:** Neuron: weighted sum plus bias, then an activation. Layer: many neurons on the same input, so a weight matrix (outputs by inputs) and a bias vector. Stack layers: hidden features. Without a nonlinearity, stacked layers collapse into one line. ReLU max(0,z), tanh, sigmoid; output layer by task: none, sigmoid, softmax. Count parameters: inputs*outputs + outputs. Shapes must chain. Zero initial weights keep neurons identical; use small random values scaled by fan-in (He for ReLU). More layers build features out of features; wide enough one hidden layer can approximate much, without promising it can be learned.
- **Why it's like this:** Instead of hand-made columns such as x*y, the hidden layer learns its own.
- **Walk through:** XOR with two ReLU units: `relu(a+b) - 2*relu(a+b-1)`, checked on all four inputs.
- **People get wrong:** Thinking neurons work like brain cells. Forgetting activation. Initialising to zero.
- **Practise:** @predict XOR outputs; @code one layer; @code forward through a list of layers; @quiz count parameters; @sim boundary (hidden units); @code set weights by hand to carve a box. NumPy: gains.
- **Sources:** https://cs231n.github.io/neural-networks-2/, https://developers.google.com/machine-learning/crash-course

### 22 gradients (rewrite, moved from ai/gradients) Backpropagation
- **Goal:** Apply the chain rule backwards and build a tiny autograd.
- **Needs:** gradient-descent, neural-networks.
- **Teach:** Draw the calculation as a graph. Chain rule: if y depends on u and u on x, multiply the two slopes. Forward: compute and remember values. Backward: start with output gradient 1; each node passes `incoming * local slope` to its inputs. Add: passes unchanged. Multiply: each gets incoming times the other's value. tanh: times 1 - t^2. ReLU: passes if input > 0. Gradients from several paths add (`+=`), so zero them before each step. Visit nodes in reverse topological order. Check with central differences. Chains of small local slopes shrink gradients (vanishing); large ones explode.
- **Why it's like this:** One backward pass gives every parameter's slope for about the cost of a forward pass; nudging each one would cost a pass per parameter.
- **Walk through:** w 0.5, x 2, b -0.5, target 1: out tanh(0.5)=0.462, loss 0.289; gradients back: -1.076, -0.846, w gets -1.692, b -0.846.
- **People get wrong:** `=` for `+=`. Forgetting to zero. Thinking backprop is the update.
- **Practise:** @sim backprop (new sim: step a graph); @predict local gradients; @code add, mul, tanh (keep the current Value exercise, after these); @spot the zeroing bug; @code gradient check; @code train a neuron with it.
- **Sources:** https://cs231n.github.io/optimization-2/, https://docs.pytorch.org/tutorials/beginner/blitz/autograd_tutorial.html, https://cs231n.github.io/neural-networks-3/

### 23 convolution (new) Seeing with shared weights
- **Goal:** Compute a convolution and explain why images use it.
- **Needs:** neural-networks, gradients.
- **Teach:** Image: grid of numbers, colour adds channels. Slide a small filter; at each position multiply and add, giving a feature map (networks don't flip the filter). Output width `(W - F + 2P)/S + 1`. K filters give K channels; each filter spans all input channels. Parameters `(F*F*C + 1)*K`, independent of image size. Pooling takes max or mean over windows, no weights. Stacking widens the receptive field: edges, then parts. Training learns filters. Augmentation and reusing a pretrained network are the practical route with little data. Shortcut (residual) connections let deep nets train; name them.
- **Why it's like this:** A full layer on an image has too many weights and relearns each pattern at each place.
- **Walk through:** Row [0,0,9,9] with filter [-1,1] gives [0,9,0]: an edge found.
- **People get wrong:** Thinking filters are hand-designed. Wrong output sizes. Believing it handles rotation by itself.
- **Practise:** @sim convolve (new sim); @predict a map; @code conv2d; @predict sizes; @code max pool; @quiz parameter count; @code detect vertical against horizontal bars. NumPy: gains.
- **Sources:** https://cs231n.github.io/convolutional-networks/

### 24 optimisers (new) Making training work
- **Goal:** Train a network with a sound recipe and debug it.
- **Needs:** gradients, overfitting.
- **Teach:** Momentum: `v = 0.9*v - lr*g; w += v`. Adam: running means of g (m) and g^2 (s), divided by (1-beta^t) to fix the start, step `lr*m/(sqrt(s)+eps)`; defaults 0.9, 0.999, 1e-8. AdamW applies weight decay separately, which differs from L2 inside Adam. Schedules: warm up, then decay. Batch size trades noise against speed. Dropout: zero units at random in training, scale by 1/keep, off at test. Batch and layer normalisation keep values in range. Sanity checks: initial loss near ln(classes), overfit 20 examples to zero, gradient check, then full training. Clip exploding gradients.
- **Why it's like this:** Plain descent zigzags in narrow valleys; momentum averages out the zigzag, Adam adapts step size per parameter.
- **Walk through:** Two Adam steps with g = 4 then 2: the first step is about lr.
- **People get wrong:** Dropout on at test. Tuning everything at once. Blaming the model before the data.
- **Practise:** @sim optimisers (new sim, two-parameter valley); @predict a momentum step; @code Adam; @code dropout; @spot test-time dropout; @code checkpoint: fix a broken training script on spiral data. NumPy: gains.
- **Sources:** https://arxiv.org/abs/1412.6980, https://arxiv.org/abs/1711.05101, https://cs231n.github.io/neural-networks-3/, https://cs231n.github.io/neural-networks-2/

### 25 sequences (new) Order matters
- **Goal:** Model a sequence with counts and a recurrent state, and say where both fail.
- **Needs:** softmax, gradients.
- **Teach:** Sequences vary in length and order carries meaning. Text becomes tokens (BPE: keep merging the most frequent pair), then ids. A language model gives P(next | previous). Bigram: count pairs, normalise, smooth; longer n-grams run out of data. Generate by sampling and appending. Loss is cross-entropy; perplexity is e^loss. Targets are the input shifted by one. Recurrent network: `h = tanh(W x + U h + b)`, same weights each step. Backprop through time multiplies many factors, so gradients vanish or explode; gates (LSTM, GRU) help. Recurrence can't run all positions at once.
- **Why it's like this:** A fixed window forgets; a carried state can in principle remember any length.
- **Walk through:** Bigram table from 'a b a b c' and the probability of 'a b c'.
- **People get wrong:** Thinking the model reads words. Confusing loss with accuracy. Assuming the state remembers everything.
- **Practise:** @sim bpe; @predict bigram probability; @code bigram model with smoothing; @code perplexity; @code one recurrent step; @quiz why long sentences hurt; @code generate with a seeded rng.
- **Sources:** https://d2l.ai/chapter_recurrent-neural-networks/index.html, https://arxiv.org/abs/1508.07909

### 26 embeddings (new) Vectors that carry meaning
- **Goal:** Learn word vectors from context and compare them.
- **Needs:** sequences, neural-networks, pca.
- **Teach:** One-hot ids say nothing about likeness. An embedding table holds a learned row per token; looking up a row is multiplying by a one-hot. Words used in similar contexts get similar vectors. Skip-gram with negative sampling: push a word and a real neighbour together (sigmoid of dot near 1), push random words apart. Cosine: dot over both lengths. Static vectors give one vector per word, so 'bank' is one point; transformers make vectors that depend on the sentence. Vectors absorb biases of the text. Spaces from different models aren't comparable.
- **Why it's like this:** word2vec showed that a very cheap prediction task on lots of text yields useful vectors.
- **Walk through:** Co-occurrence counts for tea, coffee, car and their cosines; then one negative-sampling update.
- **People get wrong:** Reading single dimensions as meanings. Treating similarity as truth. Confusing opposite with unrelated.
- **Practise:** @sim embed; @predict cosine; @code co-occurrence vectors; @code nearest; @code one training step; @open a biased neighbour list and what to do.
- **Sources:** https://arxiv.org/abs/1301.3781

### 27 attention (rewrite, moved from ai/attention) Attention
- **Goal:** Compute masked self-attention with real numbers and code it.
- **Needs:** softmax, embeddings.
- **Teach:** Start from 'mix earlier vectors with weights', uniform first, then weights from dot products. Then queries, keys, values: each the token vector times a learned matrix. Score q_i with k_j, divide by sqrt(d_k), mask j > i by setting scores to the lowest value before softmax, mix values. Matrix form `softmax(QK^T / sqrt(d_k)) V`; teach matrix product as many dots. Multi-head: several smaller attentions, concatenated, projected. Self against cross attention. Cost grows with length squared. Attention ignores order, so position is added or rotated in. KV cache keeps past keys and values when generating. Weights aren't a reliable explanation.
- **Why it's like this:** Recurrence squeezes the past into one state and runs step by step; attention lets each position reach any other, in parallel. Unscaled dots grow with d and saturate softmax.
- **Walk through:** q (1,0), keys (1,0), (0,1), values (10,0), (0,10), d 2: weights 0.67, 0.33; output (6.7, 3.3).
- **People get wrong:** Softmax before masking. Thinking later tokens are visible. Treating heat maps as reasons.
- **Practise:** @sim attention (change to computed weights); @predict masked weights; @code one query; @code masked attention (keep current exercise); @spot mask after softmax; @code two heads; @quiz cost at 10 times length. NumPy: gains.
- **Sources:** https://arxiv.org/abs/1706.03762, https://d2l.ai/chapter_attention-mechanisms-and-transformers/attention-scoring-functions.html

### 28 transformers (new) The transformer and the language model
- **Goal:** Assemble a transformer block and describe how a chat model is made.
- **Needs:** attention, optimisers, sequences.
- **Teach:** Block: layer norm, attention, add to input; layer norm, two-layer network per position, add. Token embeddings plus position in; many blocks; final projection to one score per vocabulary token; softmax; sample. Train by predicting the next token at every position. Encoder, decoder and encoder-decoder uses. Pretraining gives a text continuer; post-training on demonstrations and preferences makes an assistant; LoRA adds small low-rank matrices to adapt cheaply. Parameters aren't a database: fluent and false is possible. Context window, training cutoff. Mention mixture of experts and vision patches. Don't state sizes of closed models.
- **Why it's like this:** Shortcuts and normalisation let many layers train; dropping recurrence made training parallel.
- **Walk through:** Shapes through one block for 4 tokens of width 8, and parameter count.
- **People get wrong:** Thinking it looks up answers. Thinking it learns from your chat. Confusing pretraining with fine-tuning.
- **Practise:** @order the forward pass; @code layer norm; @code block with given weights; @predict parameter count; @code generation loop with a tiny fixed model; @open checkpoint: explain to an interviewer why it can hallucinate. NumPy: gains.
- **Sources:** https://arxiv.org/abs/1706.03762, https://arxiv.org/abs/2203.02155

### 29 fairness (new) Data that lies and models that harm
- **Goal:** Audit a model by group and state the trade-off you choose.
- **Needs:** metrics, decisions.
- **Teach:** Sources of harm: who is missing from the data, labels that record past decisions, proxies (postcode), measurement that differs by group, feedback loops. Dropping the sensitive column doesn't remove proxies. Compare per group: selection rate, recall, false positive rate, calibration. When base rates differ, calibration and equal error rates across groups can't all hold, apart from special cases. So people must choose and record why. Remedies: better data, loss penalties, thresholds (check law), not building it. Document with a datasheet (data) and model card (intended use, results by group, limits). Privacy: collect less. EU AI Act high-risk duties for hiring and credit apply from 2 December 2027 (check at writing time).
- **Why it's like this:** A model repeats the pattern it is given, including unfair ones.
- **Walk through:** Two groups with the same accuracy and very different false positive rates.
- **People get wrong:** 'The model only sees numbers so it's neutral.' Overall score as proof. One fairness measure for every case.
- **Practise:** @code per-group rates; @code find a proxy by predicting group from columns; @quiz why dropping the column fails; @sort remedies; @open write a model card for a loan screener.
- **Sources:** https://developers.google.com/machine-learning/crash-course/fairness/mitigating-bias, https://arxiv.org/abs/1609.05807, https://arxiv.org/abs/1803.09010, https://arxiv.org/abs/1810.03993, https://fontvera.eu/intelligence/ai-act-omnibus-delay-failed

### 30 shipping (new) Shipping and watching a model
- **Goal:** Release a model with checks that notice when it goes wrong.
- **Needs:** splits, decisions.
- **Teach:** Package model, preprocessing and versions together. Batch against online serving. Training-serving skew: features computed differently; share one function and log served features. Release in shadow, then a small share, with rollback. Monitor inputs against a schema and training distribution, prediction rates, latency, slices, and truth when it arrives (often late). Data drift: inputs change. Concept drift: the input-to-answer relation changes. A simple drift score: compare binned shares. Retraining needs a gate: beat the current model on fixed data. Silent failures, such as a stale table, don't raise errors. Keep the previous model and a non-ML fallback.
- **Why it's like this:** The world moves and the model doesn't.
- **Walk through:** Training in kilometres, serving in miles: no crash, wrong prices.
- **People get wrong:** Watching only server errors. Retraining automatically without a gate. Feedback from the model's own choices treated as truth.
- **Practise:** @spot the skew; @code schema check; @code binned drift score; @code promotion gate with slices; @chat an alert at 2 am; @open a rollout plan.
- **Sources:** https://developers.google.com/machine-learning/crash-course/production-ml-systems/monitoring, https://developers.google.com/machine-learning/guides/rules-of-ml

### 31 papers (new) Reading a paper
- **Goal:** Get the claim, evidence and weak points out of an ML paper.
- **Needs:** splits, metrics, transformers.
- **Teach:** Three passes: skim title, abstract, introduction, headings, conclusion, references (5 to 10 minutes); read figures, tables and method, skipping proofs (up to an hour); rebuild it in your head, challenging assumptions (hours). After the first, answer category, context, correctness, contributions, clarity. In results check: baselines tuned fairly, data splits and leakage, several seeds and spread, ablations (remove one part), what metric, compute cost, limits section. A preprint isn't peer reviewed. Numbers from another paper may use another setup. Practise on an invented one-page paper, then point to the transformer and Adam abstracts.
- **Why it's like this:** Most papers don't deserve a full read; passes spend time where it pays.
- **Walk through:** A made-up table where a 0.3 point gain is smaller than seed spread.
- **People get wrong:** Reading start to end. Trusting bold numbers. Missing that the test set tuned the method.
- **Practise:** @order the passes; @inspect a results table with three flaws; @code mean and spread over seeds; @quiz what an ablation shows; @open five Cs for a given abstract.
- **Sources:** http://web.stanford.edu/class/ee384m/Handouts/HowtoReadPaper.pdf, https://arxiv.org/abs/2207.07048, https://arxiv.org/abs/1706.03762, https://arxiv.org/abs/1412.6980

### 32 churn-model (new, capstone: yes) Terminus: a model you can defend
- **Goal:** Take a messy table to a decision, with evidence.
- **Needs:** all earlier units.
- **Teach:** A gym wants to call members likely to leave; 30 calls a week. Steps: frame the label and the prediction time; remove leak columns; split by time; baseline; features fitted on training only; logistic regression from scratch; compare boosted stumps; choose by precision at 30 on validation; calibration and group check; one test run; model card and monitoring plan. Data is generated with a fixed seed so results repeat.
- **Why it's like this:** Interviews and jobs test the order of decisions more than any one algorithm.
- **Walk through:** The leak column 'exit survey sent' giving near-perfect scores.
- **People get wrong:** Starting with the model. Touching test twice. Reporting accuracy.
- **Practise:** @code clean and split; @code baseline and features; @code train and compare; @code top-30 and report by group; @open the note to the gym owner, with what the model can't do.
- **Sources:** https://scikit-learn.org/stable/common_pitfalls.html, https://developers.google.com/machine-learning/guides/rules-of-ml, https://arxiv.org/abs/1810.03993

## Pictures and engine needs
- Existing and reusable: `descent` (one dimension only), `bpe`, `sampling` (temperature), `embed`, `bayes`, `attention` (weights are hand made; compute them from vectors).
- New sims: `fitline` (also threshold mode), `boundary` (linear and hidden units), `threshold` (score piles, matrix, ROC and PR), `calibration`, `overfit`, `knn`, `tree`, `kmeans`, `projection`, `gridworld`, `backprop`, `convolve`, `optimisers` (2D contour). Each needs adding to `src/sims/names.ts` too.
- Engine: learners' code can't draw. A way to plot returned points (line, scatter, grid) would let them see their own loss curve and boundary.
- NumPy 2.4.6 is in the installed Pyodide 314.0.8 lock file; it needs the wheel copied by `scripts/toolchains.ts`, `loadPackage` in the worker and in the node checker. Without it, keep data tiny.
