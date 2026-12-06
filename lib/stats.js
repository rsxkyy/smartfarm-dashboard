// Pure JS statistical helpers matching SciPy conventions for small-sample agricultural trials

export function mean(arr) {
  if (!arr || arr.length === 0) return null;
  return arr.reduce((acc, v) => acc + v, 0) / arr.length;
}

export function median(arr) {
  if (!arr || arr.length === 0) return null;
  const sorted = [...arr].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0
    ? sorted[mid]
    : (sorted[mid - 1] + sorted[mid]) / 2;
}

export function sampleVariance(arr) {
  if (!arr || arr.length < 2) return null;
  const m = mean(arr);
  let ss = 0;
  for (const v of arr) {
    const d = v - m;
    ss += d * d;
  }
  return ss / (arr.length - 1);
}

export function sampleStd(arr) {
  const v = sampleVariance(arr);
  return v === null ? null : Math.sqrt(v);
}

// Error function approximation (Abramowitz & Stegun 7.1.26, max error 1.5e-7)
function erf(x) {
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * ax);
  const y =
    1 -
    (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) *
      t +
      0.254829592) *
      t) *
    Math.exp(-ax * ax);
  return sign * y;
}

export function normCdf(z) {
  return 0.5 * (1 + erf(z / Math.SQRT2));
}

// Acklam's inverse normal CDF (relative error < 1.15e-9)
export function normPpf(p) {
  if (p <= 0) return -Infinity;
  if (p >= 1) return Infinity;
  if (p === 0.5) return 0;

  const a = [
    -3.969683028665376e1, 2.209460984245205e2, -2.759285104469687e2,
    1.38357751867269e2, -3.066479806614716e1, 2.506628277459239,
  ];
  const b = [
    -5.447609879822406e1, 1.615858368580409e2, -1.556989798598866e2,
    6.680131188771972e1, -1.328068155288572e1,
  ];
  const c = [
    -7.784894002430293e-3, -3.223964580411365e-1, -2.400758277161838,
    -2.549732539343734, 4.374664141464968, 2.938163982698783,
  ];
  const d = [
    7.784695709041462e-3, 3.224671290700398e-1, 2.445134137142996,
    3.754408661907416,
  ];

  const plow = 0.02425;
  const phigh = 1 - plow;

  if (p < plow) {
    const q = Math.sqrt(-2 * Math.log(p));
    return (
      (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
      ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
    );
  }
  if (p > phigh) {
    const q = Math.sqrt(-2 * Math.log(1 - p));
    return -(
      (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
      ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
    );
  }

  const q = p - 0.5;
  const r = q * q;
  return (
    ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) *
      q) /
    (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1)
  );
}

// Lanczos log-gamma
function lgamma(z) {
  const g = 7;
  const coef = [
    0.99999999999980993, 676.5203681218851, -1259.1392167224028,
    771.32342877765313, -176.61502916214059, 12.507343278686905,
    -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7,
  ];
  if (z < 0.5) {
    return (
      Math.log(Math.PI) - Math.log(Math.sin(Math.PI * z)) - lgamma(1 - z)
    );
  }
  const zz = z - 1;
  let x = coef[0];
  for (let i = 1; i < g + 2; i++) {
    x += coef[i] / (zz + i);
  }
  const t = zz + g + 0.5;
  return (
    0.5 * Math.log(2 * Math.PI) +
    (zz + 0.5) * Math.log(t) -
    t +
    Math.log(x)
  );
}

function betacf(a, b, x) {
  const MAXIT = 200;
  const EPS = 3e-12;
  const FPMIN = 1e-30;
  const qab = a + b;
  const qap = a + 1;
  const qam = a - 1;
  let c = 1;
  let d = 1 - (qab * x) / qap;
  if (Math.abs(d) < FPMIN) d = FPMIN;
  d = 1 / d;
  let h = d;
  for (let m = 1; m <= MAXIT; m++) {
    const m2 = 2 * m;
    let aa = (m * (b - m) * x) / ((qam + m2) * (a + m2));
    d = 1 + aa * d;
    if (Math.abs(d) < FPMIN) d = FPMIN;
    c = 1 + aa / c;
    if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d;
    h *= d * c;
    aa = (-(a + m) * (qab + m) * x) / ((a + m2) * (qap + m2));
    d = 1 + aa * d;
    if (Math.abs(d) < FPMIN) d = FPMIN;
    c = 1 + aa / c;
    if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d;
    const del = d * c;
    h *= del;
    if (Math.abs(del - 1) < EPS) break;
  }
  return h;
}

