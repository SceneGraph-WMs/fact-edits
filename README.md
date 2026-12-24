# Evaluating How Graph-Based Video World Models Use External Knowledge About Object Properties

**Madhur Thareja¹ · Anushka Pawar¹ · Amit Sheth¹ · Kaushik Roy²**  
¹ Indian AI Research Organisation (IAIRO), India · ² The University of Alabama, USA

[**Interactive Figure 1 ↗**](https://scenegraph-wms.github.io/fact-edits/#framework) · [Methods](METHODS.md) · [Results JSON](docs/results.json) · [Citation](CITATION.cff)

[![Scene graph and video regions feeding a world model for forward prediction and inverse inference, with separate real-video tests](docs/overview.svg)](https://scenegraph-wms.github.io/fact-edits/#framework)

A graph-based video world model can use an object's name, an explicit physical property, or both. We separate what the record tells the model from how it associates that information with a visible object. We then use predicted motion to infer an unknown property and evaluate what semantic descriptions contribute on real video.

## Explore the framework

| Study | Controlled comparison | Evidence |
|---|---|---|
| [RQ1 · Revised facts](https://scenegraph-wms.github.io/fact-edits/#experiment) | Change the stated property at fixed identity and simulate its consequences. | With no withholding, direct edit alignment rises from −0.007 to 0.475 when training assignments vary. |
| [RQ2 · Missing records](https://scenegraph-wms.github.io/fact-edits/#study) | Cross assignment variation with withholding during training. | Under randomized assignments, withholding reduces missing-record error from 0.346 to 0.259. |
| [RQ3 · Object assignment](https://scenegraph-wms.github.io/fact-edits/#objects) | Permute the boxes for the same graph and physical outcome. | Across 332 mass or attachment pairs, error rises from 0.276 to 0.350. This removes about 87% of the gain over video and action alone. |
| [RQ4 · Property inference](https://scenegraph-wms.github.io/fact-edits/#inverse) | Rank two candidate masses against the motion actually observed. | Classification accuracy on 32 unseen materials rises from 86.4% after one push to 94.0% after two. |
| [RQ5 · Real video](https://scenegraph-wms.github.io/fact-edits/#real) | Shuffle Action Genome relations or add names and descriptions on Physics 101. | Shuffling changes the reported error reduction by 0.1 percentage points. Names add 13.0 points of accuracy on atypical ramp groups and retrieved statements add 3.3 more. |

The [evaluation guide](METHODS.md) explains the sample definitions, controls, and assumptions behind these comparisons. The schematic illustrates information flow. Its bars are illustrative.

## Run the analysis

Use Node.js 20 or newer. No package installation, GPU, credentials or dataset download is required.

~~~sh
git clone https://github.com/SceneGraph-WMs/fact-edits.git
cd fact-edits
node --test tests/metrics.test.mjs
node evaluate.mjs
node evaluate.mjs examples/pairs.json
~~~

The first command after cloning and entering the repository runs the metric tests. The next recomputes headline contrasts from the published table values. The final command scores two small synthetic examples, one exact and one invariant. To score your own normalized feature pairs, follow the [input specification](METHODS.md#input-format).

## Training conditions for RQ1 and RQ2

| Training assignments | Records withheld | Direct substitution error ↓ | Direct edit cosine ↑ | Category edit cosine ↑ | Missing-record error ↓ |
|:--|--:|--:|--:|--:|--:|
| Fixed | 0% | 0.254 | −0.007 | 0.002 | 0.261 |
| Fixed | 20% | 0.255 | −0.009 | −0.001 | 0.263 |
| Randomized | 0% | 0.251 | **0.475** | 0.462 | 0.346 |
| Randomized | 20% | 0.251 | 0.472 | **0.467** | **0.259** |

The two conditions without withholding differ by only 0.003 in direct substitution error but by 0.482 in direct edit alignment. Withholding a subset of records during randomized training reduces error on missing records by 0.087. The simulator preserves canonical values for those withheld entities. The finding depends on this missingness mechanism.

## Scope and provenance

This repository is a **research companion**. It provides standalone reference metrics, tests, aggregate results and the source of the project website. The plots use the rounded values in the manuscript. The animation is an explanatory schematic. Full model training, raw trial data, checkpoints and per-seed outputs are outside this release. The scripts reproduce the reported arithmetic and illustrate evaluation on supplied features. They cannot regenerate the original runs or their confidence intervals.

To preview the site, serve the `docs/` directory over HTTP, for example with `python -m http.server 8000 --directory docs`. Open [localhost:8000](http://localhost:8000/). The site uses native browser modules and SVG with no analytics or external scripts.

For discrepancies, [open an issue](https://github.com/SceneGraph-WMs/fact-edits/issues) with the table, condition, expected value, and a minimal example. Please keep private data and credentials out of reports.

## Acknowledgements

We thank the Indian AI Research Organisation (IAIRO), India, and the MIND Lab at The University of Alabama for supporting this research. The views and opinions expressed in this paper are those of the authors and do not necessarily reflect those of the funders.
