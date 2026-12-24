# Evaluation guide

[Repository](README.md) · [Interactive demonstration](https://scenegraph-wms.github.io/fact-edits/#experiment) · [Machine-readable results](docs/results.json)

## Study design

A scene graph connects each object to a material. A material may specify a mass class directly or inherit a category default. A direct assertion wins if the two disagree. An omitted record can leave the material name visible. In the tabletop simulator the two mass settings are 0.3 kg and 6 kg. They are experimental assignments rather than estimates of real material densities.

The first eight frames of each four-second trajectory are observed at 16 fps. Both branches use the same context and action. A frozen V-JEPA 2 encoder processes independent four-frame groups. Spatial pooling yields 64 tokens per step. The model predicts the next 14 steps (896 feature vectors of width 1,024). The graph model passes messages for three rounds and uses observed boxes to assign object vectors to context tokens. A six-layer transformer predicts all future tokens.

| Comparison | What changes | Evaluation set |
|---|---|---|
| Substitution | Material identity and implied mass | 200 pairs each for direct, inherited, exception and missing records |
| Direct intervention | A familiar material's mass assertion | 153 scenes |
| Inherited intervention | The category default | 147 scenes |
| Negative control | An absent material's assertion | 300 scenes |
| Attribute assignment | Location receiving each object vector | 332 pairs with mass or attachment changes |

Substitutions require a maximum final planar separation of at least 3 cm. Fixed-name edits are unfiltered. The explicit-attribute analysis excludes 67 friction changes because the contact model attenuated the intended contrast. Each push training condition uses 6,000 clips, 500 validation clips, 30 epochs and three seeds.

## Input format

Pass a JSON array of objects to `node evaluate.mjs path/to/pairs.json`. Each object must supply four arrays of equal shape, indexed as **token × channel**. See [the synthetic example](examples/pairs.json).

| Key | Contents |
|---|---|
| y0 | Original future, normalized per target token |
| y1 | Edited future, normalized per target token |
| p0 | Model prediction for the original input |
| p1 | Model prediction for the edited input |

The CLI expects features already in the comparison space. Preserve corresponding token order across branches. Small arrays are supported for testing. The example uses hand-specified numbers with no video content.

## Scores

- **error** is the mean absolute forecast error over both branches on the most divergent target tokens. Compute target mean absolute difference per token, take the linearly interpolated 90th percentile, and keep all tokens at or above that value. **selected** counts the retained tokens.
- **cosine** compares the flattened predicted change p1 − p0 with the true change y1 − y0 over every token. **magnitude** divides their respective Euclidean norms. If only the prediction is invariant, alignment is zero. A zero true change makes both directional and relative comparisons undefined, represented by JSON null.
- **response** is the mean absolute predicted change over all entries. For **selectivity**, divide the mean response across absent-material edits by the mean across direct edits. A zero denominator yields null. A ratio near zero is informative only alongside a substantial relevant response.
- **inferMass** accepts an array of pushes with fields observed, heavy and light (feature arrays), and optional overlap (one number per token). It minimizes cumulative candidate error over tokens with positive target overlap. If the target is invisible, use all tokens. An exact tie selects heavy. The reference function returns the uncalibrated difference in errors.
- **mixture** reweights the missing group to a specified probability and divides the remaining weight equally among the other three groups. This sensitivity calculation assumes fixed within-group composition.

## Data dictionary

All numerical fields in [results.json](docs/results.json) come from the manuscript's rounded tables or figures. Run `node evaluate.mjs` for derived comparisons.

| Object | Manuscript source | Unit |
|---|---|---|
| training | Table 2 | Mean absolute feature error, cosine, or ratio. hide is a percentage. |
| baselines | Table 1 | Same units as training. Null denotes an unreported cell. |
| assignment | Figure 3 | Error on divergent tokens |
| inverse | Table 3 | Percent correct at 1, 2, 4 and 8 observed pushes |
| actionGenome | Appendix G | Fractional error reduction at step eight and Recall@5 |
| physics101 | Table 4 | Percent correct within regular and exception groups |

Action Genome forecasting uses one seed. Physics 101 reports a classifier's accuracy on predicted features across three held-out folds. Its exception groups were selected from observed outcomes. Neither dataset provides paired ground truth for the knowledge interventions used in simulation.

## Illustration and limitations

The website draws an idealized impulse followed by constant deceleration. Motion is expressed in drawing units. The diagram uses the same rule precedence as the reference code. It is independent of the video model, uses illustrative speed settings, and cannot be used to estimate a physical displacement or a model score. Only the plots below the demonstration show measured results.

Reported measurements are conditional on the vocabulary, training distribution and simulator. A graph with correct correspondence receives more structure than paragraph conditioning. A positive edit cosine does not establish a particular internal reasoning algorithm.
