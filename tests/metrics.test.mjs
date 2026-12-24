import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {resolve,mixture,scorePair,selectivity,inferMass} from "../docs/metrics.mjs";
const results = JSON.parse(readFileSync(new URL("../docs/results.json",import.meta.url)));
const zero=[[0],[0]], end=[[0],[2]];
const pair=(p0,p1,y1=end)=>scorePair({y0:zero,y1,p0,p1});

test("direct assertions override inheritance",()=>{
  assert.equal(resolve({direct:"light",inherited:"heavy"}),"light");
  assert.equal(resolve({inherited:"heavy"}),"heavy");
  assert.equal(resolve({}),null);
});
test("an exact response can coexist with biased forecasts",()=>{
  const r=pair([[1],[1]],[[1],[3]]);
  assert.deepEqual(r,{selected:1,error:1,cosine:1,magnitude:1,response:1});
});
test("invariance, reversal and null controls",()=>{
  assert.equal(pair(zero,zero).cosine,0);
  assert.equal(pair(end,zero).cosine,-1);
  assert.equal(pair(zero,end,zero).cosine,null);
  assert.equal(pair(zero,end,zero).selected,2);
  assert.equal(selectivity([1,3],[4]),0.5);
  assert.equal(selectivity([0],[0]),null);
});
test("response uses all locations even where the mask omits a token",()=>{
  const r=pair(zero,[[2],[0]]);
  assert.equal(r.cosine,0);
  assert.equal(r.error,1);
  assert.equal(r.magnitude,1);
});
test("invalid dimensions or nonfinite entries fail",()=>{
  assert.throws(()=>pair([[1]],end));
  assert.throws(()=>pair(zero,[[0],[NaN]]));
  assert.throws(()=>mixture(results.training[0],1.1));
});
test("positive overlap restricts scoring, with fallback for invisible objects",()=>{
  const p={observed:zero,heavy:[[0],[5]],light:[[2],[0]]};
  assert.equal(inferMass([{...p,overlap:[1,0]}]).mass,"heavy");
  assert.equal(inferMass([{...p,overlap:[0,0]}]).mass,"light");
  assert.equal(inferMass([p,{...p,overlap:[1,0]}]).margin,0.5);
});
test("reported contrasts and ranking reversal",()=>{
  const [fixed,,random,both]=results.training;
  assert.equal((random.factCosine-fixed.factCosine).toFixed(3),"0.482");
  assert.equal((random.missing-both.missing).toFixed(3),"0.087");
  assert.ok(mixture(random,0.20)<mixture(fixed,0.20));
  assert.ok(mixture(random,0.21)>mixture(fixed,0.21));
  assert.equal(results.samples.regular+results.samples.exception,1792);
});