// Regularized incomplete beta I_x(a, b)
export function betainc(x, a, b) {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const bt = Math.exp(
    lgamma(a + b) -
    lgamma(a) -
    lgamma(b) +
    a * Math.log(x) +
    b * Math.log(1 - x)
  );
  if (x < (a + 1) / (a + b + 2)) {
    return (bt * betacf(a, b, x)) / a;
  }
  return 1 - (bt * betacf(b, a, 1 - x)) / b;
}

export function tTwoSidedP(tStat, df) {
  if (!Number.isFinite(tStat) || df <= 0) return 1;
  const x = df / (df + tStat * tStat);
  return Math.min(1, Math.max(0, betainc(x, df / 2, 0.5)));
}

export function fSurvivalP(fStat, df1, df2) {
  if (!Number.isFinite(fStat) || fStat <= 0) return 1;
  const x = df2 / (df2 + df1 * fStat);
  return Math.min(1, Math.max(0, betainc(x, df2 / 2, df1 / 2)));
}

function polyEval(c, x) {
  let s = 0;
  for (let i = c.length - 1; i >= 0; i--) {
    s = s * x + c[i];
  }
  return s;
}

// Shapiro-Wilk normality test (Royston AS R94, 1995)
export function shapiroWilk(values) {
  const n = values?.length ?? 0;
  if (n < 3) return null;

  const sorted = [...values].sort((a, b) => a - b);
  const range = sorted[n - 1] - sorted[0];
  if (range === 0) return { w: 1, p: 1 };

  const m = [];
  let sumM2 = 0;
  for (let i = 1; i <= n; i++) {
    const mi = normPpf((i - 0.375) / (n + 0.25));
    m.push(mi);
    sumM2 += mi * mi;
  }

  const a = new Array(n).fill(0);
  const u = 1 / Math.sqrt(n);

  const c1 = [0, 0.221157, -0.147981, -2.07119, 4.434685, -2.706056];
  const c2 = [0, 0.042981, -0.293762, -1.752461, 5.682633, -3.582633];

  if (n === 3) {
    a[0] = -Math.SQRT1_2;
    a[2] = Math.SQRT1_2;
  } else {
    a[n - 1] = m[n - 1] / Math.sqrt(sumM2) + polyEval(c1, u);
    a[0] = -a[n - 1];

    let phi;
    if (n <= 5) {
      phi = (sumM2 - 2 * m[n - 1] * m[n - 1]) / (1 - 2 * a[n - 1] * a[n - 1]);
      for (let i = 1; i < n - 1; i++) {
        a[i] = m[i] / Math.sqrt(phi);
      }
    } else {
      a[n - 2] = m[n - 2] / Math.sqrt(sumM2) + polyEval(c2, u);
      a[1] = -a[n - 2];
      phi =
        (sumM2 -
          2 * m[n - 1] * m[n - 1] -
          2 * m[n - 2] * m[n - 2]) /
        (1 - 2 * a[n - 1] * a[n - 1] - 2 * a[n - 2] * a[n - 2]);
      for (let i = 2; i < n - 2; i++) {
        a[i] = m[i] / Math.sqrt(phi);
      }
    }
  }

  const avg = mean(sorted);
  let ss = 0;
  let num = 0;
  for (let i = 0; i < n; i++) {
    ss += (sorted[i] - avg) * (sorted[i] - avg);
    num += a[i] * sorted[i];
  }
  const w = Math.min(1, Math.max(0, (num * num) / ss));

  let p;
  if (n === 3) {
    const sixth = Math.PI / 3; // arcsin(sqrt(3/4))
    const val = Math.asin(Math.sqrt(Math.max(0.75, w))) - sixth;
    p = Math.min(1, Math.max(0, (6 / Math.PI) * val));
  } else {
    const y = Math.log(Math.max(1e-12, 1 - w));
    const lnN = Math.log(n);
    let mu, sigma;
    if (n <= 11) {
      const g = [-2.273, 0.459];
      const c3 = [0.544, -0.39978, 0.025054, -6.714e-4];
      const c4 = [1.3822, -0.77857, 0.062767, -0.0020322];
      const gamma = polyEval(g, n);
      const wVal = Math.exp(y);
      const zY = gamma - Math.log(Math.max(1e-12, 1 - wVal));
      // Royston AS R94 uses y = log(1-W); for 4 <= n <= 11:
      // y_trans = -log(gamma - log(1-W))
      const inner = gamma - y;
      const yTrans = inner > 0 ? -Math.log(inner) : 10;
      mu = polyEval(c3, n);
      sigma = Math.exp(polyEval(c4, n));
      const z = (yTrans - mu) / sigma;
      p = 1 - normCdf(z);
      void zY;
    } else {
      const c5 = [-1.5861, -0.31082, -0.083751, 0.0038915];
      const c6 = [-0.4803, -0.082676, 0.0030302];
      mu = polyEval(c5, lnN);
      sigma = Math.exp(polyEval(c6, lnN));
      const z = (y - mu) / sigma;
      p = 1 - normCdf(z);
    }
  }

  return { w, p: Math.min(1, Math.max(0, p)) };
}

