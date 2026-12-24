# Evaluating How Graph-Based Video World Models Use External Knowledge About Object Properties

**Madhur Thareja¹ · Anushka Pawar¹ · Amit Sheth¹ · Kaushik Roy²**  
¹ Indian AI Research Organisation (IAIRO), India · ² The University of Alabama, USA

[**Interactive site ↗**](https://scenegraph-wms.github.io/fact-edits/) · [Methods](METHODS.md) · [Results JSON](docs/results.json) · [Citation](CITATION.cff)

![When a record changes, a model trained on fixed assignments has edit alignment −0.007. With randomized assignments it reaches 0.475.](docs/overview.svg)

We study how graph-conditioned video world models use external knowledge about object properties to predict physical interactions. In simulation, we change a recorded property while keeping the object’s name, appearance, and applied action fixed. We also test how models handle missing records, associate properties with the correct objects, and infer mass from motion. On Action Genome and Physics 101, we measure what semantic relations and material descriptions add to visual forecasts.

## What changes when training facts vary?

| Training assignments | Records withheld | Direct substitution error ↓ | Direct edit cosine ↑ | Category edit cosine ↑ | Missing-record error ↓ |
|:--|--:|--:|--:|--:|--:|
| Fixed | 0% | 0.254 | −0.007 | 0.002 | 0.261 |
| Fixed | 20% | 0.255 | −0.009 | −0.001 | 0.263 |
| Randomized | 0% | 0.251 | **0.475** | 0.462 | 0.346 |
| Randomized | 20% | 0.251 | 0.472 | **0.467** | **0.259** |

The two conditions without withholding differ by only 0.003 in direct substitution error but by 0.482 in direct edit alignment. Withholding a subset of records during randomized training reduces error on missing records by 0.087. The simulator preserves canonical values for those withheld entities. The finding depends on this missingness mechanism.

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

## Explore the five research questions

| Research question | Evidence | Implementation |
|---|---|---|
| Does generalization imply sensitivity to revised facts? | [Paired forecasts](https://scenegraph-wms.github.io/fact-edits/#experiment) | [Difference and cosine scores](docs/metrics.mjs) |
| How does incomplete training knowledge matter? | [Training ablation and mixture analysis](https://scenegraph-wms.github.io/fact-edits/#study) | [Reweighting](evaluate.mjs) |
| How important is object correspondence? | 332 explicit-attribute pairs | [Assignment errors](docs/results.json) |
| Can observations reveal an unknown mass? | 32 materials, 12 pushes per material | [Mass inference](docs/metrics.mjs) |
| What do general-purpose descriptions contribute? | [Action Genome and Physics 101](https://scenegraph-wms.github.io/fact-edits/#real) | [Protocol and limitations](METHODS.md) |

## Scope and provenance

This repository is a **research companion**. It provides standalone reference metrics, tests, aggregate results and the source of the project website. The plots use the rounded values in the manuscript. The animation is an explanatory schematic. Full model training, raw trial data, checkpoints and per-seed outputs are outside this release. The scripts reproduce the reported arithmetic and illustrate evaluation on supplied features. They cannot regenerate the original runs or their confidence intervals.

To preview the site, serve the `docs/` directory over HTTP, for example with `python -m http.server 8000 --directory docs`. Open [localhost:8000](http://localhost:8000/). The site uses native browser modules and SVG with no analytics or external scripts.

For discrepancies, [open an issue](https://github.com/SceneGraph-WMs/fact-edits/issues) with the table, condition, expected value, and a minimal example. Please keep private data and credentials out of reports.

## Acknowledgements

We thank the Indian AI Research Organisation (IAIRO), India, and the MIND Lab at The University of Alabama for supporting this research. The views and opinions expressed in this paper are those of the authors and do not necessarily reflect those of the funders.
