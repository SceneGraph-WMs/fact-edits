/** Reference operations on normalized [token][channel] arrays. */
export function resolve(record) {
  return record.direct ?? record.inherited ?? null;
}

export function mixture(row, missing) {
  if (!(missing >= 0 && missing <= 1)) throw new RangeError("Expected a probability");
  const seen = (row.direct + row.inherited + row.exception) / 3;
  return seen * (1 - missing) + row.missing * missing;
}

const mean = a => a.reduce((x,y) => x + y, 0) / a.length;

function check(...arrays) {
  const n = arrays[0]?.length, d = arrays[0]?.[0]?.length;
  if (!n || !d || arrays.some(x => !Array.isArray(x) || x.length !== n ||
      x.some(r => !Array.isArray(r) || r.length !== d || !r.every(Number.isFinite))))
    throw new TypeError("Provide equal, nonempty, finite [tokens][channels] arrays");
}

function quantile(values, q) {
  const sorted = [...values].sort((a,b) => a-b);
  const index = q * (sorted.length - 1), i = Math.floor(index);
  return sorted[i] + (index - i) * (sorted[Math.ceil(index)] - sorted[i]);
}

/** The top-decile mask is shared across branches and selects ties inclusively.
 * All tokens contribute to the response. Null means undefined for a null target.
 */
export function scorePair({y0, y1, p0, p1}) {
  check(y0,y1,p0,p1);
  const diff = (a,b) => a.map((r,j) => mean(r.map((v,k) => Math.abs(v-b[j][k]))));
  const actual = diff(y1,y0), predicted = diff(p1,p0);
  const threshold = quantile(actual, 0.9);
  const e0 = diff(y0,p0), e1 = diff(y1,p1);
  const mask = actual.map((v,i) => i).filter(i => actual[i] >= threshold);
  let dot = 0, yy = 0, pp = 0;
  for (let i=0; i<y0.length; i++) {
    for (let j=0; j<y0[i].length; j++) {
      const y = y1[i][j]-y0[i][j], p = p1[i][j]-p0[i][j];
      dot += y*p;
      yy += y*y;
      pp += p*p;
    }
  }
  return {
    selected: mask.length,
    error: mean(mask.map(i => (e0[i]+e1[i])/2)),
    cosine: yy === 0 ? null : pp === 0 ? 0 : dot / Math.sqrt(yy*pp),
    magnitude: yy === 0 ? null : Math.sqrt(pp/yy),
    response: mean(predicted)
  };
}

/** Ratio of group means, not an average of per-scene ratios. */
export function selectivity(absent, target) {
  if (![absent,target].every(xs => xs.length && xs.every(x => Number.isFinite(x) && x >= 0)))
    throw new TypeError("Expected two nonempty groups of absolute responses");
  return mean(target) === 0 ? null : mean(absent) / mean(target);
}

/** Candidate scores use only observed target locations, never an alternative outcome. */
export function inferMass(pushes) {
  if (!pushes.length) throw new RangeError("At least one observation is required");
  let margin = 0;
  for (const {observed, light, heavy, overlap} of pushes) {
    check(observed,light,heavy);
    if (overlap && (overlap.length !== observed.length || !overlap.every(Number.isFinite)))
      throw new TypeError("Supply one finite overlap per token");
    const useMask = overlap?.some(x => x > 0);
    const indices = observed.map((_,i) => i).filter(i => !useMask || overlap[i] > 0);
    const error = p => mean(indices.map(i =>
      mean(observed[i].map((x,j) => Math.abs(x - p[i][j])))));
    margin += error(light) - error(heavy);
  }
  return {mass: margin >= 0 ? "heavy" : "light", margin};
}
