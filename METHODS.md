# Evaluation guide

[Repository](README.md) · [Interactive framework](https://scenegraph-wms.github.io/fact-edits/#framework) · [Machine-readable results](docs/results.json)

## Reading Figure 1

The study separates three operations. A model resolves a physical property from a record, assigns the resulting representation to a visible object, and predicts future features. With the predictor frozen, candidate descriptions can also be scored against a completed interaction. The two real-video studies use separate models to assess the information added by semantic relations and material descriptions.

## Simulated forecasts

A scene graph connects each object to a material. A material may specify a mass class directly or inherit a category default. A direct assertion wins if the two disagree. An omitted record can leave the material name visible. In the tabletop simulator the two mass settings are 0.3 kg and 6 kg. They are experimental assignments rather than estimates of real material densities.

The first eight frames of each four-second trajectory are observed at 16 fps. Both branches use the same context and action. A frozen V-JEPA 2 encoder processes independent four-frame groups. Spatial pooling yields 64 tokens per step. The model predicts the next 14 steps (896 feature vectors of width 1,024). The material graph passes messages for three rounds and uses observed boxes to assign object vectors to context tokens. A six-layer transformer predicts all future tokens.

| Comparison | What changes | Evaluation set |
|---|---|---|
| Substitution | Material identity and implied mass | 200 pairs each for direct, inherited, exception and missing records |
| Direct intervention | A familiar material's mass assertion | 153 scenes |
| Inherited intervention | The category default | 147 scenes |
| Negative control | An absent material's assertion | 300 scenes |
| Attribute assignment | Location receiving each object vector | 332 pairs with mass or attachment changes |

Substitution and explicit-attribute pairs require a maximum final planar separation of at least 3 cm. Fixed-name edits are unfiltered. The explicit-attribute analysis excludes 67 friction changes because the contact model attenuated the intended contrast. Each push training condition uses 6,000 clips, 500 validation clips, 30 epochs and three seeds.

## Matching a comparison to a research question

### RQ1 and RQ2 · Property records

A substitution tests generalization to a new name and its associated property. An edit tests dependence on the record while holding identity fixed. With no records withheld, direct substitution error changes from 0.254 to 0.251 as assignments vary across training scenes. Direct edit alignment changes from −0.007 to 0.475. The two scores have different scales.

In the withholding condition, 20% of eligible entities have their assertions suppressed in expectation. Their physical properties retain canonical values. For randomized training, error on missing records falls from 0.346 to 0.259 with withholding. This comparison assumes that missingness preserves the usual property.

### RQ3 · Spatial assignment

The separate explicit-attribute experiment uses an object graph with two message-passing rounds. Each pair changes one physical variable. The 332 retained pairs cover target mass (67), target attachment (67), attachment between two objects (67), blocker mass (66), and blocker attachment (65).

To test assignment, score the **same** futures first with the correct object boxes and then with a permutation that moves every object to another box. Keep the graph, model, target features, and evaluation mask fixed. The fraction of the original improvement lost is (0.350 − 0.276) / (0.361 − 0.276) ≈ 87%. This is a ratio of mean errors, not an object recognition rate.

### RQ4 · Inferring mass from observed motion

There are 12 observed pushes for each of 32 unseen materials. For each push, insert the light and heavy candidate facts separately. Both forecasts are compared with **one observed outcome**. The target box comes from the observed video. Only the evaluator can use a second simulated outcome to stratify examples by physical separation. The study samples 20 subsets at each of 1, 2, 4, and 8 observations per material. Subsets can reuse observations. The randomized graph achieves 86.4%, 94.0%, 99.0%, and 100.0% on these draws.

### RQ5 · Predictive information in real video

- **Action Genome.** On 351 held-out windows, the graph and shuffled graph yield 10.0% and 9.9% error reductions over copying at step eight. Both use relation supervision. The visual predictor alone yields 17.6%. These percentages are reductions in prediction error.
- **Physics 101.** On 240 trials in five groups selected by observed outcomes, video, video plus name, and video plus name and retrieved statements yield 27.6%, 40.6%, and 43.9% outcome accuracy. These are additional gains of 13.0 and 3.3 percentage points. The other 1,552 trials form the regular group.

Appendix I maps each comparison to its controls, sample unit, and outcome. The visual experiments use different metrics and should be interpreted separately.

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

The overview shows a schematic scene and the two uses of the predictor. In the interactive mass demonstration, an idealized impulse is followed by constant deceleration. Motion is expressed in drawing units. The diagram uses the same rule precedence as the reference code. It is independent of the video model, uses illustrative speed settings, and cannot be used to estimate a physical displacement or a model score. The numerical charts use the rounded results in the data dictionary.

Reported measurements are conditional on the vocabulary, training distribution and simulator. A graph with correct correspondence receives more structure than paragraph conditioning. A positive edit cosine does not establish a particular internal reasoning algorithm.
