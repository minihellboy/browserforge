import { ToolCategory, type ToolDefinition } from "./types";
import { lazy } from "react";

const MathExpression = lazy(() => import("@/components/tools/math/math-expression"));
const MatrixCalculator = lazy(() => import("@/components/tools/math/matrix-calculator"));
const EquationSolver = lazy(() => import("@/components/tools/math/equation-solver"));
const UnitConverter = lazy(() => import("@/components/tools/math/unit-converter"));
const PrimeChecker = lazy(() => import("@/components/tools/math/prime-checker"));
const GcdLcm = lazy(() => import("@/components/tools/math/gcd-lcm"));
const Combinatorics = lazy(() => import("@/components/tools/math/combinatorics"));
const FractionCalculator = lazy(() => import("@/components/tools/math/fraction-calculator"));
const PolynomialRoots = lazy(() => import("@/components/tools/math/polynomial-roots"));
const SequenceAnalyzer = lazy(() => import("@/components/tools/math/sequence-analyzer"));
const ComplexCalculator = lazy(() => import("@/components/tools/math/complex-calculator"));
const FloatInspector = lazy(() => import("@/components/tools/math/float-inspector"));
const CalculusCalculator = lazy(() => import("@/components/tools/math/calculus-calculator"));
const LatexEditor = lazy(() => import("@/components/tools/math/latex-editor"));
const PercentageCalc = lazy(() => import("@/components/tools/math/percentage-calc"));
const QuickMath = lazy(() => import("@/components/tools/math/quick-math"));
const LogExpCalc = lazy(() => import("@/components/tools/math/log-exp-calc"));
const ModularArithmetic = lazy(() => import("@/components/tools/math/modular-arithmetic"));

