// Detects biostatistics / research-methodology questions, which Salil does not want in the app
// (rarely asked in ortho superspeciality exams). Used by the writers' validators and by stats_purge.js.
const RE = new RegExp('\\b(' + [
  'p[- ]?value', 'confidence interval',
  'number needed to (treat|harm)', 'NNT', 'NNH', 'odds ratio', 'relative risk', 'risk ratio', 'hazard ratio', 'absolute risk reduction', 'relative risk reduction',
  'type (I|II|1|2) error', 'alpha error', 'beta error', 'statistical(ly)? (power|significan\\w*|test)', 'power of (a|the) (study|trial)', 'sample size',
  'null hypothesis', 'kappa(?![\\s\\-‑]*(light|chain|B\\b))', 'chi[- ]square', 't[- ]test', 'ANOVA', 'Mann[- ]Whitney', 'Wilcoxon', 'Kruskal', 'Fisher.s exact', 'Pearson', 'Spearman',
  'correlation coefficient', 'standard deviation', 'standard error', 'normal(ly)? distribut\\w*', 'parametric', 'skewed distribution',
  'ROC curve', 'receiver operating', 'area under the (ROC )?curve', 'likelihood ratio', 'Bonferroni', 'per[- ]protocol analysis',
  'allocation concealment', 'randomi[sz]ation', 'blinding', 'level of evidence', 'levels of evidence', 'case[- ]control (study|design)', 'cohort study',
  'cross[- ]sectional study', 'recall bias', 'selection bias', 'confounding', 'confounder', 'lead[- ]time bias', 'attrition bias', 'publication bias',
  'minimal clinically important', 'MCID', 'Cronbach', 'funnel plot', 'forest plot', 'heterogeneity', 'CONSORT', 'STROBE', 'PRISMA', 'fragility index',
  'survivorship analysis', 'Kaplan[- ]Meier', 'interobserver reliability', 'intraobserver reliability', 'study design', 'prevalence and incidence', 'continuous (outcome|variable|data)', 'categorical (outcome|variable|data)'
].join('|') + ')\\b', 'i');
// test-accuracy words count only for Basic Sciences questions (a clinical test's sensitivity, e.g. alpha-defensin or the crossed SLR, is clinical and stays)
const WEAK = /\b(intention[- ]to[- ]treat|sensitivity|specificity|positive predictive|negative predictive|predictive value|true positives?|false positives?|true negatives?|false negatives?)\b/i;
const isStats = q => { if (!q) return false; const stem = String(q.q || ''), opts = Array.isArray(q.o) ? q.o : [];
  if (RE.test(stem) || opts.filter(o => RE.test(o)).length >= 2) return true;
  return q.topic === 'Basic Sciences' && /\b(test|tests|diagnostic|screening|specificity|trial|RCT|cross over|crossover)\b/i.test(stem) && (WEAK.test(stem) || opts.filter(o => WEAK.test(o)).length >= 2) };
module.exports = { RE, isStats };