// Levene's test (median-centered, matching scipy.stats.levene default)
export function leveneTest(a, b) {
  const nA = a.length;
  const nB = b.length;
  const medA = median(a);
  const medB = median(b);
  const zA = a.map((v) => Math.abs(v - medA));
  const zB = b.map((v) => Math.abs(v - medB));
  const meanZA = mean(zA);
  const meanZB = mean(zB);
  const grandMean = (meanZA * nA + meanZB * nB) / (nA + nB);

  const ssBetween =
    nA * (meanZA - grandMean) ** 2 + nB * (meanZB - grandMean) ** 2;
  let ssWithin = 0;
  for (const v of zA) ssWithin += (v - meanZA) ** 2;
  for (const v of zB) ssWithin += (v - meanZB) ** 2;

  if (ssWithin === 0) return ssBetween === 0 ? 1 : 0;
  const df1 = 1;
  const df2 = nA + nB - 2;
  const f = (ssBetween / df1) / (ssWithin / df2);
  return fSurvivalP(f, df1, df2);
}

// Student's independent t-test & Cohen's d
export function studentTTest(a, b) {
  const nA = a.length;
  const nB = b.length;
  const mA = mean(a);
  const mB = mean(b);
  const vA = sampleVariance(a);
  const vB = sampleVariance(b);
  const df = nA + nB - 2;
  const sp2 = ((nA - 1) * vA + (nB - 1) * vB) / df;
  const sp = Math.sqrt(sp2);
  if (sp === 0) {
    return { p: mA === mB ? 1 : 0, effectSize: 0 };
  }
  const t = (mA - mB) / (sp * Math.sqrt(1 / nA + 1 / nB));
  const p = tTwoSidedP(t, df);
  const d = (mA - mB) / sp;
  return { p, effectSize: d };
}

// Welch's t-test & Cohen's d (average variance denominator)
export function welchTTest(a, b) {
  const nA = a.length;
  const nB = b.length;
  const mA = mean(a);
  const mB = mean(b);
  const vA = sampleVariance(a);
  const vB = sampleVariance(b);
  const sA2n = vA / nA;
  const sB2n = vB / nB;
  const denom = sA2n + sB2n;
  if (denom === 0) {
    return { p: mA === mB ? 1 : 0, effectSize: 0 };
  }
  const t = (mA - mB) / Math.sqrt(denom);
  const df =
    (denom * denom) /
    ((sA2n * sA2n) / (nA - 1) + (sB2n * sB2n) / (nB - 1));
  const p = tTwoSidedP(t, df);
  const sdAvg = Math.sqrt((vA + vB) / 2);
  const d = sdAvg === 0 ? 0 : (mA - mB) / sdAvg;
  return { p, effectSize: d };
}

// Mann-Whitney U test (two-sided, tie-corrected Z + exact small-sample without ties)
export function mannWhitneyU(a, b) {
  const nA = a.length;
  const nB = b.length;
  const N = nA + nB;

  const combined = [
    ...a.map((v) => ({ v, grp: "A" })),
    ...b.map((v) => ({ v, grp: "B" })),
  ].sort((x, y) => x.v - y.v);

  let rankSumA = 0;
  let tieCorrection = 0;
  let hasTies = false;
  let i = 0;

  while (i < N) {
    let j = i + 1;
    while (j < N && combined[j].v === combined[i].v) j++;
    const tieCount = j - i;
    if (tieCount > 1) {
      hasTies = true;
      tieCorrection += tieCount ** 3 - tieCount;
    }
    const avgRank = (i + 1 + j) / 2;
    for (let k = i; k < j; k++) {
      if (combined[k].grp === "A") rankSumA += avgRank;
    }
    i = j;
  }

  const uA = rankSumA - (nA * (nA + 1)) / 2;
  const uB = nA * nB - uA;
  const uMin = Math.min(uA, uB);

  const mu = (nA * nB) / 2;
  const sigma2 =
    ((nA * nB) / 12) * (N + 1 - tieCorrection / (N * (N - 1)));
  const sigma = Math.sqrt(Math.max(0, sigma2));
  const z = sigma === 0 ? 0 : (uA - mu) / sigma;

  let p;
  if (!hasTies && N <= 20) {
    // Exact two-sided p-value via DP counting subsets of size nA with rank-sum <= target
    // Max rank sum for A is nA * (2N - nA + 1) / 2
    const maxSum = (nA * (2 * N - nA + 1)) / 2;
    const dp = Array.from({ length: nA + 1 }, () =>
      new Array(maxSum + 1).fill(0)
    );
    dp[0][0] = 1;
    for (let r = 1; r <= N; r++) {
      for (let k = Math.min(r, nA); k >= 1; k--) {
        for (let s = r; s <= maxSum; s++) {
          dp[k][s] += dp[k - 1][s - r];
        }
      }
    }
    let totalWays = 0;
    let tailWays = 0;
    const minRankSum = (nA * (nA + 1)) / 2;
    const targetMaxRankSum = minRankSum + Math.round(uMin);
    for (let s = minRankSum; s <= maxSum; s++) {
      totalWays += dp[nA][s];
      if (s <= targetMaxRankSum) tailWays += dp[nA][s];
    }
    p = Math.min(1, (2 * tailWays) / totalWays);
  } else {
    p = sigma === 0 ? 1 : Math.min(1, 2 * (1 - normCdf(Math.abs(z))));
  }

  const effectR = Math.abs(z) / Math.sqrt(N);
  return { p, effectSize: effectR };
}