export const mathTools: ToolDefinition[] = [
  {
    id: "math-expression",
    name: "Math Expression Evaluator",
    description: "Evaluate complex math expressions with variables and functions using math.js",
    category: ToolCategory.MATH,
    icon: "Calculator",
    tags: ["math", "expression", "evaluate", "calculator", "algebra"],
    component: MathExpression,
  },
  {
    id: "matrix-calculator",
    name: "Matrix Calculator",
    description: "Matrix operations: add, multiply, transpose, inverse, determinant, eigenvalues",
    category: ToolCategory.MATH,
    icon: "Grid3X3",
    tags: ["matrix", "linear-algebra", "determinant", "eigenvalues", "inverse"],
    component: MatrixCalculator,
  },
  {
    id: "equation-solver",
    name: "Equation Solver",
    description: "Solve quadratic equations, linear systems, and find roots of expressions",
    category: ToolCategory.MATH,
    icon: "Variable",
    tags: ["equation", "solver", "quadratic", "linear", "roots"],
    component: EquationSolver,
  },
  {
    id: "unit-converter",
    name: "Unit Converter",
    description: "Convert between units of length, mass, temperature, time, speed, volume, area, energy, data",
    category: ToolCategory.MATH,
    icon: "ArrowLeftRight",
    tags: ["unit", "convert", "length", "mass", "temperature", "metric", "imperial"],
    component: UnitConverter,
  },
  {
    id: "prime-checker",
    name: "Prime Number Checker",
    description: "Check primality, factorize numbers, and generate primes with Miller-Rabin test",
    category: ToolCategory.MATH,
    icon: "Hash",
    tags: ["prime", "factorize", "number-theory", "miller-rabin"],
    component: PrimeChecker,
  },
  {
    id: "gcd-lcm",
    name: "GCD & LCM Calculator",
    description: "Calculate Greatest Common Divisor and Least Common Multiple with Euclidean algorithm",
    category: ToolCategory.MATH,
    icon: "Sigma",
    tags: ["gcd", "lcm", "euclidean", "divisor", "multiple"],
    component: GcdLcm,
  },
  {
    id: "combinatorics",
    name: "Combinatorics Calculator",
    description: "Calculate factorials, permutations, combinations, and Pascal's triangle",
    category: ToolCategory.MATH,
    icon: "Layers",
    tags: ["factorial", "permutation", "combination", "pascal", "binomial"],
    component: Combinatorics,
  },
  {
    id: "fraction-calculator",
    name: "Fraction Calculator",
    description: "Fraction arithmetic with results as fraction, decimal, and mixed number",
    category: ToolCategory.MATH,
    icon: "Divide",
    tags: ["fraction", "arithmetic", "mixed-number", "decimal"],
    component: FractionCalculator,
  },
  {
    id: "polynomial-roots",
    name: "Polynomial Root Finder",
    description: "Find real and complex roots of polynomials using companion matrix eigenvalues",
    category: ToolCategory.MATH,
    icon: "TrendingUp",
    tags: ["polynomial", "roots", "eigenvalues", "algebra"],
    component: PolynomialRoots,
  },
  {
    id: "sequence-analyzer",
    name: "Sequence Analyzer",
    description: "Detect patterns in number sequences: arithmetic, geometric, Fibonacci-like, quadratic",
    category: ToolCategory.MATH,
    icon: "ListOrdered",
    tags: ["sequence", "pattern", "arithmetic", "geometric", "fibonacci"],
    component: SequenceAnalyzer,
  },
  {
    id: "complex-calculator",
    name: "Complex Number Calculator",
    description: "Complex number arithmetic in rectangular and polar form",
    category: ToolCategory.MATH,
    icon: "Atom",
    tags: ["complex", "imaginary", "polar", "rectangular"],
    component: ComplexCalculator,
  },
  {
    id: "float-inspector",
    name: "IEEE 754 Float Inspector",
    description: "Visualize floating-point binary representation with sign, exponent, and mantissa bits",
    category: ToolCategory.MATH,
    icon: "Binary",
    tags: ["ieee754", "float", "binary", "mantissa", "exponent"],
    component: FloatInspector,
  },
  {
    id: "calculus-calculator",
    name: "Calculus Calculator",
    description: "Compute symbolic derivatives and numerical integrals of expressions",
    category: ToolCategory.MATH,
    icon: "TrendingUp",
    tags: ["calculus", "derivative", "integral", "differentiation"],
    component: CalculusCalculator,
  },
  {
    id: "latex-editor",
    name: "LaTeX Renderer",
    description: "Write LaTeX equations with live preview, symbol palette, and templates",
    category: ToolCategory.MATH,
    icon: "Type",
    tags: ["latex", "katex", "equation", "math", "typesetting"],
    component: LatexEditor,
  },
  {
    id: "percentage-calc",
    name: "Percentage Calculator",
    description: "Calculate percentages: X% of Y, what % is X of Y, percentage change, markup/markdown",
    category: ToolCategory.MATH,
    icon: "Percent",
    tags: ["percentage", "percent", "markup", "discount", "change"],
    component: PercentageCalc,
  },
  {
    id: "quick-math",
    name: "Quick Math Formulas",
    description: "Common formulas: Pythagorean theorem, quadratic, distance, area/volume of shapes",
    category: ToolCategory.MATH,
    icon: "Shapes",
    tags: ["formula", "geometry", "pythagorean", "area", "volume"],
    component: QuickMath,
  },
  {
    id: "log-exp-calc",
    name: "Log & Exponent Calculator",
    description: "Calculate logarithms, natural log, exponentials, powers, and scientific notation",
    category: ToolCategory.MATH,
    icon: "Superscript",
    tags: ["logarithm", "exponential", "power", "scientific-notation"],
    component: LogExpCalc,
  },
  {
    id: "modular-arithmetic",
    name: "Modular Arithmetic",
    description: "Modular exponentiation, inverse, Chinese Remainder Theorem, Euler's totient",
    category: ToolCategory.MATH,
    icon: "Lock",
    tags: ["modular", "mod", "crt", "totient", "number-theory", "cryptography"],
    component: ModularArithmetic,
  },
];
