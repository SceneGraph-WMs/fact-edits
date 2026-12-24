// Usage: node evaluate.mjs [pairs.json]
import { readFileSync } from "node:fs";
import { mixture, scorePair } from "./docs/metrics.mjs";

const read = file => JSON.parse(readFileSync(file, "utf8"));
if (process.argv[2]) {
  const pairs = read(process.argv[2]);
  if (!Array.isArray(pairs) || !pairs.length) throw new Error("Expected a nonempty array of pairs");
  console.log(JSON.stringify(pairs.map(scorePair),null,2));
} else {
  const {training, physics101, assignment} = read(new URL("./docs/results.json",import.meta.url));
  const [fixed,,random,withheld] = training;
  const gain = mixture(fixed,0)-mixture(random,0);
  console.table(training.map(row => ({
    assignment:row.name, withheld:row.hide+"%", edit:row.factCosine,
    missing:row.missing, equalMix:mixture(row,0.25).toFixed(4)
  })));
  console.log("Direct edit alignment change:", (random.factCosine-fixed.factCosine).toFixed(3));
  console.log("Missing-record error reduction:", (random.missing-withheld.missing).toFixed(3));
  console.log("Missing-record crossover:", (100*gain/(gain+random.missing-fixed.missing)).toFixed(1)+"%");
  console.log("Graph benefit lost with wrong boxes:",
    (100*(assignment["Wrong boxes"]-assignment["Graph slots"])/
    (assignment["Video + push"]-assignment["Graph slots"])).toFixed(1)+"%");
  console.log("Name gain on Physics 101 exceptions:",
    (physics101["Video + name"][1]-physics101.Video[1]).toFixed(1)+" percentage points");
}
