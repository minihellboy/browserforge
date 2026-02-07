import { ToolCategory, type ToolDefinition } from "./types";
import { lazy } from "react";

const DescriptiveStats = lazy(() => import("@/components/tools/stats/descriptive-stats"));
const Correlation = lazy(() => import("@/components/tools/stats/correlation"));
const LinearRegression = lazy(() => import("@/components/tools/stats/linear-regression"));
const ProbabilityDist = lazy(() => import("@/components/tools/stats/probability-dist"));
const HypothesisTest = lazy(() => import("@/components/tools/stats/hypothesis-test"));
const ConfidenceInterval = lazy(() => import("@/components/tools/stats/confidence-interval"));
const NormalDist = lazy(() => import("@/components/tools/stats/normal-dist"));
const RandomGenerator = lazy(() => import("@/components/tools/stats/random-generator"));
const SampleSize = lazy(() => import("@/components/tools/stats/sample-size"));
const ChiSquared = lazy(() => import("@/components/tools/stats/chi-squared"));
const DataSummary = lazy(() => import("@/components/tools/stats/data-summary"));
const BayesCalculator = lazy(() => import("@/components/tools/stats/bayes-calculator"));
const MovingAverage = lazy(() => import("@/components/tools/stats/moving-average"));
const OutlierDetector = lazy(() => import("@/components/tools/stats/outlier-detector"));

export const statsTools: ToolDefinition[] = [
  {
    id: "descriptive-stats",
    name: "Descriptive Statistics",
    description: "Calculate mean, median, mode, variance, standard deviation, and more",
    category: ToolCategory.STATS,
    icon: "TrendingUp",
    tags: ["mean", "median", "mode", "variance", "stddev", "statistics"],
    component: DescriptiveStats,
  },
  {
    id: "correlation",
    name: "Correlation Calculator",
    description: "Calculate Pearson and Spearman correlation between two datasets",
    category: ToolCategory.STATS,
    icon: "TrendingUp",
    tags: ["correlation", "pearson", "spearman", "relationship"],
    component: Correlation,
  },
  {
    id: "linear-regression",
    name: "Linear Regression",
    description: "Fit a linear regression model and make predictions",
    category: ToolCategory.STATS,
    icon: "TrendingUp",
    tags: ["regression", "linear", "prediction", "r-squared"],
    component: LinearRegression,
  },
  {
    id: "probability-dist",
    name: "Probability Distributions",
    description: "Calculate PDF, CDF, and inverse CDF for common distributions",
    category: ToolCategory.STATS,
    icon: "TrendingUp",
    tags: ["probability", "normal", "binomial", "poisson", "distribution"],
    component: ProbabilityDist,
  },
  {
    id: "hypothesis-test",
    name: "Hypothesis Testing",
    description: "Perform t-tests and z-tests with p-value calculations",
    category: ToolCategory.STATS,
    icon: "TrendingUp",
    tags: ["hypothesis", "t-test", "z-test", "p-value", "significance"],
    component: HypothesisTest,
  },
  {
    id: "confidence-interval",
    name: "Confidence Interval",
    description: "Calculate confidence intervals for means and proportions",
    category: ToolCategory.STATS,
    icon: "TrendingUp",
    tags: ["confidence", "interval", "margin", "error"],
    component: ConfidenceInterval,
  },
  {
    id: "normal-dist",
    name: "Normal Distribution",
    description: "Calculate probabilities and z-scores for the normal distribution",
    category: ToolCategory.STATS,
    icon: "TrendingUp",
    tags: ["normal", "gaussian", "z-score", "probability", "bell-curve"],
    component: NormalDist,
  },
  {
    id: "random-generator",
    name: "Random Number Generator",
    description: "Generate random numbers from various statistical distributions",
    category: ToolCategory.STATS,
    icon: "TrendingUp",
    tags: ["random", "generate", "distribution", "sample", "seed"],
    component: RandomGenerator,
  },
  {
    id: "sample-size",
    name: "Sample Size Calculator",
    description: "Calculate required sample size for surveys and experiments",
    category: ToolCategory.STATS,
    icon: "TrendingUp",
    tags: ["sample", "size", "survey", "margin", "confidence"],
    component: SampleSize,
  },
  {
    id: "chi-squared",
    name: "Chi-Squared Test",
    description: "Perform chi-squared test of independence on contingency tables",
    category: ToolCategory.STATS,
    icon: "TrendingUp",
    tags: ["chi-squared", "contingency", "independence", "test"],
    component: ChiSquared,
  },
  {
    id: "data-summary",
    name: "Five-Number Summary",
    description: "Calculate five-number summary, IQR, and detect outliers for multiple datasets",
    category: ToolCategory.STATS,
    icon: "TrendingUp",
    tags: ["five-number", "quartile", "box-plot", "summary", "iqr"],
    component: DataSummary,
  },
  {
    id: "bayes-calculator",
    name: "Bayes' Theorem Calculator",
    description: "Calculate posterior probabilities using Bayes' theorem",
    category: ToolCategory.STATS,
    icon: "TrendingUp",
    tags: ["bayes", "posterior", "prior", "likelihood", "probability"],
    component: BayesCalculator,
  },
  {
    id: "moving-average",
    name: "Moving Average",
    description: "Calculate SMA, EMA, and WMA for time series data",
    category: ToolCategory.STATS,
    icon: "TrendingUp",
    tags: ["moving", "average", "sma", "ema", "wma", "time-series"],
    component: MovingAverage,
  },
  {
    id: "outlier-detector",
    name: "Outlier Detector",
    description: "Detect outliers using Z-score or IQR methods",
    category: ToolCategory.STATS,
    icon: "TrendingUp",
    tags: ["outlier", "z-score", "iqr", "anomaly", "detection"],
    component: OutlierDetector,
  },
];