// Full comparison analysis for one parameter
export function analyzeParameter(parameter, valuesA, valuesB) {
  if (valuesA.length < 2 || valuesB.length < 2) return null;

  const mA = mean(valuesA);
  const mB = mean(valuesB);
  const sdA = sampleStd(valuesA);
  const sdB = sampleStd(valuesB);
  const diff = mA - mB;
  const diffPct = mB !== 0 ? (diff / Math.abs(mB)) * 100 : null;

  const swA = shapiroWilk(valuesA);
  const swB = shapiroWilk(valuesB);
  const shapiroPA = swA ? swA.p : null;
  const shapiroPB = swB ? swB.p : null;

  const bothNormal =
    shapiroPA !== null &&
    shapiroPB !== null &&
    shapiroPA >= 0.05 &&
    shapiroPB >= 0.05;

  let leveneP = null;
  let testUsed;
  let pValue;
  let effectType;
  let effectSize;

  if (bothNormal) {
    leveneP = leveneTest(valuesA, valuesB);
    if (leveneP >= 0.05) {
      testUsed = "t-Test (Student)";
      const res = studentTTest(valuesA, valuesB);
      pValue = res.p;
      effectType = "Cohen's d";
      effectSize = res.effectSize;
    } else {
      testUsed = "Welch t-Test";
      const res = welchTTest(valuesA, valuesB);
      pValue = res.p;
      effectType = "Cohen's d";
      effectSize = res.effectSize;
    }
  } else {
    testUsed = "Mann-Whitney U";
    const res = mannWhitneyU(valuesA, valuesB);
    pValue = res.p;
    effectType = "r";
    effectSize = res.effectSize;
  }

  return {
    parameter,
    mean_a: mA,
    sd_a: sdA,
    mean_b: mB,
    sd_b: sdB,
    diff,
    diff_pct: diffPct,
    shapiro_p_a: shapiroPA,
    shapiro_p_b: shapiroPB,
    levene_p: leveneP,
    test_used: testUsed,
    p_value: pValue,
    effect_type: effectType,
    effect_size: effectSize,
    significant: pValue < 0.05,
  };
}

// Q-Q Probplot using Filliben's order statistic medians (matching scipy.stats.probplot)
export function qqProbplot(values) {
  const n = values?.length ?? 0;
  if (n < 3) return null;

  const y = [...values].sort((a, b) => a - b);
  const x = [];
  for (let i = 1; i <= n; i++) {
    let m;
    if (i === 1) {
      m = 1 - Math.pow(0.5, 1 / n);
    } else if (i === n) {
      m = Math.pow(0.5, 1 / n);
    } else {
      m = (i - 0.3175) / (n + 0.365);
    }
    x.push(normPpf(m));
  }

  const mx = mean(x);
  const my = mean(y);
  let sxx = 0;
  let syy = 0;
  let sxy = 0;
  for (let i = 0; i < n; i++) {
    const dx = x[i] - mx;
    const dy = y[i] - my;
    sxx += dx * dx;
    syy += dy * dy;
    sxy += dx * dy;
  }

  const slope = sxx === 0 ? 0 : sxy / sxx;
  const intercept = my - slope * mx;
  const r = sxx === 0 || syy === 0 ? 1 : sxy / Math.sqrt(sxx * syy);

  return { n, x, y, slope, intercept, r };
}
