// All subtopics and questions. This is the file to check.
// Open review.html to read every question with the math displayed.
//
// Each question:
//   id          unique name
//   subtopic    an id from SUBTOPICS
//   level       1 (easiest) to 5 (hardest)
//   figure      optional table or graph
//   stem        the question
//   correct     the one right choice
//   wrong       three wrong choices (the game shuffles all four)
//   explanation shown after a wrong answer; never refers to choice letters
//
// Math goes between \( and \). Write strings that contain math as tex`...`
// so the backslashes are kept.

const tex = String.raw;

window.SUBTOPICS = [
  { id: 'u1-graphs-tables', unit: 1, name: 'Limits from graphs and tables' },
  { id: 'u1-algebraic', unit: 1, name: 'Algebraic limits' },
  { id: 'u1-squeeze-trig', unit: 1, name: 'Squeeze theorem and trig limits' },
  { id: 'u1-continuity', unit: 1, name: 'Continuity' },
  { id: 'u1-asymptotes', unit: 1, name: 'Asymptotes and limits at infinity' },
  { id: 'u1-ivt', unit: 1, name: 'Intermediate Value Theorem' },
  { id: 'u2-rates', unit: 2, name: 'Average and instantaneous rates of change' },
  { id: 'u2-definition', unit: 2, name: 'Definition of the derivative' },
  { id: 'u2-differentiability', unit: 2, name: 'Differentiability and continuity' },
  { id: 'u2-power', unit: 2, name: 'Power rule' },
  { id: 'u2-basic-functions', unit: 2, name: 'Derivatives of sin x, cos x, eˣ and ln x' },
  { id: 'u2-product-quotient', unit: 2, name: 'Product and quotient rules' },
  { id: 'u2-other-trig', unit: 2, name: 'Derivatives of tan, cot, sec and csc' },
  { id: 'u2-tangent', unit: 2, name: 'Tangent lines' },
  { id: 'u3-chain', unit: 3, name: 'Chain rule' },
  { id: 'u3-implicit', unit: 3, name: 'Implicit differentiation' },
  { id: 'u3-inverse', unit: 3, name: 'Derivatives of inverse functions' },
  { id: 'u3-inverse-trig', unit: 3, name: 'Derivatives of inverse trig functions' },
  { id: 'u3-combined', unit: 3, name: 'Choosing and combining rules' },
  { id: 'u3-higher', unit: 3, name: 'Higher-order derivatives' },
];

window.QUESTIONS = [
  // ===== Unit 1: Limits from graphs and tables =====

  // --- Level 1 ---
  {
    id: 'gt-1a',
    subtopic: 'u1-graphs-tables',
    level: 1,
    figure: {
      type: 'graph',
      label: 'Graph of f',
      x: [0, 5],
      y: [0, 4],
      pieces: [[[0, 1], [2, 3], [4, 2]]],
      open: [[2, 3]],
      dots: [[2, 1]],
    },
    stem: tex`The graph of \(f\) is shown. What is \(\displaystyle\lim_{x\to 2}f(x)\)?`,
    correct: tex`\(3\)`,
    wrong: [tex`\(1\)`, tex`\(2\)`, 'The limit does not exist.'],
    explanation: tex`From both sides the graph approaches height \(3\). The filled dot shows \(f(2)=1\), but the value at the point does not affect the limit.`,
  },
  {
    id: 'gt-1b',
    subtopic: 'u1-graphs-tables',
    level: 1,
    figure: {
      type: 'table',
      rows: [
        [tex`\(x\)`, 2.99, 2.999, 3.001, 3.01],
        [tex`\(f(x)\)`, 6.98, 6.998, 7.002, 7.02],
      ],
    },
    stem: tex`Selected values of \(f\) are given. Which is the best estimate of \(\displaystyle\lim_{x\to 3}f(x)\)?`,
    correct: tex`\(7\)`,
    wrong: [tex`\(3\)`, tex`\(14\)`, 'The limit does not exist.'],
    explanation: tex`As \(x\) gets close to \(3\) from both sides, \(f(x)\) gets close to \(7\).`,
  },

  // --- Level 2 ---
  {
    id: 'gt-2a',
    subtopic: 'u1-graphs-tables',
    level: 2,
    figure: {
      type: 'graph',
      label: 'Graph of f with a break at x = 3',
      x: [0, 5],
      y: [0, 5],
      pieces: [[[0, 4], [3, 1]], [[3, 3], [5, 4]]],
      open: [[3, 1]],
      dots: [[3, 3]],
    },
    stem: tex`The graph of \(f\) is shown. What is \(\displaystyle\lim_{x\to 3^-}f(x)\)?`,
    correct: tex`\(1\)`,
    wrong: [tex`\(2\)`, tex`\(3\)`, 'The limit does not exist.'],
    explanation: tex`The limit from the left follows the left piece, which approaches height \(1\). The two-sided limit does not exist here, but this one-sided limit does.`,
  },
  {
    id: 'gt-2b',
    subtopic: 'u1-graphs-tables',
    level: 2,
    figure: {
      type: 'table',
      rows: [
        [tex`\(x\)`, 0.9, 0.99, 1.01, 1.1],
        [tex`\(g(x)\)`, 4.8, 4.98, -1.98, -1.8],
      ],
    },
    stem: tex`Selected values of \(g\) are given. Which statement is best supported by the table?`,
    correct: tex`\(\displaystyle\lim_{x\to1^-}g(x)=5\) and \(\displaystyle\lim_{x\to1^+}g(x)=-2\)`,
    wrong: [
      tex`\(\displaystyle\lim_{x\to1^-}g(x)=-2\) and \(\displaystyle\lim_{x\to1^+}g(x)=5\)`,
      tex`\(\displaystyle\lim_{x\to1}g(x)=5\)`,
      tex`\(\displaystyle\lim_{x\to1}g(x)=\dfrac32\)`,
    ],
    explanation: tex`Values with \(x<1\) approach \(5\), and values with \(x>1\) approach \(-2\). Because the two sides disagree, the two-sided limit does not exist.`,
  },

  // --- Level 3 ---
  {
    id: 'gt-3a',
    subtopic: 'u1-graphs-tables',
    level: 3,
    figure: {
      type: 'graph',
      label: 'Graph of f',
      x: [0, 7],
      y: [0, 5],
      pieces: [[[0, 1], [1, 3], [2, 4]], [[2, 2], [3, 1], [4, 3], [6, 2]]],
      open: [[1, 3], [2, 2]],
      dots: [[1, 1], [2, 4]],
    },
    stem: tex`The graph of \(f\) is shown. For which value of \(a\) does \(\displaystyle\lim_{x\to a}f(x)\) exist but differ from \(f(a)\)?`,
    correct: tex`\(a=1\)`,
    wrong: [tex`\(a=2\)`, tex`\(a=3\)`, tex`\(a=4\)`],
    explanation: tex`At \(x=1\) both sides approach \(3\), but \(f(1)=1\). At \(x=2\) the limit does not exist, and at \(x=3\) and \(x=4\) the limit equals the function value.`,
  },
  {
    id: 'gt-3b',
    subtopic: 'u1-graphs-tables',
    level: 3,
    figure: {
      type: 'graph',
      label: 'Graph of f with a break at x = 2',
      x: [0, 5],
      y: [0, 5],
      pieces: [[[0, 2], [2, 4]], [[2, 1], [4, 3]]],
      open: [[2, 4], [2, 1]],
      dots: [[2, 2]],
    },
    stem: tex`The graph of \(f\) is shown. What is the value of \(\displaystyle\lim_{x\to2^+}f(x)-\lim_{x\to2^-}f(x)\)?`,
    correct: tex`\(-3\)`,
    wrong: [tex`\(-2\)`, tex`\(3\)`, 'The value does not exist.'],
    explanation: tex`The right-hand limit is \(1\) and the left-hand limit is \(4\), so the difference is \(1-4=-3\). Each one-sided limit exists even though the two-sided limit does not.`,
  },

  // --- Level 4 ---
  {
    id: 'gt-4a',
    subtopic: 'u1-graphs-tables',
    level: 4,
    figure: {
      type: 'graph',
      label: 'Graph of f with a break at x = 2',
      x: [0, 5],
      y: [-3, 3],
      pieces: [[[0, 0], [2, -2]], [[2, 2], [4, 1]]],
      open: [[2, -2], [2, 2]],
      dots: [[2, 0]],
    },
    stem: tex`The graph of \(f\) is shown. What is \(\displaystyle\lim_{x\to2}\,[f(x)]^2\)?`,
    correct: tex`\(4\)`,
    wrong: [tex`\(-4\)`, tex`\(0\)`, 'The limit does not exist.'],
    explanation: tex`From the left, \(f(x)\to-2\), so \([f(x)]^2\to4\). From the right, \(f(x)\to2\), so \([f(x)]^2\to4\). The sides agree even though \(\lim f(x)\) does not exist.`,
  },
  {
    id: 'gt-4b',
    subtopic: 'u1-graphs-tables',
    level: 4,
    figure: {
      type: 'table',
      rows: [
        [tex`\(x\)`, -0.01, -0.001, 0.001, 0.01],
        [tex`\(f(x)\)`, 0, 0, 0, 0],
      ],
    },
    stem: tex`Selected values of a function \(f\) are given. Which statement about \(f\) near \(x=0\) is correct?`,
    correct: 'The values suggest that the limit at 0 is 0, but a table alone cannot guarantee it.',
    wrong: [
      'The limit at 0 must be 0, because every value in the table is equal to 0.',
      'The values suggest that the limit at 0 is 0, so the value of f(0) must also be 0.',
      'The limit at 0 cannot exist, because the table does not give a value for f(0).',
    ],
    explanation: tex`A table shows only a few points. A function can equal \(0\) at all of them and still behave differently between them, such as oscillating. It also says nothing certain about \(f(0)\).`,
  },

  // --- Level 5 ---
  {
    id: 'gt-5a',
    subtopic: 'u1-graphs-tables',
    level: 5,
    figure: {
      type: 'graph',
      label: 'Graph of f, an arch with its highest point at x = 1',
      x: [0, 3],
      y: [0, 3],
      curve: { fn: (x) => 2 - (x - 1) ** 2, from: 0, to: 2 },
      dots: [[1, 2]],
    },
    stem: tex`The graph of \(f\) is shown, and \[g(x)=\begin{cases}2x-1, & x<2\\ 7-x, & x\ge 2.\end{cases}\] What is \(\displaystyle\lim_{x\to1}g(f(x))\)?`,
    correct: tex`\(3\)`,
    wrong: [tex`\(4\)`, tex`\(5\)`, 'The limit does not exist.'],
    explanation: tex`As \(x\to1\) from either side, \(f(x)\) approaches \(2\) from below. So \(g\) uses \(2x-1\), and the limit is \(2(2)-1=3\). The value \(g(f(1))=5\) is not the limit.`,
  },
  {
    id: 'gt-5b',
    subtopic: 'u1-graphs-tables',
    level: 5,
    figure: {
      type: 'graph',
      label: 'Graph of f with a break at x = 2',
      x: [0, 5],
      y: [-2, 4],
      pieces: [[[0, 1], [2, -1]], [[2, 3], [4, 2]]],
      open: [[2, -1], [2, 3]],
      dots: [[2, 1]],
    },
    stem: tex`The graph of \(f\) is shown. What is \(\displaystyle\lim_{x\to0^+}\big[f(2-x)+3f(2+x)\big]\)?`,
    correct: tex`\(8\)`,
    wrong: [tex`\(0\)`, tex`\(4\)`, 'The limit does not exist.'],
    explanation: tex`As \(x\to0^+\), \(2-x\) approaches \(2\) from the left, so \(f(2-x)\to-1\). Also \(2+x\) approaches \(2\) from the right, so \(f(2+x)\to3\). The limit is \(-1+3(3)=8\).`,
  },

  // ===== Unit 1: Algebraic limits =====

  // --- Level 1 ---
  {
    id: 'alg-1a',
    subtopic: 'u1-algebraic',
    level: 1,
    stem: tex`\(\displaystyle\lim_{x\to2}\,(3x^2-4x+1)=\)`,
    correct: tex`\(5\)`,
    wrong: [tex`\(4\)`, tex`\(21\)`, tex`\(29\)`],
    explanation: tex`A polynomial is continuous, so substitute: \(3(4)-4(2)+1=5\).`,
  },
  {
    id: 'alg-1b',
    subtopic: 'u1-algebraic',
    level: 1,
    stem: tex`If \(\displaystyle\lim_{x\to5}f(x)=4\) and \(\displaystyle\lim_{x\to5}g(x)=-2\), then \(\displaystyle\lim_{x\to5}\big(3f(x)-[g(x)]^2\big)=\)`,
    correct: tex`\(8\)`,
    wrong: [tex`\(10\)`, tex`\(14\)`, tex`\(16\)`],
    explanation: tex`By the limit laws, the limit is \(3(4)-(-2)^2=12-4=8\).`,
  },

  // --- Level 2 ---
  {
    id: 'alg-2a',
    subtopic: 'u1-algebraic',
    level: 2,
    stem: tex`\(\displaystyle\lim_{x\to3}\frac{x^2-9}{x-3}=\)`,
    correct: tex`\(6\)`,
    wrong: [tex`\(0\)`, tex`\(3\)`, 'The limit does not exist.'],
    explanation: tex`Factor and cancel: \(\dfrac{(x-3)(x+3)}{x-3}=x+3\), which approaches \(6\). The form \(\tfrac00\) means more work is needed, not that the limit fails to exist.`,
  },
  {
    id: 'alg-2b',
    subtopic: 'u1-algebraic',
    level: 2,
    stem: tex`\(\displaystyle\lim_{x\to-2}\frac{x^2+5x+6}{x^2-4}=\)`,
    correct: tex`\(-\dfrac14\)`,
    wrong: [tex`\(\dfrac14\)`, tex`\(1\)`, 'The limit does not exist.'],
    explanation: tex`\(\dfrac{(x+2)(x+3)}{(x+2)(x-2)}=\dfrac{x+3}{x-2}\), which approaches \(\dfrac{1}{-4}\).`,
  },

  // --- Level 3 ---
  {
    id: 'alg-3a',
    subtopic: 'u1-algebraic',
    level: 3,
    stem: tex`\(\displaystyle\lim_{x\to4}\frac{\sqrt{x}-2}{x-4}=\)`,
    correct: tex`\(\dfrac14\)`,
    wrong: [tex`\(0\)`, tex`\(\dfrac12\)`, tex`\(4\)`],
    explanation: tex`Multiply by the conjugate to get \(\dfrac{1}{\sqrt{x}+2}\), which approaches \(\dfrac14\).`,
  },
  {
    id: 'alg-3b',
    subtopic: 'u1-algebraic',
    level: 3,
    stem: tex`\(\displaystyle\lim_{x\to0}\frac{\dfrac{1}{x+3}-\dfrac13}{x}=\)`,
    correct: tex`\(-\dfrac19\)`,
    wrong: [tex`\(0\)`, tex`\(\dfrac19\)`, 'The limit does not exist.'],
    explanation: tex`Combine the fractions: \(\dfrac{3-(x+3)}{3x(x+3)}=\dfrac{-1}{3(x+3)}\), which approaches \(-\dfrac19\).`,
  },

  // --- Level 4 ---
  {
    id: 'alg-4a',
    subtopic: 'u1-algebraic',
    level: 4,
    stem: tex`\(\displaystyle\lim_{x\to2^-}\frac{|x-2|}{x^2-4}=\)`,
    correct: tex`\(-\dfrac14\)`,
    wrong: [tex`\(0\)`, tex`\(\dfrac14\)`, 'The limit does not exist.'],
    explanation: tex`For \(x<2\), \(|x-2|=-(x-2)\). The fraction becomes \(\dfrac{-1}{x+2}\), which approaches \(-\dfrac14\).`,
  },
  {
    id: 'alg-4b',
    subtopic: 'u1-algebraic',
    level: 4,
    stem: tex`\(\displaystyle\lim_{x\to5}\frac{\sqrt{x+4}-3}{x^2-5x}=\)`,
    correct: tex`\(\dfrac{1}{30}\)`,
    wrong: [tex`\(0\)`, tex`\(\dfrac16\)`, tex`\(\dfrac15\)`],
    explanation: tex`Rationalize the numerator and factor \(x^2-5x=x(x-5)\). The result is \(\dfrac{1}{x(\sqrt{x+4}+3)}\), which approaches \(\dfrac{1}{5\cdot6}=\dfrac1{30}\).`,
  },

  // --- Level 5 ---
  {
    id: 'alg-5a',
    subtopic: 'u1-algebraic',
    level: 5,
    stem: tex`For a certain constant \(k\), \(\displaystyle\lim_{x\to2}\frac{x^2+kx+6}{x-2}\) exists. What is the value of the limit?`,
    correct: tex`\(-1\)`,
    wrong: [tex`\(-5\)`, tex`\(0\)`, tex`\(1\)`],
    explanation: tex`The denominator approaches \(0\), so the numerator must too: \(4+2k+6=0\), giving \(k=-5\). Then \(\dfrac{(x-2)(x-3)}{x-2}\to-1\).`,
  },
  {
    id: 'alg-5b',
    subtopic: 'u1-algebraic',
    level: 5,
    stem: tex`\(\displaystyle\lim_{x\to1}\frac{x^3-1}{\sqrt{x}-1}=\)`,
    correct: tex`\(6\)`,
    wrong: [tex`\(\dfrac32\)`, tex`\(2\)`, tex`\(3\)`],
    explanation: tex`Factor \(x^3-1=(x-1)(x^2+x+1)\) and use \(x-1=(\sqrt{x}-1)(\sqrt{x}+1)\). After canceling, \((\sqrt{x}+1)(x^2+x+1)\to2\cdot3=6\).`,
  },

  // ===== Unit 1: Squeeze theorem and trig limits =====

  // --- Level 1 ---
  {
    id: 'sq-1a',
    subtopic: 'u1-squeeze-trig',
    level: 1,
    stem: tex`\(\displaystyle\lim_{x\to0}\frac{\sin x}{x}=\)`,
    correct: tex`\(1\)`,
    wrong: [tex`\(-1\)`, tex`\(0\)`, 'The limit does not exist.'],
    explanation: tex`This is a standard limit, proved with the squeeze theorem: \(\dfrac{\sin x}{x}\to1\) as \(x\to0\), with \(x\) in radians.`,
  },
  {
    id: 'sq-1b',
    subtopic: 'u1-squeeze-trig',
    level: 1,
    stem: tex`Suppose \(4-x^2\le f(x)\le 4+x^2\) for all \(x\). What is \(\displaystyle\lim_{x\to0}f(x)\)?`,
    correct: tex`\(4\)`,
    wrong: [tex`\(0\)`, tex`\(8\)`, 'It cannot be determined.'],
    explanation: tex`Both bounds approach \(4\) as \(x\to0\), so by the squeeze theorem \(f(x)\to4\).`,
  },

  // --- Level 2 ---
  {
    id: 'sq-2a',
    subtopic: 'u1-squeeze-trig',
    level: 2,
    stem: tex`\(\displaystyle\lim_{x\to0}\frac{\sin(5x)}{x}=\)`,
    correct: tex`\(5\)`,
    wrong: [tex`\(0\)`, tex`\(\dfrac15\)`, tex`\(1\)`],
    explanation: tex`Write it as \(5\cdot\dfrac{\sin(5x)}{5x}\). The fraction approaches \(1\), so the limit is \(5\).`,
  },
  {
    id: 'sq-2b',
    subtopic: 'u1-squeeze-trig',
    level: 2,
    stem: tex`\(\displaystyle\lim_{x\to0}\frac{1-\cos x}{x}=\)`,
    correct: tex`\(0\)`,
    wrong: [tex`\(\dfrac12\)`, tex`\(1\)`, 'The limit does not exist.'],
    explanation: tex`Multiply by \(\dfrac{1+\cos x}{1+\cos x}\) to get \(\dfrac{\sin x}{x}\cdot\dfrac{\sin x}{1+\cos x}\), which approaches \(1\cdot0=0\).`,
  },

  // --- Level 3 ---
  {
    id: 'sq-3a',
    subtopic: 'u1-squeeze-trig',
    level: 3,
    stem: tex`\(\displaystyle\lim_{x\to0}\frac{\sin(3x)}{\sin(7x)}=\)`,
    correct: tex`\(\dfrac37\)`,
    wrong: [tex`\(0\)`, tex`\(1\)`, tex`\(\dfrac73\)`],
    explanation: tex`Rewrite as \(\dfrac37\cdot\dfrac{\sin(3x)}{3x}\cdot\dfrac{7x}{\sin(7x)}\). Each fraction involving sine approaches \(1\).`,
  },
  {
    id: 'sq-3b',
    subtopic: 'u1-squeeze-trig',
    level: 3,
    stem: tex`Suppose \(4x-4\le f(x)\le x^2\) for all \(x\ge0\). What is \(\displaystyle\lim_{x\to2}f(x)\)?`,
    correct: tex`\(4\)`,
    wrong: [tex`\(0\)`, tex`\(2\)`, 'It cannot be determined.'],
    explanation: tex`At \(x=2\), both \(4x-4\) and \(x^2\) approach \(4\). The squeeze theorem gives \(f(x)\to4\).`,
  },

  // --- Level 4 ---
  {
    id: 'sq-4a',
    subtopic: 'u1-squeeze-trig',
    level: 4,
    stem: tex`\(\displaystyle\lim_{x\to0}\frac{\sin^2(3x)}{2x^2}=\)`,
    correct: tex`\(\dfrac92\)`,
    wrong: [tex`\(\dfrac12\)`, tex`\(\dfrac32\)`, tex`\(9\)`],
    explanation: tex`The expression is \(\dfrac12\left(\dfrac{\sin(3x)}{x}\right)^2\), which approaches \(\dfrac12\cdot3^2=\dfrac92\).`,
  },
  {
    id: 'sq-4b',
    subtopic: 'u1-squeeze-trig',
    level: 4,
    stem: tex`\(\displaystyle\lim_{x\to0}x^2\sin\!\left(\frac1x\right)=\)`,
    correct: tex`\(0\)`,
    wrong: [tex`\(-1\)`, tex`\(1\)`, 'The limit does not exist.'],
    explanation: tex`Since \(-1\le\sin(1/x)\le1\), we have \(-x^2\le x^2\sin(1/x)\le x^2\). Both bounds approach \(0\). The oscillation of \(\sin(1/x)\) is squeezed away.`,
  },

  // --- Level 5 ---
  {
    id: 'sq-5a',
    subtopic: 'u1-squeeze-trig',
    level: 5,
    stem: tex`\(\displaystyle\lim_{x\to0}\frac{1-\cos x}{x^2}=\)`,
    correct: tex`\(\dfrac12\)`,
    wrong: [tex`\(0\)`, tex`\(1\)`, 'The limit does not exist.'],
    explanation: tex`Multiply by the conjugate: \(\dfrac{\sin^2x}{x^2(1+\cos x)}\), which approaches \(1\cdot\dfrac12\).`,
  },
  {
    id: 'sq-5b',
    subtopic: 'u1-squeeze-trig',
    level: 5,
    stem: tex`\(\displaystyle\lim_{x\to0}\frac{1-\cos(2x)}{x\sin x}=\)`,
    correct: tex`\(2\)`,
    wrong: [tex`\(0\)`, tex`\(1\)`, tex`\(4\)`],
    explanation: tex`Use \(1-\cos(2x)=2\sin^2x\). The expression becomes \(\dfrac{2\sin x}{x}\), which approaches \(2\).`,
  },

  // ===== Unit 1: Continuity =====

  // --- Level 1 ---
  {
    id: 'con-1a',
    subtopic: 'u1-continuity',
    level: 1,
    stem: tex`Which function is NOT continuous at \(x=2\)?`,
    correct: tex`\(f(x)=\dfrac{1}{x-2}\)`,
    wrong: [tex`\(f(x)=(x-2)^2\)`, tex`\(f(x)=|x-2|\)`, tex`\(f(x)=\sqrt{x+2}\)`],
    explanation: tex`\(\dfrac{1}{x-2}\) is not defined at \(x=2\). The other three are defined there and their limits equal their values.`,
  },
  {
    id: 'con-1b',
    subtopic: 'u1-continuity',
    level: 1,
    figure: {
      type: 'graph',
      label: 'Graph of f',
      x: [0, 6],
      y: [0, 5],
      pieces: [[[0, 1], [3, 4]], [[3, 1], [5, 3]]],
      open: [[1, 2], [3, 1]],
      dots: [[1, 4], [3, 4]],
    },
    stem: tex`The graph of \(f\) is shown. At which value of \(x\) does \(f\) have a jump discontinuity?`,
    correct: tex`\(x=3\)`,
    wrong: [tex`\(x=1\)`, tex`\(x=2\)`, tex`\(x=4\)`],
    explanation: tex`At \(x=3\) the left-hand and right-hand limits are different finite numbers. The break at \(x=1\) is removable, since both sides approach the same value.`,
  },

  // --- Level 2 ---
  {
    id: 'con-2a',
    subtopic: 'u1-continuity',
    level: 2,
    stem: tex`Let \[f(x)=\begin{cases}\dfrac{x^2-1}{x-1}, & x\ne1\\ k, & x=1.\end{cases}\] For what value of \(k\) is \(f\) continuous at \(x=1\)?`,
    correct: tex`\(2\)`,
    wrong: [tex`\(-1\)`, tex`\(0\)`, tex`\(1\)`],
    explanation: tex`Continuity requires \(k=\displaystyle\lim_{x\to1}\dfrac{x^2-1}{x-1}=\lim_{x\to1}(x+1)=2\).`,
  },
  {
    id: 'con-2b',
    subtopic: 'u1-continuity',
    level: 2,
    stem: tex`What kind of behavior does \(f(x)=\dfrac{x-3}{x^2-9}\) have at \(x=3\)?`,
    correct: 'A removable discontinuity',
    wrong: ['A jump discontinuity', 'A discontinuity with a vertical asymptote', 'It is continuous there.'],
    explanation: tex`For \(x\ne3\), \(f(x)=\dfrac{1}{x+3}\), so the limit at \(3\) exists and equals \(\dfrac16\). But \(f(3)\) is undefined, so the discontinuity is removable.`,
  },

  // --- Level 3 ---
  {
    id: 'con-3a',
    subtopic: 'u1-continuity',
    level: 3,
    stem: tex`Let \[f(x)=\begin{cases}kx+1, & x\le3\\ x^2-2, & x>3.\end{cases}\] For what value of \(k\) is \(f\) continuous at \(x=3\)?`,
    correct: tex`\(2\)`,
    wrong: [tex`\(\dfrac73\)`, tex`\(\dfrac83\)`, tex`\(6\)`],
    explanation: tex`The two pieces must agree at \(x=3\): \(3k+1=9-2=7\), so \(k=2\).`,
  },
  {
    id: 'con-3b',
    subtopic: 'u1-continuity',
    level: 3,
    stem: tex`Which describes the discontinuities of \(f(x)=\dfrac{x+1}{x^2-2x-3}\)?`,
    correct: tex`Removable at \(x=-1\), vertical asymptote at \(x=3\)`,
    wrong: [
      tex`Vertical asymptote at \(x=-1\), removable at \(x=3\)`,
      tex`Vertical asymptotes at both \(x=-1\) and \(x=3\)`,
      tex`Removable at both \(x=-1\) and \(x=3\)`,
    ],
    explanation: tex`\(x^2-2x-3=(x-3)(x+1)\). The factor \(x+1\) cancels, leaving a removable discontinuity at \(-1\). The factor \(x-3\) remains, so there is a vertical asymptote at \(3\).`,
  },

  // --- Level 4 ---
  {
    id: 'con-4a',
    subtopic: 'u1-continuity',
    level: 4,
    stem: tex`The function \[f(x)=\begin{cases}x+a, & x<1\\ x^2+b, & 1\le x<2\\ 10-x, & x\ge2\end{cases}\] is continuous for all \(x\). What is \(a+b\)?`,
    correct: tex`\(8\)`,
    wrong: [tex`\(4\)`, tex`\(5\)`, tex`\(12\)`],
    explanation: tex`At \(x=2\): \(4+b=8\), so \(b=4\). At \(x=1\): \(1+a=1+b\), so \(a=4\). Then \(a+b=8\).`,
  },
  {
    id: 'con-4b',
    subtopic: 'u1-continuity',
    level: 4,
    stem: tex`Let \[f(x)=\begin{cases}\dfrac{\sqrt{2x+5}-3}{x-2}, & x\ne2\\ k, & x=2.\end{cases}\] For what value of \(k\) is \(f\) continuous at \(x=2\)?`,
    correct: tex`\(\dfrac13\)`,
    wrong: [tex`\(0\)`, tex`\(\dfrac16\)`, tex`\(1\)`],
    explanation: tex`Rationalizing gives \(\dfrac{2x-4}{(x-2)(\sqrt{2x+5}+3)}=\dfrac{2}{\sqrt{2x+5}+3}\), which approaches \(\dfrac26=\dfrac13\).`,
  },

  // --- Level 5 ---
  {
    id: 'con-5a',
    subtopic: 'u1-continuity',
    level: 5,
    stem: tex`For which values of \(k\) is \(f(x)=\dfrac{1}{x^2-4x+k}\) continuous for all real numbers \(x\)?`,
    correct: tex`\(k>4\)`,
    wrong: [tex`\(k<4\)`, tex`\(k=4\)`, tex`\(k\ge4\)`],
    explanation: tex`The denominator can never be \(0\). Since \(x^2-4x+k=(x-2)^2+(k-4)\), that happens exactly when \(k>4\). At \(k=4\) the denominator is \(0\) at \(x=2\).`,
  },
  {
    id: 'con-5b',
    subtopic: 'u1-continuity',
    level: 5,
    stem: tex`Let \[f(x)=\begin{cases}\dfrac{x^2+ax+b}{x-1}, & x\ne1\\ 5, & x=1.\end{cases}\] If \(f\) is continuous at \(x=1\), what is \(b\)?`,
    correct: tex`\(-4\)`,
    wrong: [tex`\(-3\)`, tex`\(3\)`, tex`\(4\)`],
    explanation: tex`The numerator must be \(0\) at \(x=1\): \(1+a+b=0\). Then it factors as \((x-1)(x-b)\), whose quotient approaches \(1-b\). Setting \(1-b=5\) gives \(b=-4\).`,
  },

  // ===== Unit 1: Asymptotes and limits at infinity =====

  // --- Level 1 ---
  {
    id: 'asy-1a',
    subtopic: 'u1-asymptotes',
    level: 1,
    stem: tex`\(\displaystyle\lim_{x\to\infty}\frac{3x^2+1}{x^2-4}=\)`,
    correct: tex`\(3\)`,
    wrong: [tex`\(-\dfrac14\)`, tex`\(0\)`, tex`\(1\)`],
    explanation: tex`The degrees are equal, so the limit is the ratio of the leading coefficients, \(\dfrac31=3\).`,
  },
  {
    id: 'asy-1b',
    subtopic: 'u1-asymptotes',
    level: 1,
    stem: tex`Which line is a vertical asymptote of \(f(x)=\dfrac{5}{x-4}\)?`,
    correct: tex`\(x=4\)`,
    wrong: [tex`\(x=-4\)`, tex`\(x=0\)`, tex`\(x=5\)`],
    explanation: tex`The denominator is \(0\) at \(x=4\) while the numerator is not, so \(|f(x)|\) grows without bound there.`,
  },

  // --- Level 2 ---
  {
    id: 'asy-2a',
    subtopic: 'u1-asymptotes',
    level: 2,
    stem: tex`Which line is the horizontal asymptote of \(f(x)=\dfrac{2x+1}{5x-3}\)?`,
    correct: tex`\(y=\dfrac25\)`,
    wrong: [tex`\(y=-\dfrac13\)`, tex`\(y=0\)`, tex`\(y=\dfrac35\)`],
    explanation: tex`As \(x\to\pm\infty\), \(f(x)\to\dfrac25\), the ratio of the leading coefficients. The number \(\dfrac35\) locates the vertical asymptote \(x=\dfrac35\).`,
  },
  {
    id: 'asy-2b',
    subtopic: 'u1-asymptotes',
    level: 2,
    stem: tex`\(\displaystyle\lim_{x\to2^+}\frac{1}{2-x}=\)`,
    correct: tex`\(-\infty\)`,
    wrong: [tex`\(\infty\)`, tex`\(-1\)`, tex`\(0\)`],
    explanation: tex`For \(x\) slightly greater than \(2\), \(2-x\) is a small negative number, so the quotient is large and negative.`,
  },

  // --- Level 3 ---
  {
    id: 'asy-3a',
    subtopic: 'u1-asymptotes',
    level: 3,
    stem: tex`\(\displaystyle\lim_{x\to\infty}\frac{4x+7}{x^2+1}=\)`,
    correct: tex`\(0\)`,
    wrong: [tex`\(4\)`, tex`\(7\)`, tex`\(\infty\)`],
    explanation: tex`The denominator has the higher degree, so it grows much faster than the numerator and the quotient approaches \(0\).`,
  },
  {
    id: 'asy-3b',
    subtopic: 'u1-asymptotes',
    level: 3,
    stem: tex`What are all the vertical asymptotes of \(f(x)=\dfrac{x-2}{x^2-5x+6}\)?`,
    correct: tex`\(x=3\) only`,
    wrong: [tex`\(x=2\) only`, tex`\(x=2\) and \(x=3\)`, 'There are none.'],
    explanation: tex`\(x^2-5x+6=(x-2)(x-3)\). The factor \(x-2\) cancels, which leaves a hole at \(x=2\), not an asymptote.`,
  },

  // --- Level 4 ---
  {
    id: 'asy-4a',
    subtopic: 'u1-asymptotes',
    level: 4,
    stem: tex`\(\displaystyle\lim_{x\to-\infty}\frac{\sqrt{9x^2+4}}{x+1}=\)`,
    correct: tex`\(-3\)`,
    wrong: [tex`\(-9\)`, tex`\(0\)`, tex`\(3\)`],
    explanation: tex`For large negative \(x\), \(\sqrt{9x^2+4}\approx3|x|=-3x\). So the quotient approaches \(\dfrac{-3x}{x}=-3\).`,
  },
  {
    id: 'asy-4b',
    subtopic: 'u1-asymptotes',
    level: 4,
    stem: tex`What are all the horizontal asymptotes of \(f(x)=\dfrac{2e^x+1}{e^x-3}\)?`,
    correct: tex`\(y=2\) and \(y=-\dfrac13\)`,
    wrong: [tex`\(y=2\) only`, tex`\(y=2\) and \(y=\dfrac13\)`, tex`\(y=2\) and \(y=0\)`],
    explanation: tex`As \(x\to\infty\), \(f(x)\to2\). As \(x\to-\infty\), \(e^x\to0\), so \(f(x)\to\dfrac{1}{-3}\). Check both ends separately.`,
  },

  // --- Level 5 ---
  {
    id: 'asy-5a',
    subtopic: 'u1-asymptotes',
    level: 5,
    stem: tex`\(\displaystyle\lim_{x\to\infty}\left(\sqrt{x^2+6x}-x\right)=\)`,
    correct: tex`\(3\)`,
    wrong: [tex`\(0\)`, tex`\(6\)`, tex`\(\infty\)`],
    explanation: tex`Multiply by the conjugate to get \(\dfrac{6x}{\sqrt{x^2+6x}+x}\). Dividing by \(x\) shows it approaches \(\dfrac{6}{1+1}=3\).`,
  },
  {
    id: 'asy-5b',
    subtopic: 'u1-asymptotes',
    level: 5,
    stem: tex`What are all the horizontal asymptotes of \(f(x)=\dfrac{5x-2}{\sqrt{x^2+1}}\)?`,
    correct: tex`\(y=5\) and \(y=-5\)`,
    wrong: [tex`\(y=5\) only`, tex`\(y=-2\) and \(y=2\)`, tex`\(y=0\) only`],
    explanation: tex`\(\sqrt{x^2+1}\) behaves like \(|x|\). So \(f(x)\to5\) as \(x\to\infty\) and \(f(x)\to-5\) as \(x\to-\infty\).`,
  },

  // ===== Unit 1: Intermediate Value Theorem =====

  // --- Level 1 ---
  {
    id: 'ivt-1a',
    subtopic: 'u1-ivt',
    level: 1,
    stem: tex`The function \(f\) is continuous on \([1,5]\), with \(f(1)=-2\) and \(f(5)=7\). Which statement must be true?`,
    correct: tex`\(f(c)=0\) for some \(c\) in \((1,5)\)`,
    wrong: [
      tex`\(f(c)=8\) for some \(c\) in \((1,5)\)`,
      tex`\(f\) is increasing on \([1,5]\)`,
      tex`\(f(3)=\dfrac52\)`,
    ],
    explanation: tex`Since \(0\) is between \(-2\) and \(7\), the Intermediate Value Theorem guarantees a point where \(f(c)=0\). It says nothing about where that point is or how \(f\) behaves in between.`,
  },
  {
    id: 'ivt-1b',
    subtopic: 'u1-ivt',
    level: 1,
    stem: tex`The function \(g\) is continuous, with \(g(0)=3\) and \(g(4)=11\). Which value is \(g\) guaranteed to take somewhere on \((0,4)\)?`,
    correct: tex`\(7\)`,
    wrong: [tex`\(0\)`, tex`\(2\)`, tex`\(12\)`],
    explanation: tex`The theorem guarantees every value between \(g(0)=3\) and \(g(4)=11\). Only \(7\) lies in that range.`,
  },

  // --- Level 2 ---
  {
    id: 'ivt-2a',
    subtopic: 'u1-ivt',
    level: 2,
    figure: {
      type: 'table',
      rows: [
        [tex`\(x\)`, 0, 2, 4, 6],
        [tex`\(f(x)\)`, 5, -1, 3, 8],
      ],
    },
    stem: tex`The function \(f\) is continuous on \([0,6]\). Based on the table, what is the minimum number of zeros \(f\) must have on \([0,6]\)?`,
    correct: tex`\(2\)`,
    wrong: [tex`\(0\)`, tex`\(1\)`, tex`\(3\)`],
    explanation: tex`\(f\) changes sign between \(x=0\) and \(x=2\), and again between \(x=2\) and \(x=4\). No sign change is shown between \(4\) and \(6\).`,
  },
  {
    id: 'ivt-2b',
    subtopic: 'u1-ivt',
    level: 2,
    stem: tex`Let \(f(x)=\dfrac1x\). Then \(f(-1)=-1\) and \(f(1)=1\), but \(f(x)\) is never \(0\). Why does this not contradict the Intermediate Value Theorem?`,
    correct: tex`\(f\) is not continuous on \([-1,1]\).`,
    wrong: [
      tex`\(f(-1)\) and \(f(1)\) have opposite signs.`,
      'The theorem applies only to polynomials.',
      'The theorem applies only to increasing functions.',
    ],
    explanation: tex`The theorem requires continuity on the whole closed interval. \(\dfrac1x\) is undefined at \(0\), so the theorem does not apply.`,
  },

  // --- Level 3 ---
  {
    id: 'ivt-3a',
    subtopic: 'u1-ivt',
    level: 3,
    stem: tex`On which interval does the Intermediate Value Theorem guarantee a solution of \(x^3-x-4=0\)?`,
    correct: tex`\([1,2]\)`,
    wrong: [tex`\([-1,0]\)`, tex`\([0,1]\)`, tex`\([2,3]\)`],
    explanation: tex`With \(p(x)=x^3-x-4\), \(p(1)=-4\) and \(p(2)=2\) have opposite signs. On the other intervals \(p\) has the same sign at both ends.`,
  },
  {
    id: 'ivt-3b',
    subtopic: 'u1-ivt',
    level: 3,
    figure: {
      type: 'table',
      rows: [
        [tex`\(x\)`, 1, 3, 5, 7],
        [tex`\(f(x)\)`, 2, 9, 4, 6],
      ],
    },
    stem: tex`The function \(f\) is continuous on \([1,7]\). What is the minimum number of solutions the equation \(f(x)=5\) must have on \([1,7]\)?`,
    correct: tex`\(3\)`,
    wrong: [tex`\(0\)`, tex`\(1\)`, tex`\(2\)`],
    explanation: tex`The value \(5\) lies between consecutive table values three times: between \(2\) and \(9\), between \(9\) and \(4\), and between \(4\) and \(6\).`,
  },

  // --- Level 4 ---
  {
    id: 'ivt-4a',
    subtopic: 'u1-ivt',
    level: 4,
    stem: tex`The function \(f\) is continuous on \([0,2]\), with \(f(0)=1\), \(f(1)=k\) and \(f(2)=2\). For which value of \(k\) must the equation \(f(x)=\dfrac12\) have at least two solutions on \([0,2]\)?`,
    correct: tex`\(0\)`,
    wrong: [tex`\(\dfrac12\)`, tex`\(1\)`, tex`\(3\)`],
    explanation: tex`With \(k=0\), \(f\) must pass through \(\dfrac12\) once between \(0\) and \(1\) and again between \(1\) and \(2\). With \(k=\dfrac12\), only the single solution \(x=1\) is guaranteed.`,
  },
  {
    id: 'ivt-4b',
    subtopic: 'u1-ivt',
    level: 4,
    stem: tex`The functions \(f\) and \(g\) are continuous on \([1,4]\), with \(f(1)=2\), \(f(4)=9\), \(g(1)=6\) and \(g(4)=3\). Which statement must be true?`,
    correct: tex`\(f(c)=g(c)\) for some \(c\) in \((1,4)\)`,
    wrong: [
      tex`\(f(c)=0\) for some \(c\) in \((1,4)\)`,
      tex`\(f(c)+g(c)=0\) for some \(c\) in \((1,4)\)`,
      tex`\(g\) is decreasing on \([1,4]\)`,
    ],
    explanation: tex`Let \(h=f-g\). Then \(h(1)=-4\) and \(h(4)=6\), and \(h\) is continuous, so \(h(c)=0\) for some \(c\).`,
  },

  // --- Level 5 ---
  {
    id: 'ivt-5a',
    subtopic: 'u1-ivt',
    level: 5,
    stem: tex`The function \(f\) is continuous on \([0,10]\), with \(f(0)=4\) and \(f(10)=7\). Which statement must be true for some \(c\) in \((0,10)\)?`,
    correct: tex`\(f(c)=c\)`,
    wrong: [tex`\(f(c)=0\)`, tex`\(f(c)=-c\)`, tex`\(f(c)=\dfrac{c}{2}\)`],
    explanation: tex`Let \(h(x)=f(x)-x\). Then \(h(0)=4>0\) and \(h(10)=-3<0\), so \(h(c)=0\) for some \(c\). The other statements can all fail, for example when \(f\) is the line from \((0,4)\) to \((10,7)\).`,
  },
  {
    id: 'ivt-5b',
    subtopic: 'u1-ivt',
    level: 5,
    figure: {
      type: 'table',
      rows: [
        [tex`\(x\)`, 1, 3, 6],
        [tex`\(f(x)\)`, -3, 2, -1],
      ],
    },
    stem: tex`The function \(f\) is continuous on \([1,6]\), and \(g(x)=[f(x)]^2\). What is the minimum number of solutions the equation \(g(x)=\dfrac14\) must have on \([1,6]\)?`,
    correct: tex`\(4\)`,
    wrong: [tex`\(0\)`, tex`\(2\)`, tex`\(3\)`],
    explanation: tex`\(g(x)=\dfrac14\) means \(f(x)=\pm\dfrac12\). Going from \(-3\) up to \(2\), \(f\) passes through both values, and going from \(2\) down to \(-1\), it passes through both again.`,
  },

  // ===== Unit 2: Average and instantaneous rates of change =====

  // --- Level 1 ---
  {
    id: 'rates-1a',
    subtopic: 'u2-rates',
    level: 1,
    stem: tex`What is the average rate of change of \(f(x)=x^2+3x\) over the interval \([1,4]\)?`,
    correct: tex`\(8\)`,
    wrong: [tex`\(11\)`, tex`\(16\)`, tex`\(24\)`],
    explanation: tex`Average rate of change is \(\dfrac{f(4)-f(1)}{4-1}=\dfrac{28-4}{3}=8\). It is the change in \(f\) divided by the change in \(x\), not the average of the two function values.`,
  },
  {
    id: 'rates-1b',
    subtopic: 'u2-rates',
    level: 1,
    figure: {
      type: 'table',
      rows: [
        [tex`\(t\) (minutes)`, 0, 2, 5, 9],
        [tex`\(W(t)\) (gallons)`, 10, 18, 33, 46],
      ],
    },
    stem: tex`The table gives selected values of \(W(t)\), the amount of water in a tank at time \(t\). What is the average rate of change of \(W\) over the interval \(2\le t\le 9\)?`,
    correct: '4 gallons per minute',
    wrong: ['14 gallons per minute', '28 gallons per minute', '32 gallons per minute'],
    explanation: tex`\(\dfrac{W(9)-W(2)}{9-2}=\dfrac{46-18}{7}=4\) gallons per minute. Divide by the length of the time interval (7), not by the number of subintervals.`,
  },

  // --- Level 2 ---
  {
    id: 'rates-2a',
    subtopic: 'u2-rates',
    level: 2,
    figure: {
      type: 'graph',
      label: 'Graph of f with a dashed tangent line at x = 1',
      x: [0, 6],
      y: [0, 7],
      curve: { fn: (x) => 5 - (x - 3) ** 2 / 2, from: 0, to: 6 },
      tangent: [[0, 1], [3, 7]],
      dots: [[1, 3]],
    },
    stem: tex`The graph of \(f\) is shown. The dashed line is tangent to the graph at \(x=1\). What is the instantaneous rate of change of \(f\) at \(x=1\)?`,
    correct: tex`\(2\)`,
    wrong: [tex`\(-2\)`, tex`\(\dfrac{1}{2}\)`, tex`\(3\)`],
    explanation: tex`The instantaneous rate of change is the slope of the tangent line. The line passes through \((0,1)\) and \((1,3)\), so its slope is \(\dfrac{3-1}{1-0}=2\). The value \(3\) is \(f(1)\), not the rate of change.`,
  },
  {
    id: 'rates-2b',
    subtopic: 'u2-rates',
    level: 2,
    figure: {
      type: 'table',
      rows: [
        [tex`\(t\) (minutes)`, 1, 3, 7, 8],
        [tex`\(H(t)\) (°C)`, 24, 30, 38, 41],
      ],
    },
    stem: tex`The temperature of a liquid is modeled by a differentiable function \(H\). Based on the table, which of the following is the best estimate of \(H'(5)\)?`,
    correct: '2 °C per minute',
    wrong: ['0.5 °C per minute', '8 °C per minute', '34 °C per minute'],
    explanation: tex`Use the closest data on each side of \(t=5\): \(H'(5)\approx\dfrac{H(7)-H(3)}{7-3}=\dfrac{38-30}{4}=2\) °C per minute.`,
  },

  // --- Level 3 ---
  {
    id: 'rates-3a',
    subtopic: 'u2-rates',
    level: 3,
    stem: tex`For every \(h\ne 0\), the average rate of change of a function \(f\) on the interval with endpoints \(2\) and \(2+h\) is \(7-3h+h^2\). What is the instantaneous rate of change of \(f\) at \(x=2\)?`,
    correct: tex`\(7\)`,
    wrong: [tex`\(-3\)`, tex`\(5\)`, 'It cannot be determined without a formula for f.'],
    explanation: tex`The instantaneous rate of change is the limit of the average rates as the interval shrinks: \(\displaystyle\lim_{h\to 0}\,(7-3h+h^2)=7\). No formula for \(f\) is needed.`,
  },
  {
    id: 'rates-3b',
    subtopic: 'u2-rates',
    level: 3,
    figure: {
      type: 'graph',
      label: 'Graph of f made of line segments',
      x: [0, 7],
      y: [0, 9],
      segments: [[0, 1], [1, 4], [3, 6], [4, 3], [6, 8]],
      dots: [[0, 1], [1, 4], [3, 6], [4, 3], [6, 8]],
    },
    stem: tex`The graph of \(f\), made of line segments, is shown. For which value of \(b\) is the average rate of change of \(f\) over \([0,b]\) equal to \(\dfrac{1}{2}\)?`,
    correct: tex`\(4\)`,
    wrong: [tex`\(1\)`, tex`\(3\)`, tex`\(6\)`],
    explanation: tex`Since \(f(0)=1\) and \(f(4)=3\), the average rate of change over \([0,4]\) is \(\dfrac{3-1}{4}=\dfrac12\). The other intervals give \(3\) for \(b=1\), \(\dfrac53\) for \(b=3\), and \(\dfrac76\) for \(b=6\).`,
  },

  // --- Level 4 ---
  {
    id: 'rates-4a',
    subtopic: 'u2-rates',
    level: 4,
    figure: {
      type: 'table',
      rows: [
        [tex`\(t\) (minutes)`, 2, 5, 7, 10],
        [tex`\(V(t)\) (liters)`, 80, 68, 62, 56],
      ],
    },
    stem: tex`The volume of water in a tank is modeled by a differentiable function \(V\). Which statement best interprets the estimate of \(V'(6)\) obtained from the table?`,
    correct: 'At t = 6 minutes, the volume of water is decreasing at about 3 liters per minute.',
    wrong: [
      'At t = 6 minutes, the volume of water is decreasing at about 6 liters per minute.',
      'From t = 0 to t = 6 minutes, the volume of water decreases by about 3 liters.',
      'At t = 6 minutes, the rate of change of the volume is decreasing at about 3 liters per minute per minute.',
    ],
    explanation: tex`\(V'(6)\approx\dfrac{V(7)-V(5)}{7-5}=\dfrac{62-68}{2}=-3\). The derivative \(V'(6)\) is the rate at which the volume itself is changing at the instant \(t=6\), in liters per minute, and the negative sign means the volume is decreasing.`,
  },
  {
    id: 'rates-4b',
    subtopic: 'u2-rates',
    level: 4,
    figure: {
      type: 'graph',
      label: 'Graph of f, a curve that rises and then falls',
      x: [0, 7],
      y: [0, 7],
      curve: { fn: (x) => -0.4 * x * x + 2.8 * x + 1, from: 0, to: 7 },
      dots: [[1, 3.4], [5, 5]],
    },
    stem: tex`The graph of \(f\) is shown. Let \(A\) be the average rate of change of \(f\) over \([1,5]\). Which of the following is true?`,
    correct: tex`\(f'(5)<A<f'(1)\)`,
    wrong: [tex`\(f'(1)<A<f'(5)\)`, tex`\(A<f'(5)<f'(1)\)`, tex`\(f'(5)<f'(1)<A\)`],
    explanation: tex`\(A\) is the slope of the secant line through the points at \(x=1\) and \(x=5\), which is small and positive. The curve rises more steeply than that at \(x=1\), and it is falling at \(x=5\), so \(f'(5)<0<A<f'(1)\).`,
  },

  // --- Level 5 ---
  {
    id: 'rates-5a',
    subtopic: 'u2-rates',
    level: 5,
    stem: tex`The average rate of change of a function \(f\) over \([0,4]\) is \(3\), and its average rate of change over \([0,10]\) is \(6\). What is the average rate of change of \(f\) over \([4,10]\)?`,
    correct: tex`\(8\)`,
    wrong: [tex`\(3\)`, tex`\(\dfrac{9}{2}\)`, tex`\(9\)`],
    explanation: tex`Turn the rates into changes: \(f(4)-f(0)=3\cdot4=12\) and \(f(10)-f(0)=6\cdot10=60\). So \(f(10)-f(4)=48\), and \(\dfrac{48}{10-4}=8\). Average rates over intervals of different lengths cannot simply be added, subtracted, or averaged.`,
  },
  {
    id: 'rates-5b',
    subtopic: 'u2-rates',
    level: 5,
    stem: tex`For every real number \(a\) and every \(h\ne 0\), the average rate of change of \(f\) on the interval with endpoints \(a\) and \(a+h\) is \(6a+3h-2\). At what value of \(x\) is the instantaneous rate of change of \(f\) equal to \(10\)?`,
    correct: tex`\(2\)`,
    wrong: [tex`\(\dfrac{3}{2}\)`, tex`\(\dfrac{5}{3}\)`, tex`\(58\)`],
    explanation: tex`The instantaneous rate of change at \(x=a\) is \(\displaystyle\lim_{h\to0}\,(6a+3h-2)=6a-2\). Setting \(6a-2=10\) gives \(a=2\).`,
  },

  // ===== Unit 2: Definition of the derivative =====

  // --- Level 1 ---
  {
    id: 'def-1a',
    subtopic: 'u2-definition',
    level: 1,
    stem: tex`For a differentiable function \(f\), what does \(\displaystyle\lim_{h\to0}\frac{f(3+h)-f(3)}{h}\) represent?`,
    correct: tex`\(f'(3)\)`,
    wrong: [tex`\(f(3)\)`, tex`\(f'(h)\)`, tex`The average rate of change of \(f\) over \([0,3]\)`],
    explanation: tex`This is the limit definition of the derivative of \(f\) at \(x=3\).`,
  },
  {
    id: 'def-1b',
    subtopic: 'u2-definition',
    level: 1,
    stem: tex`Which limit equals \(f'(2)\) for \(f(x)=x^2\)?`,
    correct: tex`\(\displaystyle\lim_{h\to0}\frac{(2+h)^2-4}{h}\)`,
    wrong: [
      tex`\(\displaystyle\lim_{h\to0}\frac{(2+h)^2-2}{h}\)`,
      tex`\(\displaystyle\lim_{h\to2}\frac{(2+h)^2-4}{h}\)`,
      tex`\(\displaystyle\lim_{x\to0}\frac{x^2-4}{x-2}\)`,
    ],
    explanation: tex`The definition is \(\displaystyle\lim_{h\to0}\frac{f(2+h)-f(2)}{h}\), and \(f(2)=4\).`,
  },

  // --- Level 2 ---
  {
    id: 'def-2a',
    subtopic: 'u2-definition',
    level: 2,
    stem: tex`\(\displaystyle\lim_{h\to0}\frac{(5+h)^2-25}{h}=\)`,
    correct: tex`\(10\)`,
    wrong: [tex`\(0\)`, tex`\(5\)`, tex`\(25\)`],
    explanation: tex`Expand: \(\dfrac{10h+h^2}{h}=10+h\), which approaches \(10\). This is the derivative of \(x^2\) at \(x=5\).`,
  },
  {
    id: 'def-2b',
    subtopic: 'u2-definition',
    level: 2,
    stem: tex`\(\displaystyle\lim_{h\to0}\frac{\sqrt{9+h}-3}{h}\) is the derivative of which function at which point?`,
    correct: tex`\(f(x)=\sqrt{x}\) at \(x=9\)`,
    wrong: [tex`\(f(x)=\sqrt{x}\) at \(x=3\)`, tex`\(f(x)=\sqrt{x+9}\) at \(x=9\)`, tex`\(f(x)=x^2\) at \(x=3\)`],
    explanation: tex`Match \(\dfrac{f(a+h)-f(a)}{h}\): here \(a=9\), \(f(a+h)=\sqrt{9+h}\) and \(f(9)=3\).`,
  },

  // --- Level 3 ---
  {
    id: 'def-3a',
    subtopic: 'u2-definition',
    level: 3,
    stem: tex`If \(f(x)=x^2+4x\), then \(\displaystyle\lim_{h\to0}\frac{f(x+h)-f(x)}{h}=\)`,
    correct: tex`\(2x+4\)`,
    wrong: [tex`\(2x\)`, tex`\(x^2+4\)`, tex`\(2x+h+4\)`],
    explanation: tex`The difference quotient simplifies to \(2x+h+4\). Taking \(h\to0\) removes the \(h\), giving \(2x+4\).`,
  },
  {
    id: 'def-3b',
    subtopic: 'u2-definition',
    level: 3,
    stem: tex`\(\displaystyle\lim_{x\to2}\frac{x^5-32}{x-2}=\)`,
    correct: tex`\(80\)`,
    wrong: [tex`\(0\)`, tex`\(16\)`, tex`\(32\)`],
    explanation: tex`This is \(f'(2)\) for \(f(x)=x^5\). Since \(f'(x)=5x^4\), the limit is \(5\cdot16=80\).`,
  },

  // --- Level 4 ---
  {
    id: 'def-4a',
    subtopic: 'u2-definition',
    level: 4,
    stem: tex`\(\displaystyle\lim_{h\to0}\frac{\ln(e+h)-1}{h}=\)`,
    correct: tex`\(\dfrac1e\)`,
    wrong: [tex`\(0\)`, tex`\(1\)`, tex`\(e\)`],
    explanation: tex`Since \(\ln e=1\), this is the derivative of \(\ln x\) at \(x=e\), which is \(\dfrac1e\).`,
  },
  {
    id: 'def-4b',
    subtopic: 'u2-definition',
    level: 4,
    stem: tex`Suppose \(f\) is continuous, \(f(3)=-2\), and \(\displaystyle\lim_{x\to3}\frac{f(x)+2}{x-3}=5\). Which is an equation of the line tangent to the graph of \(f\) at \(x=3\)?`,
    correct: tex`\(y+2=5(x-3)\)`,
    wrong: [tex`\(y-2=5(x-3)\)`, tex`\(y-3=5(x+2)\)`, tex`\(y+2=-\dfrac15(x-3)\)`],
    explanation: tex`Because \(f(3)=-2\), the limit is the definition of \(f'(3)\), so the slope is \(5\). The line passes through \((3,-2)\).`,
  },

  // --- Level 5 ---
  {
    id: 'def-5a',
    subtopic: 'u2-definition',
    level: 5,
    stem: tex`If \(f'(a)=4\), then \(\displaystyle\lim_{h\to0}\frac{f(a+3h)-f(a)}{h}=\)`,
    correct: tex`\(12\)`,
    wrong: [tex`\(\dfrac43\)`, tex`\(4\)`, tex`\(7\)`],
    explanation: tex`Write the quotient as \(3\cdot\dfrac{f(a+3h)-f(a)}{3h}\). With \(k=3h\to0\), the fraction approaches \(f'(a)=4\), so the limit is \(12\).`,
  },
  {
    id: 'def-5b',
    subtopic: 'u2-definition',
    level: 5,
    stem: tex`If \(f'(a)=3\), then \(\displaystyle\lim_{h\to0}\frac{f(a+h)-f(a-h)}{h}=\)`,
    correct: tex`\(6\)`,
    wrong: [tex`\(0\)`, tex`\(\dfrac32\)`, tex`\(3\)`],
    explanation: tex`Add and subtract \(f(a)\): \(\dfrac{f(a+h)-f(a)}{h}+\dfrac{f(a-h)-f(a)}{-h}\). Each part approaches \(f'(a)=3\), so the sum is \(6\).`,
  },

  // ===== Unit 2: Differentiability and continuity =====

  // --- Level 1 ---
  {
    id: 'dif-1a',
    subtopic: 'u2-differentiability',
    level: 1,
    stem: tex`If \(f\) is differentiable at \(x=2\), which statement must be true?`,
    correct: tex`\(f\) is continuous at \(x=2\).`,
    wrong: [tex`\(f(2)=0\)`, tex`\(f'(2)=0\)`, tex`\(f\) is not continuous at \(x=2\).`],
    explanation: tex`Differentiability implies continuity. It says nothing about the particular values of \(f(2)\) or \(f'(2)\).`,
  },
  {
    id: 'dif-1b',
    subtopic: 'u2-differentiability',
    level: 1,
    stem: tex`At \(x=0\), the function \(f(x)=|x|\) is`,
    correct: 'continuous but not differentiable',
    wrong: ['differentiable but not continuous', 'both continuous and differentiable', 'neither continuous nor differentiable'],
    explanation: tex`The graph is unbroken, but it has a corner: the slope is \(-1\) on the left and \(1\) on the right.`,
  },

  // --- Level 2 ---
  {
    id: 'dif-2a',
    subtopic: 'u2-differentiability',
    level: 2,
    figure: {
      type: 'graph',
      label: 'Graph of f',
      x: [0, 6],
      y: [0, 5],
      pieces: [[[0, 1], [1, 3], [3, 1]], [[3, 3], [5, 4]]],
      open: [[3, 3]],
      dots: [[3, 1]],
    },
    stem: tex`The graph of \(f\) is shown. At which value of \(x\) is \(f\) continuous but not differentiable?`,
    correct: tex`\(x=1\)`,
    wrong: [tex`\(x=2\)`, tex`\(x=3\)`, tex`\(x=4\)`],
    explanation: tex`At \(x=1\) the graph has a corner. At \(x=3\) it jumps, so it is not even continuous there. At \(x=2\) and \(x=4\) it is a straight line.`,
  },
  {
    id: 'dif-2b',
    subtopic: 'u2-differentiability',
    level: 2,
    stem: tex`Which function is NOT differentiable at \(x=1\)?`,
    correct: tex`\(f(x)=|x-1|\)`,
    wrong: [tex`\(f(x)=(x-1)^2\)`, tex`\(f(x)=x^3\)`, tex`\(f(x)=\dfrac1x\)`],
    explanation: tex`\(|x-1|\) has a corner at \(x=1\). The other three have a well-defined slope there.`,
  },

  // --- Level 3 ---
  {
    id: 'dif-3a',
    subtopic: 'u2-differentiability',
    level: 3,
    stem: tex`Which statement about \(f(x)=\sqrt[3]{x}\) at \(x=0\) is true?`,
    correct: 'f is continuous but not differentiable, because its tangent line is vertical.',
    wrong: [
      'f is not differentiable, because it is not continuous and its graph has a jump.',
      'f is differentiable, because it is continuous and its derivative there is 0.',
      'f is not continuous, because its slope becomes unbounded as x approaches 0.',
    ],
    explanation: tex`\(f\) is continuous at \(0\), but \(\dfrac{f(h)-f(0)}{h}=h^{-2/3}\) grows without bound as \(h\to0\). The tangent line is vertical.`,
  },
  {
    id: 'dif-3b',
    subtopic: 'u2-differentiability',
    level: 3,
    stem: tex`Let \[f(x)=\begin{cases}x^2+1, & x\le1\\ 3x-1, & x>1.\end{cases}\] At \(x=1\), \(f\) is`,
    correct: 'continuous but not differentiable',
    wrong: ['differentiable but not continuous', 'both continuous and differentiable', 'neither continuous nor differentiable'],
    explanation: tex`Both pieces give \(2\) at \(x=1\), so \(f\) is continuous. The one-sided slopes are \(2\) and \(3\), so it is not differentiable.`,
  },

  // --- Level 4 ---
  {
    id: 'dif-4a',
    subtopic: 'u2-differentiability',
    level: 4,
    stem: tex`The function \[f(x)=\begin{cases}ax^2, & x\le2\\ 12x+b, & x>2\end{cases}\] is differentiable at \(x=2\). What is \(b\)?`,
    correct: tex`\(-12\)`,
    wrong: [tex`\(-24\)`, tex`\(3\)`, tex`\(12\)`],
    explanation: tex`Matching slopes: \(4a=12\), so \(a=3\). Matching values: \(4a=24+b\), so \(12=24+b\) and \(b=-12\).`,
  },
  {
    id: 'dif-4b',
    subtopic: 'u2-differentiability',
    level: 4,
    stem: tex`Let \[f(x)=\begin{cases}x^2, & x<1\\ 2x, & x\ge1.\end{cases}\] At \(x=1\), \(f\) is`,
    correct: 'neither continuous nor differentiable',
    wrong: ['differentiable but not continuous', 'continuous but not differentiable', 'both continuous and differentiable'],
    explanation: tex`The left-hand limit is \(1\) but \(f(1)=2\), so \(f\) is not continuous, and therefore not differentiable. Matching one-sided slopes are not enough.`,
  },

  // --- Level 5 ---
  {
    id: 'dif-5a',
    subtopic: 'u2-differentiability',
    level: 5,
    stem: tex`The function \[f(x)=\begin{cases}ax^3+bx, & x\le1\\ bx^2+4, & x>1\end{cases}\] is differentiable for all \(x\). What is \(a+b\)?`,
    correct: tex`\(16\)`,
    wrong: [tex`\(4\)`, tex`\(8\)`, tex`\(12\)`],
    explanation: tex`Continuity: \(a+b=b+4\), so \(a=4\). Equal slopes: \(3a+b=2b\), so \(b=12\). Then \(a+b=16\).`,
  },
  {
    id: 'dif-5b',
    subtopic: 'u2-differentiability',
    level: 5,
    stem: tex`At how many values of \(x\) is \(f(x)=\left|x^3-x^2\right|\) not differentiable?`,
    correct: tex`\(1\)`,
    wrong: [tex`\(0\)`, tex`\(2\)`, tex`\(3\)`],
    explanation: tex`\(f(x)=x^2|x-1|\). There is a corner at \(x=1\). At \(x=0\) the factor \(x^2\) makes the slope \(0\) from both sides, so \(f\) is differentiable there.`,
  },

  // ===== Unit 2: Power rule =====

  // --- Level 1 ---
  {
    id: 'pow-1a',
    subtopic: 'u2-power',
    level: 1,
    stem: tex`If \(f(x)=x^7\), then \(f'(x)=\)`,
    correct: tex`\(7x^6\)`,
    wrong: [tex`\(x^6\)`, tex`\(6x^7\)`, tex`\(7x^7\)`],
    explanation: tex`By the power rule, bring down the exponent and subtract \(1\) from it: \(7x^6\).`,
  },
  {
    id: 'pow-1b',
    subtopic: 'u2-power',
    level: 1,
    stem: tex`If \(y=4x^3-5x+9\), then \(\dfrac{dy}{dx}=\)`,
    correct: tex`\(12x^2-5\)`,
    wrong: [tex`\(4x^2-5\)`, tex`\(12x^2+4\)`, tex`\(12x^2-5x\)`],
    explanation: tex`Differentiate term by term: \(12x^2\), then \(-5\), and the constant gives \(0\).`,
  },

  // --- Level 2 ---
  {
    id: 'pow-2a',
    subtopic: 'u2-power',
    level: 2,
    stem: tex`If \(f(x)=\dfrac{5}{x^3}\), then \(f'(x)=\)`,
    correct: tex`\(-\dfrac{15}{x^4}\)`,
    wrong: [tex`\(\dfrac{15}{x^4}\)`, tex`\(-\dfrac{15}{x^2}\)`, tex`\(\dfrac{5}{3x^2}\)`],
    explanation: tex`Write \(f(x)=5x^{-3}\). Then \(f'(x)=-15x^{-4}\).`,
  },
  {
    id: 'pow-2b',
    subtopic: 'u2-power',
    level: 2,
    stem: tex`If \(f(x)=6\sqrt{x}\), then \(f'(9)=\)`,
    correct: tex`\(1\)`,
    wrong: [tex`\(\dfrac13\)`, tex`\(3\)`, tex`\(18\)`],
    explanation: tex`\(f'(x)=\dfrac{3}{\sqrt{x}}\), so \(f'(9)=\dfrac33=1\). The value \(18\) is \(f(9)\).`,
  },

  // --- Level 3 ---
  {
    id: 'pow-3a',
    subtopic: 'u2-power',
    level: 3,
    stem: tex`What is the slope of the line tangent to \(y=x^3-2x^2+5\) at \(x=2\)?`,
    correct: tex`\(4\)`,
    wrong: [tex`\(5\)`, tex`\(12\)`, tex`\(20\)`],
    explanation: tex`\(y'=3x^2-4x\), which at \(x=2\) is \(12-8=4\). The value \(5\) is the \(y\)-coordinate.`,
  },
  {
    id: 'pow-3b',
    subtopic: 'u2-power',
    level: 3,
    stem: tex`If \(f(x)=\dfrac{x^4-3x}{x^2}\), then \(f'(x)=\)`,
    correct: tex`\(2x+\dfrac{3}{x^2}\)`,
    wrong: [tex`\(2x-\dfrac{3}{x^2}\)`, tex`\(2x+3\)`, tex`\(\dfrac{4x^3-3}{2x}\)`],
    explanation: tex`Divide first: \(f(x)=x^2-3x^{-1}\). Then \(f'(x)=2x+3x^{-2}\). The derivative of a quotient is not the quotient of the derivatives.`,
  },

  // --- Level 4 ---
  {
    id: 'pow-4a',
    subtopic: 'u2-power',
    level: 4,
    stem: tex`At which values of \(x\) does \(y=x^3-6x^2+9x\) have a horizontal tangent line?`,
    correct: tex`\(x=1\) and \(x=3\)`,
    wrong: [tex`\(x=-1\) and \(x=-3\)`, tex`\(x=0\) and \(x=3\)`, tex`\(x=2\) only`],
    explanation: tex`\(y'=3x^2-12x+9=3(x-1)(x-3)\), which is \(0\) at \(x=1\) and \(x=3\).`,
  },
  {
    id: 'pow-4b',
    subtopic: 'u2-power',
    level: 4,
    stem: tex`Which is an equation of the line tangent to \(y=x^2+3x\) at \(x=1\)?`,
    correct: tex`\(y=5x-1\)`,
    wrong: [tex`\(y=2x+2\)`, tex`\(y=5x-5\)`, tex`\(y=5x+4\)`],
    explanation: tex`The point is \((1,4)\) and the slope is \(2(1)+3=5\). So \(y-4=5(x-1)\), or \(y=5x-1\).`,
  },

  // --- Level 5 ---
  {
    id: 'pow-5a',
    subtopic: 'u2-power',
    level: 5,
    stem: tex`The line \(y=6x+b\) is tangent to the graph of \(y=x^2+2x+3\). What is \(b\)?`,
    correct: tex`\(-1\)`,
    wrong: [tex`\(1\)`, tex`\(3\)`, tex`\(11\)`],
    explanation: tex`The slopes match when \(2x+2=6\), so \(x=2\) and \(y=11\). Then \(11=12+b\), so \(b=-1\).`,
  },
  {
    id: 'pow-5b',
    subtopic: 'u2-power',
    level: 5,
    stem: tex`Two lines through the point \((1,-3)\) are tangent to the graph of \(y=x^2\). What are the \(x\)-coordinates of the points of tangency?`,
    correct: tex`\(-1\) and \(3\)`,
    wrong: [tex`\(-3\) and \(1\)`, tex`\(-\sqrt3\) and \(\sqrt3\)`, tex`\(0\) and \(2\)`],
    explanation: tex`The tangent at \(x=a\) is \(y=2ax-a^2\). Passing through \((1,-3)\) means \(-3=2a-a^2\), so \((a-3)(a+1)=0\).`,
  },

  // ===== Unit 2: Derivatives of sin x, cos x, e^x and ln x =====

  // --- Level 1 ---
  {
    id: 'fun-1a',
    subtopic: 'u2-basic-functions',
    level: 1,
    stem: tex`\(\dfrac{d}{dx}\,\sin x=\)`,
    correct: tex`\(\cos x\)`,
    wrong: [tex`\(-\cos x\)`, tex`\(-\sin x\)`, tex`\(\sin x\)`],
    explanation: tex`The derivative of \(\sin x\) is \(\cos x\). The minus sign appears when differentiating \(\cos x\).`,
  },
  {
    id: 'fun-1b',
    subtopic: 'u2-basic-functions',
    level: 1,
    stem: tex`If \(f(x)=e^x+\ln x\), then \(f'(x)=\)`,
    correct: tex`\(e^x+\dfrac1x\)`,
    wrong: [tex`\(e^x-\dfrac1x\)`, tex`\(e^x+x\)`, tex`\(xe^{x-1}+\dfrac1x\)`],
    explanation: tex`\(e^x\) is its own derivative and the derivative of \(\ln x\) is \(\dfrac1x\). The power rule does not apply to \(e^x\).`,
  },

  // --- Level 2 ---
  {
    id: 'fun-2a',
    subtopic: 'u2-basic-functions',
    level: 2,
    stem: tex`If \(y=3\cos x-2e^x\), then \(y'=\)`,
    correct: tex`\(-3\sin x-2e^x\)`,
    wrong: [tex`\(-3\sin x+2e^x\)`, tex`\(3\sin x-2e^x\)`, tex`\(-3\sin x-2xe^{x-1}\)`],
    explanation: tex`The derivative of \(\cos x\) is \(-\sin x\), and \(e^x\) is unchanged.`,
  },
  {
    id: 'fun-2b',
    subtopic: 'u2-basic-functions',
    level: 2,
    stem: tex`If \(f(x)=5\ln x-x\), then \(f'(2)=\)`,
    correct: tex`\(\dfrac32\)`,
    wrong: [tex`\(\dfrac52\)`, tex`\(4\)`, tex`\(5\ln 2-2\)`],
    explanation: tex`\(f'(x)=\dfrac5x-1\), so \(f'(2)=\dfrac52-1=\dfrac32\).`,
  },

  // --- Level 3 ---
  {
    id: 'fun-3a',
    subtopic: 'u2-basic-functions',
    level: 3,
    stem: tex`If \(f(x)=\sin x+\cos x\), then \(f'(\pi)=\)`,
    correct: tex`\(-1\)`,
    wrong: [tex`\(-2\)`, tex`\(0\)`, tex`\(1\)`],
    explanation: tex`\(f'(x)=\cos x-\sin x\), so \(f'(\pi)=-1-0=-1\).`,
  },
  {
    id: 'fun-3b',
    subtopic: 'u2-basic-functions',
    level: 3,
    stem: tex`Which is an equation of the line tangent to \(y=e^x+2x\) at \(x=0\)?`,
    correct: tex`\(y=3x+1\)`,
    wrong: [tex`\(y=2x+1\)`, tex`\(y=3x\)`, tex`\(y=x+3\)`],
    explanation: tex`The point is \((0,1)\) and the slope is \(e^0+2=3\).`,
  },

  // --- Level 4 ---
  {
    id: 'fun-4a',
    subtopic: 'u2-basic-functions',
    level: 4,
    stem: tex`\(\displaystyle\lim_{h\to0}\frac{e^{2+h}-e^2}{h}=\)`,
    correct: tex`\(e^2\)`,
    wrong: [tex`\(1\)`, tex`\(e\)`, tex`\(2e\)`],
    explanation: tex`This is the derivative of \(e^x\) at \(x=2\), which is \(e^2\).`,
  },
  {
    id: 'fun-4b',
    subtopic: 'u2-basic-functions',
    level: 4,
    stem: tex`If \(f(x)=\ln(5x^2)\) for \(x>0\), then \(f'(x)=\)`,
    correct: tex`\(\dfrac2x\)`,
    wrong: [tex`\(\dfrac{1}{5x^2}\)`, tex`\(\dfrac{2}{5x}\)`, tex`\(10x\)`],
    explanation: tex`Use log rules first: \(\ln(5x^2)=\ln5+2\ln x\). The constant \(\ln5\) has derivative \(0\).`,
  },

  // --- Level 5 ---
  {
    id: 'fun-5a',
    subtopic: 'u2-basic-functions',
    level: 5,
    stem: tex`At which values of \(x\) in \([0,2\pi]\) does \(f(x)=x-2\sin x\) have a horizontal tangent line?`,
    correct: tex`\(\dfrac{\pi}{3}\) and \(\dfrac{5\pi}{3}\)`,
    wrong: [
      tex`\(\dfrac{\pi}{3}\) and \(\dfrac{2\pi}{3}\)`,
      tex`\(\dfrac{\pi}{6}\) and \(\dfrac{5\pi}{6}\)`,
      tex`\(\dfrac{\pi}{6}\) and \(\dfrac{11\pi}{6}\)`,
    ],
    explanation: tex`\(f'(x)=1-2\cos x=0\) when \(\cos x=\dfrac12\), which happens at \(\dfrac{\pi}{3}\) and \(\dfrac{5\pi}{3}\).`,
  },
  {
    id: 'fun-5b',
    subtopic: 'u2-basic-functions',
    level: 5,
    stem: tex`A line through the origin is tangent to the graph of \(y=\ln x\). What is the \(x\)-coordinate of the point of tangency?`,
    correct: tex`\(e\)`,
    wrong: [tex`\(\dfrac1e\)`, tex`\(1\)`, tex`\(e^2\)`],
    explanation: tex`At \(x=a\) the slope is \(\dfrac1a\). A line through the origin and \((a,\ln a)\) has slope \(\dfrac{\ln a}{a}\). Setting these equal gives \(\ln a=1\).`,
  },

  // ===== Unit 2: Product and quotient rules =====

  // --- Level 1 ---
  {
    id: 'pq-1a',
    subtopic: 'u2-product-quotient',
    level: 1,
    stem: tex`\(\dfrac{d}{dx}\,\big(xe^x\big)=\)`,
    correct: tex`\(e^x+xe^x\)`,
    wrong: [tex`\(e^x\)`, tex`\(xe^x\)`, tex`\(e^x+x^2e^{x-1}\)`],
    explanation: tex`By the product rule: \((1)e^x+x(e^x)\).`,
  },
  {
    id: 'pq-1b',
    subtopic: 'u2-product-quotient',
    level: 1,
    figure: {
      type: 'table',
      rows: [
        [tex`\(x\)`, 2],
        [tex`\(f(x)\)`, 3],
        [tex`\(f'(x)\)`, -1],
        [tex`\(g(x)\)`, 4],
        [tex`\(g'(x)\)`, 5],
      ],
    },
    stem: tex`If \(h(x)=f(x)\,g(x)\), what is \(h'(2)\)?`,
    correct: tex`\(11\)`,
    wrong: [tex`\(-5\)`, tex`\(12\)`, tex`\(19\)`],
    explanation: tex`\(h'(2)=f'(2)g(2)+f(2)g'(2)=(-1)(4)+(3)(5)=11\).`,
  },

  // --- Level 2 ---
  {
    id: 'pq-2a',
    subtopic: 'u2-product-quotient',
    level: 2,
    stem: tex`If \(y=x^2\sin x\), then \(y'=\)`,
    correct: tex`\(2x\sin x+x^2\cos x\)`,
    wrong: [tex`\(2x\cos x\)`, tex`\(2x\sin x-x^2\cos x\)`, tex`\(x^2\cos x\)`],
    explanation: tex`By the product rule: derivative of \(x^2\) times \(\sin x\), plus \(x^2\) times derivative of \(\sin x\).`,
  },
  {
    id: 'pq-2b',
    subtopic: 'u2-product-quotient',
    level: 2,
    figure: {
      type: 'table',
      rows: [
        [tex`\(x\)`, 1],
        [tex`\(f(x)\)`, 6],
        [tex`\(f'(x)\)`, 2],
        [tex`\(g(x)\)`, 3],
        [tex`\(g'(x)\)`, -1],
      ],
    },
    stem: tex`If \(h(x)=\dfrac{f(x)}{g(x)}\), what is \(h'(1)\)?`,
    correct: tex`\(\dfrac43\)`,
    wrong: [tex`\(-2\)`, tex`\(-\dfrac43\)`, tex`\(0\)`],
    explanation: tex`\(h'(1)=\dfrac{f'(1)g(1)-f(1)g'(1)}{[g(1)]^2}=\dfrac{(2)(3)-(6)(-1)}{9}=\dfrac43\).`,
  },

  // --- Level 3 ---
  {
    id: 'pq-3a',
    subtopic: 'u2-product-quotient',
    level: 3,
    stem: tex`If \(f(x)=\dfrac{x+1}{x-2}\), then \(f'(x)=\)`,
    correct: tex`\(\dfrac{-3}{(x-2)^2}\)`,
    wrong: [tex`\(\dfrac{3}{(x-2)^2}\)`, tex`\(\dfrac{2x-1}{(x-2)^2}\)`, tex`\(1\)`],
    explanation: tex`\(f'(x)=\dfrac{(1)(x-2)-(x+1)(1)}{(x-2)^2}=\dfrac{-3}{(x-2)^2}\).`,
  },
  {
    id: 'pq-3b',
    subtopic: 'u2-product-quotient',
    level: 3,
    stem: tex`If \(f(x)=\dfrac{\ln x}{x}\), then \(f'(x)=\)`,
    correct: tex`\(\dfrac{1-\ln x}{x^2}\)`,
    wrong: [tex`\(\dfrac{\ln x-1}{x^2}\)`, tex`\(\dfrac{1+\ln x}{x^2}\)`, tex`\(\dfrac1x\)`],
    explanation: tex`\(f'(x)=\dfrac{\frac1x\cdot x-\ln x\cdot1}{x^2}=\dfrac{1-\ln x}{x^2}\).`,
  },

  // --- Level 4 ---
  {
    id: 'pq-4a',
    subtopic: 'u2-product-quotient',
    level: 4,
    stem: tex`At which values of \(x\) does \(y=x^2e^x\) have a horizontal tangent line?`,
    correct: tex`\(x=-2\) and \(x=0\)`,
    wrong: [tex`\(x=-2\) only`, tex`\(x=0\) only`, tex`\(x=0\) and \(x=2\)`],
    explanation: tex`\(y'=2xe^x+x^2e^x=xe^x(x+2)\). Since \(e^x\) is never \(0\), the solutions are \(x=0\) and \(x=-2\).`,
  },
  {
    id: 'pq-4b',
    subtopic: 'u2-product-quotient',
    level: 4,
    figure: {
      type: 'table',
      rows: [
        [tex`\(x\)`, 3],
        [tex`\(f(x)\)`, 2],
        [tex`\(f'(x)\)`, 5],
        [tex`\(g(x)\)`, 4],
        [tex`\(g'(x)\)`, -2],
      ],
    },
    stem: tex`If \(h(x)=\dfrac{x\,f(x)}{g(x)}\), what is \(h'(3)\)?`,
    correct: tex`\(5\)`,
    wrong: [tex`\(-\dfrac{17}{2}\)`, tex`\(\dfrac72\)`, tex`\(\dfrac92\)`],
    explanation: tex`The numerator \(u=xf(x)\) has \(u(3)=6\) and \(u'(3)=f(3)+3f'(3)=17\). Then \(h'(3)=\dfrac{(17)(4)-(6)(-2)}{16}=5\).`,
  },

  // --- Level 5 ---
  {
    id: 'pq-5a',
    subtopic: 'u2-product-quotient',
    level: 5,
    stem: tex`The line tangent to the graph of \(g\) at \(x=1\) is \(y=3x+2\). If \(h(x)=x^2g(x)\), what is \(h'(1)\)?`,
    correct: tex`\(13\)`,
    wrong: [tex`\(6\)`, tex`\(7\)`, tex`\(10\)`],
    explanation: tex`The tangent line gives \(g(1)=5\) and \(g'(1)=3\). So \(h'(1)=2(1)g(1)+1^2g'(1)=10+3=13\).`,
  },
  {
    id: 'pq-5b',
    subtopic: 'u2-product-quotient',
    level: 5,
    stem: tex`The graph of \(f(x)=\dfrac{x}{x^2+k}\), where \(k>0\), has a horizontal tangent line at \(x=2\). What is \(k\)?`,
    correct: tex`\(4\)`,
    wrong: [tex`\(2\)`, tex`\(8\)`, tex`\(12\)`],
    explanation: tex`\(f'(x)=\dfrac{(x^2+k)-x(2x)}{(x^2+k)^2}=\dfrac{k-x^2}{(x^2+k)^2}\). This is \(0\) at \(x=2\) when \(k=4\).`,
  },

  // ===== Unit 2: Derivatives of tan, cot, sec and csc =====

  // --- Level 1 ---
  {
    id: 'trig-1a',
    subtopic: 'u2-other-trig',
    level: 1,
    stem: tex`\(\dfrac{d}{dx}\,\tan x=\)`,
    correct: tex`\(\sec^2x\)`,
    wrong: [tex`\(-\csc^2x\)`, tex`\(\cot x\)`, tex`\(\sec x\tan x\)`],
    explanation: tex`The derivative of \(\tan x\) is \(\sec^2x\), found by applying the quotient rule to \(\dfrac{\sin x}{\cos x}\).`,
  },
  {
    id: 'trig-1b',
    subtopic: 'u2-other-trig',
    level: 1,
    stem: tex`\(\dfrac{d}{dx}\,\sec x=\)`,
    correct: tex`\(\sec x\tan x\)`,
    wrong: [tex`\(-\csc x\cot x\)`, tex`\(\sec^2x\)`, tex`\(\tan^2x\)`],
    explanation: tex`The derivative of \(\sec x\) is \(\sec x\tan x\).`,
  },

  // --- Level 2 ---
  {
    id: 'trig-2a',
    subtopic: 'u2-other-trig',
    level: 2,
    stem: tex`If \(y=\cot x+2x\), then \(y'=\)`,
    correct: tex`\(-\csc^2x+2\)`,
    wrong: [tex`\(\csc^2x+2\)`, tex`\(-\csc x\cot x+2\)`, tex`\(-\tan^2x+2\)`],
    explanation: tex`The derivative of \(\cot x\) is \(-\csc^2x\).`,
  },
  {
    id: 'trig-2b',
    subtopic: 'u2-other-trig',
    level: 2,
    stem: tex`If \(f(x)=\csc x\), then \(f'\!\left(\dfrac{\pi}{6}\right)=\)`,
    correct: tex`\(-2\sqrt3\)`,
    wrong: [tex`\(-4\)`, tex`\(-\dfrac{2}{3}\)`, tex`\(2\sqrt3\)`],
    explanation: tex`\(f'(x)=-\csc x\cot x\). At \(\dfrac{\pi}{6}\), \(\csc x=2\) and \(\cot x=\sqrt3\).`,
  },

  // --- Level 3 ---
  {
    id: 'trig-3a',
    subtopic: 'u2-other-trig',
    level: 3,
    stem: tex`What is the slope of the line tangent to \(y=\tan x\) at \(x=\dfrac{\pi}{3}\)?`,
    correct: tex`\(4\)`,
    wrong: [tex`\(\dfrac43\)`, tex`\(\sqrt3\)`, tex`\(2\)`],
    explanation: tex`The slope is \(\sec^2\dfrac{\pi}{3}=2^2=4\). The value \(\sqrt3\) is the \(y\)-coordinate.`,
  },
  {
    id: 'trig-3b',
    subtopic: 'u2-other-trig',
    level: 3,
    stem: tex`If \(y=x\tan x\), then \(y'=\)`,
    correct: tex`\(\tan x+x\sec^2x\)`,
    wrong: [tex`\(\sec^2x\)`, tex`\(\tan x+x\sec x\tan x\)`, tex`\(x\sec^2x\)`],
    explanation: tex`By the product rule: \((1)\tan x+x\sec^2x\).`,
  },

  // --- Level 4 ---
  {
    id: 'trig-4a',
    subtopic: 'u2-other-trig',
    level: 4,
    stem: tex`Which is an equation of the line tangent to \(y=\sec x\) at \(x=\dfrac{\pi}{4}\)?`,
    correct: tex`\(y-\sqrt2=\sqrt2\left(x-\dfrac{\pi}{4}\right)\)`,
    wrong: [
      tex`\(y-1=\sqrt2\left(x-\dfrac{\pi}{4}\right)\)`,
      tex`\(y-\sqrt2=2\left(x-\dfrac{\pi}{4}\right)\)`,
      tex`\(y-\sqrt2=\dfrac{\sqrt2}{2}\left(x-\dfrac{\pi}{4}\right)\)`,
    ],
    explanation: tex`\(\sec\dfrac{\pi}{4}=\sqrt2\), and the slope is \(\sec\dfrac{\pi}{4}\tan\dfrac{\pi}{4}=\sqrt2\cdot1\).`,
  },
  {
    id: 'trig-4b',
    subtopic: 'u2-other-trig',
    level: 4,
    stem: tex`\(\displaystyle\lim_{h\to0}\frac{\tan\!\left(\frac{\pi}{4}+h\right)-1}{h}=\)`,
    correct: tex`\(2\)`,
    wrong: [tex`\(0\)`, tex`\(1\)`, tex`\(\sqrt2\)`],
    explanation: tex`This is the derivative of \(\tan x\) at \(\dfrac{\pi}{4}\): \(\sec^2\dfrac{\pi}{4}=2\).`,
  },

  // --- Level 5 ---
  {
    id: 'trig-5a',
    subtopic: 'u2-other-trig',
    level: 5,
    stem: tex`If \(f(x)=\dfrac{\sec x}{1+\tan x}\), then \(f'(x)=\)`,
    correct: tex`\(\dfrac{\sec x\,(\tan x-1)}{(1+\tan x)^2}\)`,
    wrong: [
      tex`\(\dfrac{\sec x\,(1-\tan x)}{(1+\tan x)^2}\)`,
      tex`\(\dfrac{\sec x\,(\tan x+1)}{(1+\tan x)^2}\)`,
      tex`\(\dfrac{\tan x}{\sec x}\)`,
    ],
    explanation: tex`The quotient rule gives a numerator of \(\sec x\tan x(1+\tan x)-\sec^3x\). Factor out \(\sec x\) and use \(\sec^2x=1+\tan^2x\) to get \(\sec x(\tan x-1)\).`,
  },
  {
    id: 'trig-5b',
    subtopic: 'u2-other-trig',
    level: 5,
    stem: tex`At which value of \(x\) in \(\left(0,\dfrac{\pi}{2}\right)\) does \(f(x)=\tan x-2x\) have a horizontal tangent line?`,
    correct: tex`\(\dfrac{\pi}{4}\)`,
    wrong: [tex`\(\dfrac{\pi}{6}\)`, tex`\(\dfrac{\pi}{3}\)`, 'There is no such value.'],
    explanation: tex`\(f'(x)=\sec^2x-2=0\) when \(\cos^2x=\dfrac12\), so \(x=\dfrac{\pi}{4}\) in this interval.`,
  },

  // ===== Unit 2: Tangent lines =====

  // --- Level 1 ---
  {
    id: 'tan-1a',
    subtopic: 'u2-tangent',
    level: 1,
    stem: tex`What is the slope of the line tangent to \(y=x^2-3x\) at \(x=4\)?`,
    correct: tex`\(5\)`,
    wrong: [tex`\(-3\)`, tex`\(4\)`, tex`\(8\)`],
    explanation: tex`The slope is the derivative: \(y'=2x-3\), which is \(5\) at \(x=4\). The value \(4\) is the \(y\)-coordinate there.`,
  },
  {
    id: 'tan-1b',
    subtopic: 'u2-tangent',
    level: 1,
    stem: tex`If \(f(2)=5\) and \(f'(2)=-3\), which is an equation of the line tangent to the graph of \(f\) at \(x=2\)?`,
    correct: tex`\(y-5=-3(x-2)\)`,
    wrong: [tex`\(y+5=-3(x+2)\)`, tex`\(y-2=-3(x-5)\)`, tex`\(y-5=3(x-2)\)`],
    explanation: tex`The line passes through \((2,f(2))=(2,5)\) with slope \(f'(2)=-3\).`,
  },

  // --- Level 2 ---
  {
    id: 'tan-2a',
    subtopic: 'u2-tangent',
    level: 2,
    stem: tex`Which is an equation of the line tangent to \(y=x^3\) at \(x=2\)?`,
    correct: tex`\(y=12x-16\)`,
    wrong: [tex`\(y=8x-8\)`, tex`\(y=12x-22\)`, tex`\(y=12x+8\)`],
    explanation: tex`The point is \((2,8)\) and the slope is \(3(2)^2=12\). So \(y-8=12(x-2)\), or \(y=12x-16\).`,
  },
  {
    id: 'tan-2b',
    subtopic: 'u2-tangent',
    level: 2,
    stem: tex`Which is an equation of the line tangent to \(y=\sqrt{x}\) at \(x=4\)?`,
    correct: tex`\(y=\dfrac{x}{4}+1\)`,
    wrong: [tex`\(y=\dfrac{x}{4}+2\)`, tex`\(y=\dfrac{x}{2}\)`, tex`\(y=4x-14\)`],
    explanation: tex`The point is \((4,2)\) and the slope is \(\dfrac{1}{2\sqrt4}=\dfrac14\). So \(y-2=\dfrac14(x-4)\).`,
  },

  // --- Level 3 ---
  {
    id: 'tan-3a',
    subtopic: 'u2-tangent',
    level: 3,
    stem: tex`At what value of \(x\) is the line tangent to \(y=x^2-5x+1\) parallel to the line \(y=3x+2\)?`,
    correct: tex`\(4\)`,
    wrong: [tex`\(1\)`, tex`\(\dfrac52\)`, tex`\(3\)`],
    explanation: tex`Parallel lines have equal slopes: \(2x-5=3\), so \(x=4\).`,
  },
  {
    id: 'tan-3b',
    subtopic: 'u2-tangent',
    level: 3,
    stem: tex`The normal line is perpendicular to the tangent line at the point of tangency. Which is an equation of the line normal to \(y=x^2\) at \((1,1)\)?`,
    correct: tex`\(y-1=-\dfrac12(x-1)\)`,
    wrong: [tex`\(y-1=2(x-1)\)`, tex`\(y-1=\dfrac12(x-1)\)`, tex`\(y-1=-2(x-1)\)`],
    explanation: tex`The tangent slope at \(x=1\) is \(2\), so the perpendicular slope is the negative reciprocal, \(-\dfrac12\).`,
  },

  // --- Level 4 ---
  {
    id: 'tan-4a',
    subtopic: 'u2-tangent',
    level: 4,
    stem: tex`The line tangent to \(y=\dfrac1x\) at \(x=2\) crosses the \(y\)-axis at what value of \(y\)?`,
    correct: tex`\(1\)`,
    wrong: [tex`\(0\)`, tex`\(\dfrac12\)`, tex`\(4\)`],
    explanation: tex`The point is \(\left(2,\dfrac12\right)\) and the slope is \(-\dfrac14\). The line is \(y=-\dfrac14x+1\), so its \(y\)-intercept is \(1\). The value \(4\) is its \(x\)-intercept.`,
  },
  {
    id: 'tan-4b',
    subtopic: 'u2-tangent',
    level: 4,
    stem: tex`At which values of \(x\) is the line tangent to \(y=x^3\) parallel to the line \(y=12x-7\)?`,
    correct: tex`\(x=-2\) and \(x=2\)`,
    wrong: [tex`\(x=2\) only`, tex`\(x=-4\) and \(x=4\)`, tex`\(x=-\sqrt{12}\) and \(x=\sqrt{12}\)`],
    explanation: tex`Set \(3x^2=12\). Then \(x^2=4\), so \(x=\pm2\).`,
  },

  // --- Level 5 ---
  {
    id: 'tan-5a',
    subtopic: 'u2-tangent',
    level: 5,
    stem: tex`The line \(y=5x-2\) is tangent to the graph of \(y=ax^2+bx\) at the point \((1,3)\). What is \(a\)?`,
    correct: tex`\(2\)`,
    wrong: [tex`\(1\)`, tex`\(3\)`, tex`\(5\)`],
    explanation: tex`The point gives \(a+b=3\). The slope gives \(2a+b=5\). Subtracting, \(a=2\).`,
  },
  {
    id: 'tan-5b',
    subtopic: 'u2-tangent',
    level: 5,
    stem: tex`The line tangent to \(y=x^3\) at \(x=1\) crosses the curve again at what value of \(x\)?`,
    correct: tex`\(-2\)`,
    wrong: [tex`\(-1\)`, tex`\(\dfrac23\)`, tex`\(3\)`],
    explanation: tex`The tangent line is \(y=3x-2\). Solving \(x^3-3x+2=0\) gives \((x-1)^2(x+2)=0\), so the other point is at \(x=-2\).`,
  },

  // ===== Unit 3: Chain rule =====

  // --- Level 1 ---
  {
    id: 'chain-1a',
    subtopic: 'u3-chain',
    level: 1,
    stem: tex`\(\dfrac{d}{dx}\,(3x+1)^5=\)`,
    correct: tex`\(15(3x+1)^4\)`,
    wrong: [tex`\(3(3x+1)^4\)`, tex`\(5(3x+1)^4\)`, tex`\(15x^4\)`],
    explanation: tex`Differentiate the outer power, then multiply by the derivative of the inside: \(5(3x+1)^4\cdot3\).`,
  },
  {
    id: 'chain-1b',
    subtopic: 'u3-chain',
    level: 1,
    stem: tex`If \(y=\sin(4x)\), then \(\dfrac{dy}{dx}=\)`,
    correct: tex`\(4\cos(4x)\)`,
    wrong: [tex`\(\cos(4x)\)`, tex`\(-4\cos(4x)\)`, tex`\(4\cos x\)`],
    explanation: tex`The derivative of the outer sine is cosine, and the derivative of the inside \(4x\) is \(4\).`,
  },

  // --- Level 2 ---
  {
    id: 'chain-2a',
    subtopic: 'u3-chain',
    level: 2,
    stem: tex`If \(f(x)=e^{x^2}\), then \(f'(x)=\)`,
    correct: tex`\(2xe^{x^2}\)`,
    wrong: [tex`\(e^{x^2}\)`, tex`\(e^{2x}\)`, tex`\(x^2e^{x^2-1}\)`],
    explanation: tex`The derivative of \(e^u\) is \(e^u\) times \(u'\). Here \(u=x^2\) and \(u'=2x\).`,
  },
  {
    id: 'chain-2b',
    subtopic: 'u3-chain',
    level: 2,
    stem: tex`If \(f(x)=\sqrt{x^2+9}\), then \(f'(4)=\)`,
    correct: tex`\(\dfrac45\)`,
    wrong: [tex`\(\dfrac{1}{10}\)`, tex`\(\dfrac85\)`, tex`\(5\)`],
    explanation: tex`\(f'(x)=\dfrac{x}{\sqrt{x^2+9}}\), so \(f'(4)=\dfrac45\). The value \(5\) is \(f(4)\).`,
  },

  // --- Level 3 ---
  {
    id: 'chain-3a',
    subtopic: 'u3-chain',
    level: 3,
    figure: {
      type: 'table',
      rows: [
        [tex`\(x\)`, 1, 3],
        [tex`\(f(x)\)`, 6, 2],
        [tex`\(f'(x)\)`, 4, 5],
        [tex`\(g(x)\)`, 3, 7],
        [tex`\(g'(x)\)`, -2, 8],
      ],
    },
    stem: tex`If \(h(x)=f(g(x))\), what is \(h'(1)\)?`,
    correct: tex`\(-10\)`,
    wrong: [tex`\(-8\)`, tex`\(5\)`, tex`\(40\)`],
    explanation: tex`\(h'(1)=f'(g(1))\cdot g'(1)=f'(3)\cdot(-2)=5(-2)=-10\). Evaluate \(f'\) at \(g(1)\), not at \(1\).`,
  },
  {
    id: 'chain-3b',
    subtopic: 'u3-chain',
    level: 3,
    stem: tex`If \(y=\ln(\cos x)\), then \(\dfrac{dy}{dx}=\)`,
    correct: tex`\(-\tan x\)`,
    wrong: [tex`\(\tan x\)`, tex`\(\sec x\)`, tex`\(-\cot x\)`],
    explanation: tex`\(\dfrac{1}{\cos x}\cdot(-\sin x)=-\tan x\).`,
  },

  // --- Level 4 ---
  {
    id: 'chain-4a',
    subtopic: 'u3-chain',
    level: 4,
    stem: tex`If \(y=\sin^3(2x)\), then \(\dfrac{dy}{dx}=\)`,
    correct: tex`\(6\sin^2(2x)\cos(2x)\)`,
    wrong: [tex`\(3\sin^2(2x)\)`, tex`\(3\sin^2(2x)\cos(2x)\)`, tex`\(6\cos^2(2x)\)`],
    explanation: tex`There are three layers: the cube, the sine and \(2x\). The result is \(3\sin^2(2x)\cdot\cos(2x)\cdot2\).`,
  },
  {
    id: 'chain-4b',
    subtopic: 'u3-chain',
    level: 4,
    stem: tex`Let \(h(x)=f(x^2)\). If \(f'(4)=3\), what is \(h'(2)\)?`,
    correct: tex`\(12\)`,
    wrong: [tex`\(3\)`, tex`\(6\)`, tex`\(48\)`],
    explanation: tex`\(h'(x)=f'(x^2)\cdot2x\), so \(h'(2)=f'(4)\cdot4=12\).`,
  },

  // --- Level 5 ---
  {
    id: 'chain-5a',
    subtopic: 'u3-chain',
    level: 5,
    stem: tex`If \(y=e^{\sin(x^2)}\), then \(\dfrac{dy}{dx}=\)`,
    correct: tex`\(2x\cos(x^2)\,e^{\sin(x^2)}\)`,
    wrong: [tex`\(\cos(x^2)\,e^{\sin(x^2)}\)`, tex`\(2x\cos(x^2)\,e^{\cos(x^2)}\)`, tex`\(e^{2x\cos(x^2)}\)`],
    explanation: tex`Work from the outside in: \(e^{\sin(x^2)}\), times \(\cos(x^2)\), times \(2x\).`,
  },
  {
    id: 'chain-5b',
    subtopic: 'u3-chain',
    level: 5,
    stem: tex`Let \(h(x)=[f(2x)]^3\). If \(f(2)=3\) and \(f'(2)=-1\), what is \(h'(1)\)?`,
    correct: tex`\(-54\)`,
    wrong: [tex`\(-27\)`, tex`\(6\)`, tex`\(54\)`],
    explanation: tex`\(h'(x)=3[f(2x)]^2\cdot f'(2x)\cdot2\). At \(x=1\): \(3(9)(-1)(2)=-54\).`,
  },

  // ===== Unit 3: Implicit differentiation =====

  // --- Level 1 ---
  {
    id: 'imp-1a',
    subtopic: 'u3-implicit',
    level: 1,
    stem: tex`If \(x^2+y^2=25\), then \(\dfrac{dy}{dx}=\)`,
    correct: tex`\(-\dfrac{x}{y}\)`,
    wrong: [tex`\(\dfrac{x}{y}\)`, tex`\(-\dfrac{y}{x}\)`, tex`\(-2x\)`],
    explanation: tex`Differentiate both sides: \(2x+2y\dfrac{dy}{dx}=0\), so \(\dfrac{dy}{dx}=-\dfrac{x}{y}\).`,
  },
  {
    id: 'imp-1b',
    subtopic: 'u3-implicit',
    level: 1,
    stem: tex`If \(y\) is a differentiable function of \(x\), then \(\dfrac{d}{dx}\,(y^3)=\)`,
    correct: tex`\(3y^2\dfrac{dy}{dx}\)`,
    wrong: [tex`\(3y^2\)`, tex`\(3x^2\)`, tex`\(y^3\dfrac{dy}{dx}\)`],
    explanation: tex`By the chain rule, differentiate \(y^3\) with respect to \(y\), then multiply by \(\dfrac{dy}{dx}\).`,
  },

  // --- Level 2 ---
  {
    id: 'imp-2a',
    subtopic: 'u3-implicit',
    level: 2,
    stem: tex`What is the slope of the line tangent to \(x^2+y^2=25\) at \((3,4)\)?`,
    correct: tex`\(-\dfrac34\)`,
    wrong: [tex`\(-\dfrac43\)`, tex`\(\dfrac34\)`, tex`\(\dfrac43\)`],
    explanation: tex`\(\dfrac{dy}{dx}=-\dfrac{x}{y}\), which is \(-\dfrac34\) at \((3,4)\).`,
  },
  {
    id: 'imp-2b',
    subtopic: 'u3-implicit',
    level: 2,
    stem: tex`If \(xy=12\), then \(\dfrac{dy}{dx}=\)`,
    correct: tex`\(-\dfrac{y}{x}\)`,
    wrong: [tex`\(-\dfrac{x}{y}\)`, tex`\(\dfrac{y}{x}\)`, tex`\(12\)`],
    explanation: tex`By the product rule, \(y+x\dfrac{dy}{dx}=0\).`,
  },

  // --- Level 3 ---
  {
    id: 'imp-3a',
    subtopic: 'u3-implicit',
    level: 3,
    stem: tex`If \(x^2+xy+y^2=7\), what is \(\dfrac{dy}{dx}\) at \((1,2)\)?`,
    correct: tex`\(-\dfrac45\)`,
    wrong: [tex`\(-4\)`, tex`\(-\dfrac54\)`, tex`\(\dfrac45\)`],
    explanation: tex`Differentiating gives \(2x+y+x\,y'+2y\,y'=0\). At \((1,2)\): \(4+5y'=0\).`,
  },
  {
    id: 'imp-3b',
    subtopic: 'u3-implicit',
    level: 3,
    stem: tex`If \(y^3+2y=x\), then \(\dfrac{dy}{dx}=\)`,
    correct: tex`\(\dfrac{1}{3y^2+2}\)`,
    wrong: [tex`\(-\dfrac{1}{3y^2}\)`, tex`\(\dfrac{1}{3y^2}\)`, tex`\(3y^2+2\)`],
    explanation: tex`Differentiating gives \((3y^2+2)\dfrac{dy}{dx}=1\).`,
  },

  // --- Level 4 ---
  {
    id: 'imp-4a',
    subtopic: 'u3-implicit',
    level: 4,
    stem: tex`If \(\sin(xy)=x\), then \(\dfrac{dy}{dx}=\)`,
    correct: tex`\(\dfrac{1-y\cos(xy)}{x\cos(xy)}\)`,
    wrong: [
      tex`\(\dfrac{1}{x\cos(xy)}\)`,
      tex`\(\dfrac{1-\cos(xy)}{x\cos(xy)}\)`,
      tex`\(\dfrac{1+y\cos(xy)}{x\cos(xy)}\)`,
    ],
    explanation: tex`\(\cos(xy)\left(y+x\dfrac{dy}{dx}\right)=1\). The product rule is needed inside the chain rule.`,
  },
  {
    id: 'imp-4b',
    subtopic: 'u3-implicit',
    level: 4,
    stem: tex`Which is an equation of the line tangent to \(x^3+y^3=9\) at \((1,2)\)?`,
    correct: tex`\(y-2=-\dfrac14(x-1)\)`,
    wrong: [tex`\(y-2=\dfrac14(x-1)\)`, tex`\(y-2=-4(x-1)\)`, tex`\(y-1=-\dfrac14(x-2)\)`],
    explanation: tex`\(3x^2+3y^2y'=0\), so \(y'=-\dfrac{x^2}{y^2}=-\dfrac14\) at \((1,2)\).`,
  },

  // --- Level 5 ---
  {
    id: 'imp-5a',
    subtopic: 'u3-implicit',
    level: 5,
    stem: tex`At which points does the curve \(x^2-xy+y^2=3\) have a horizontal tangent line?`,
    correct: tex`\((1,2)\) and \((-1,-2)\)`,
    wrong: [
      tex`\((2,1)\) and \((-2,-1)\)`,
      tex`\((\sqrt3,0)\) and \((-\sqrt3,0)\)`,
      tex`\((1,-1)\) and \((-1,1)\)`,
    ],
    explanation: tex`\(y'=\dfrac{y-2x}{2y-x}\), which is \(0\) when \(y=2x\). Substituting gives \(3x^2=3\), so \(x=\pm1\). The points \((\pm2,\pm1)\) have vertical tangents.`,
  },
  {
    id: 'imp-5b',
    subtopic: 'u3-implicit',
    level: 5,
    stem: tex`If \(xe^y+y=2\), what is \(\dfrac{dy}{dx}\) at \((2,0)\)?`,
    correct: tex`\(-\dfrac13\)`,
    wrong: [tex`\(-1\)`, tex`\(-\dfrac12\)`, tex`\(\dfrac13\)`],
    explanation: tex`Differentiating gives \(e^y+xe^yy'+y'=0\). At \((2,0)\): \(1+3y'=0\).`,
  },

  // ===== Unit 3: Derivatives of inverse functions =====

  // --- Level 1 ---
  {
    id: 'inv-1a',
    subtopic: 'u3-inverse',
    level: 1,
    stem: tex`Let \(g\) be the inverse of \(f\). If \(f(2)=5\) and \(f'(2)=3\), what is \(g'(5)\)?`,
    correct: tex`\(\dfrac13\)`,
    wrong: [tex`\(-\dfrac13\)`, tex`\(\dfrac15\)`, tex`\(3\)`],
    explanation: tex`\(g'(5)=\dfrac{1}{f'(g(5))}=\dfrac{1}{f'(2)}=\dfrac13\).`,
  },
  {
    id: 'inv-1b',
    subtopic: 'u3-inverse',
    level: 1,
    stem: tex`Let \(g\) be the inverse of an increasing function \(f\) with \(f(4)=7\) and \(f'(4)=2\). Which statement is true?`,
    correct: tex`\(g(7)=4\) and \(g'(7)=\dfrac12\)`,
    wrong: [
      tex`\(g(7)=4\) and \(g'(7)=2\)`,
      tex`\(g(4)=7\) and \(g'(4)=\dfrac12\)`,
      tex`\(g(7)=\dfrac14\) and \(g'(7)=\dfrac12\)`,
    ],
    explanation: tex`The inverse swaps inputs and outputs, so \(g(7)=4\). Its slope there is the reciprocal of \(f'(4)\).`,
  },

  // --- Level 2 ---
  {
    id: 'inv-2a',
    subtopic: 'u3-inverse',
    level: 2,
    figure: {
      type: 'table',
      rows: [
        [tex`\(x\)`, 1, 2, 3],
        [tex`\(f(x)\)`, 2, 3, 6],
        [tex`\(f'(x)\)`, 4, 5, 7],
      ],
    },
    stem: tex`The function \(f\) is increasing and differentiable, and \(g\) is its inverse. What is \(g'(3)\)?`,
    correct: tex`\(\dfrac15\)`,
    wrong: [tex`\(\dfrac17\)`, tex`\(5\)`, tex`\(7\)`],
    explanation: tex`Since \(f(2)=3\), \(g(3)=2\). Then \(g'(3)=\dfrac{1}{f'(2)}=\dfrac15\).`,
  },
  {
    id: 'inv-2b',
    subtopic: 'u3-inverse',
    level: 2,
    stem: tex`Let \(f(x)=x^3+x\) and let \(g\) be its inverse. What is \(g'(2)\)?`,
    correct: tex`\(\dfrac14\)`,
    wrong: [tex`\(\dfrac{1}{13}\)`, tex`\(4\)`, tex`\(13\)`],
    explanation: tex`\(f(1)=2\), so \(g(2)=1\). Then \(g'(2)=\dfrac{1}{f'(1)}=\dfrac14\).`,
  },

  // --- Level 3 ---
  {
    id: 'inv-3a',
    subtopic: 'u3-inverse',
    level: 3,
    stem: tex`Let \(f(x)=2x+\cos x\) and let \(g\) be its inverse. What is \(g'(1)\)?`,
    correct: tex`\(\dfrac12\)`,
    wrong: [tex`\(1\)`, tex`\(2\)`, tex`\(\dfrac{1}{2-\sin 1}\)`],
    explanation: tex`\(f(0)=1\), so \(g(1)=0\). Since \(f'(0)=2-\sin0=2\), \(g'(1)=\dfrac12\).`,
  },
  {
    id: 'inv-3b',
    subtopic: 'u3-inverse',
    level: 3,
    stem: tex`Let \(g\) be the inverse of \(f\), with \(f(3)=8\) and \(f'(3)=-2\). Which is an equation of the line tangent to the graph of \(g\) at \(x=8\)?`,
    correct: tex`\(y-3=-\dfrac12(x-8)\)`,
    wrong: [tex`\(y-3=-2(x-8)\)`, tex`\(y-3=\dfrac12(x-8)\)`, tex`\(y-8=-\dfrac12(x-3)\)`],
    explanation: tex`The graph of \(g\) passes through \((8,3)\) with slope \(\dfrac{1}{f'(3)}=-\dfrac12\).`,
  },

  // --- Level 4 ---
  {
    id: 'inv-4a',
    subtopic: 'u3-inverse',
    level: 4,
    stem: tex`Let \(f(x)=x^5+3x-2\) and let \(g\) be its inverse. What is \(g'(2)\)?`,
    correct: tex`\(\dfrac18\)`,
    wrong: [tex`\(\dfrac{1}{83}\)`, tex`\(\dfrac12\)`, tex`\(8\)`],
    explanation: tex`Solve \(f(x)=2\): \(f(1)=2\), so \(g(2)=1\). Since \(f'(1)=5+3=8\), \(g'(2)=\dfrac18\).`,
  },
  {
    id: 'inv-4b',
    subtopic: 'u3-inverse',
    level: 4,
    stem: tex`Let \(g\) be the inverse of \(f\), with \(f(3)=5\) and \(f'(3)=4\). If \(h(x)=[g(x)]^2\), what is \(h'(5)\)?`,
    correct: tex`\(\dfrac32\)`,
    wrong: [tex`\(\dfrac12\)`, tex`\(\dfrac34\)`, tex`\(24\)`],
    explanation: tex`\(h'(5)=2g(5)\,g'(5)=2\cdot3\cdot\dfrac14=\dfrac32\).`,
  },

  // --- Level 5 ---
  {
    id: 'inv-5a',
    subtopic: 'u3-inverse',
    level: 5,
    stem: tex`Let \(f\) be increasing with \(f(2)=4\) and \(f'(2)=3\), and let \(g\) be its inverse. If \(h(x)=g(x^2)\), what is \(h'(2)\)?`,
    correct: tex`\(\dfrac43\)`,
    wrong: [tex`\(\dfrac13\)`, tex`\(\dfrac34\)`, tex`\(12\)`],
    explanation: tex`\(h'(x)=g'(x^2)\cdot2x\), so \(h'(2)=g'(4)\cdot4=\dfrac13\cdot4\).`,
  },
  {
    id: 'inv-5b',
    subtopic: 'u3-inverse',
    level: 5,
    stem: tex`Let \(f(x)=x^3+x\) and let \(g\) be its inverse. What is \(g''(2)\)?`,
    correct: tex`\(-\dfrac{3}{32}\)`,
    wrong: [tex`\(-\dfrac38\)`, tex`\(\dfrac{3}{32}\)`, tex`\(\dfrac16\)`],
    explanation: tex`\(g'(x)=\dfrac{1}{3[g(x)]^2+1}\), so \(g''(x)=\dfrac{-6g(x)\,g'(x)}{\left(3[g(x)]^2+1\right)^2}\). With \(g(2)=1\) and \(g'(2)=\dfrac14\): \(\dfrac{-6\cdot\frac14}{16}=-\dfrac{3}{32}\).`,
  },

  // ===== Unit 3: Derivatives of inverse trig functions =====

  // --- Level 1 ---
  {
    id: 'it-1a',
    subtopic: 'u3-inverse-trig',
    level: 1,
    stem: tex`\(\dfrac{d}{dx}\,\arcsin x=\)`,
    correct: tex`\(\dfrac{1}{\sqrt{1-x^2}}\)`,
    wrong: [tex`\(-\dfrac{1}{\sqrt{1-x^2}}\)`, tex`\(\dfrac{1}{1+x^2}\)`, tex`\(\dfrac{1}{\sqrt{1+x^2}}\)`],
    explanation: tex`The derivative of \(\arcsin x\) is \(\dfrac{1}{\sqrt{1-x^2}}\). The negative version belongs to \(\arccos x\).`,
  },
  {
    id: 'it-1b',
    subtopic: 'u3-inverse-trig',
    level: 1,
    stem: tex`\(\dfrac{d}{dx}\,\arctan x=\)`,
    correct: tex`\(\dfrac{1}{1+x^2}\)`,
    wrong: [tex`\(-\dfrac{1}{1+x^2}\)`, tex`\(\dfrac{1}{1-x^2}\)`, tex`\(\dfrac{1}{\sqrt{1-x^2}}\)`],
    explanation: tex`The derivative of \(\arctan x\) is \(\dfrac{1}{1+x^2}\).`,
  },

  // --- Level 2 ---
  {
    id: 'it-2a',
    subtopic: 'u3-inverse-trig',
    level: 2,
    stem: tex`If \(f(x)=\arctan(3x)\), then \(f'(x)=\)`,
    correct: tex`\(\dfrac{3}{1+9x^2}\)`,
    wrong: [tex`\(\dfrac{1}{1+9x^2}\)`, tex`\(\dfrac{3}{1+3x^2}\)`, tex`\(\dfrac{3}{1-9x^2}\)`],
    explanation: tex`Use \(\dfrac{u'}{1+u^2}\) with \(u=3x\). Square all of \(3x\).`,
  },
  {
    id: 'it-2b',
    subtopic: 'u3-inverse-trig',
    level: 2,
    stem: tex`If \(f(x)=\arccos x\), then \(f'\!\left(\dfrac12\right)=\)`,
    correct: tex`\(-\dfrac{2}{\sqrt3}\)`,
    wrong: [tex`\(-\dfrac43\)`, tex`\(-\dfrac45\)`, tex`\(\dfrac{2}{\sqrt3}\)`],
    explanation: tex`\(f'(x)=-\dfrac{1}{\sqrt{1-x^2}}\). At \(\dfrac12\) this is \(-\dfrac{1}{\sqrt{3/4}}=-\dfrac{2}{\sqrt3}\).`,
  },

  // --- Level 3 ---
  {
    id: 'it-3a',
    subtopic: 'u3-inverse-trig',
    level: 3,
    stem: tex`If \(y=\arcsin(x^2)\), then \(\dfrac{dy}{dx}=\)`,
    correct: tex`\(\dfrac{2x}{\sqrt{1-x^4}}\)`,
    wrong: [tex`\(\dfrac{1}{\sqrt{1-x^4}}\)`, tex`\(\dfrac{2x}{\sqrt{1-x^2}}\)`, tex`\(\dfrac{2x}{1+x^4}\)`],
    explanation: tex`Use \(\dfrac{u'}{\sqrt{1-u^2}}\) with \(u=x^2\), so \(u^2=x^4\).`,
  },
  {
    id: 'it-3b',
    subtopic: 'u3-inverse-trig',
    level: 3,
    stem: tex`What is the slope of the line tangent to \(y=\arctan x\) at \(x=\sqrt3\)?`,
    correct: tex`\(\dfrac14\)`,
    wrong: [tex`\(-\dfrac12\)`, tex`\(\dfrac12\)`, tex`\(\dfrac{\pi}{3}\)`],
    explanation: tex`The slope is \(\dfrac{1}{1+(\sqrt3)^2}=\dfrac14\). The value \(\dfrac{\pi}{3}\) is the \(y\)-coordinate.`,
  },

  // --- Level 4 ---
  {
    id: 'it-4a',
    subtopic: 'u3-inverse-trig',
    level: 4,
    stem: tex`If \(f(x)=x\arctan x\), then \(f'(x)=\)`,
    correct: tex`\(\arctan x+\dfrac{x}{1+x^2}\)`,
    wrong: [tex`\(\dfrac{1}{1+x^2}\)`, tex`\(\dfrac{x}{1+x^2}\)`, tex`\(\arctan x+\dfrac{1}{1+x^2}\)`],
    explanation: tex`By the product rule: \((1)\arctan x+x\cdot\dfrac{1}{1+x^2}\).`,
  },
  {
    id: 'it-4b',
    subtopic: 'u3-inverse-trig',
    level: 4,
    stem: tex`If \(y=\arctan(e^x)\), what is \(\dfrac{dy}{dx}\) at \(x=0\)?`,
    correct: tex`\(\dfrac12\)`,
    wrong: [tex`\(\dfrac{\pi}{4}\)`, tex`\(1\)`, tex`\(2\)`],
    explanation: tex`\(\dfrac{dy}{dx}=\dfrac{e^x}{1+e^{2x}}\), which is \(\dfrac12\) at \(x=0\). The value \(\dfrac{\pi}{4}\) is \(y(0)\).`,
  },

  // --- Level 5 ---
  {
    id: 'it-5a',
    subtopic: 'u3-inverse-trig',
    level: 5,
    stem: tex`If \(y=\arcsin(\sqrt{x})\) for \(0<x<1\), then \(\dfrac{dy}{dx}=\)`,
    correct: tex`\(\dfrac{1}{2\sqrt{x-x^2}}\)`,
    wrong: [tex`\(\dfrac{1}{\sqrt{1-x}}\)`, tex`\(\dfrac{1}{2\sqrt{x+x^2}}\)`, tex`\(\dfrac{1}{2\sqrt{x}\,(1+x)}\)`],
    explanation: tex`\(\dfrac{1}{\sqrt{1-x}}\cdot\dfrac{1}{2\sqrt{x}}=\dfrac{1}{2\sqrt{x-x^2}}\).`,
  },
  {
    id: 'it-5b',
    subtopic: 'u3-inverse-trig',
    level: 5,
    stem: tex`For \(x>0\), \(\dfrac{d}{dx}\left[\arctan x+\arctan\!\left(\dfrac1x\right)\right]=\)`,
    correct: tex`\(0\)`,
    wrong: [tex`\(1\)`, tex`\(\dfrac{1}{1+x^2}\)`, tex`\(\dfrac{2}{1+x^2}\)`],
    explanation: tex`The second term has derivative \(\dfrac{-1/x^2}{1+1/x^2}=-\dfrac{1}{x^2+1}\), which cancels the first.`,
  },

  // ===== Unit 3: Choosing and combining rules =====

  // --- Level 1 ---
  {
    id: 'mix-1a',
    subtopic: 'u3-combined',
    level: 1,
    stem: tex`Which rule do you apply first to differentiate \(y=x^2\sin(3x)\)?`,
    correct: 'The product rule',
    wrong: ['The chain rule', 'The quotient rule', 'The power rule alone'],
    explanation: tex`The expression is, as a whole, a product of \(x^2\) and \(\sin(3x)\). The chain rule is used afterward on \(\sin(3x)\).`,
  },
  {
    id: 'mix-1b',
    subtopic: 'u3-combined',
    level: 1,
    stem: tex`Which rule do you apply first to differentiate \(y=\sin\!\left(x^2e^x\right)\)?`,
    correct: 'The chain rule',
    wrong: ['The product rule', 'The quotient rule', 'The power rule alone'],
    explanation: tex`The outermost operation is sine, applied to \(x^2e^x\). The product rule is used afterward on the inside.`,
  },

  // --- Level 2 ---
  {
    id: 'mix-2a',
    subtopic: 'u3-combined',
    level: 2,
    stem: tex`If \(y=xe^{2x}\), then \(\dfrac{dy}{dx}=\)`,
    correct: tex`\(e^{2x}(1+2x)\)`,
    wrong: [tex`\(2e^{2x}\)`, tex`\(e^{2x}(1+x)\)`, tex`\(2xe^{2x}\)`],
    explanation: tex`Product rule, with the chain rule on \(e^{2x}\): \(e^{2x}+x\cdot2e^{2x}\).`,
  },
  {
    id: 'mix-2b',
    subtopic: 'u3-combined',
    level: 2,
    stem: tex`If \(y=x^2\sin(3x)\), then \(\dfrac{dy}{dx}=\)`,
    correct: tex`\(2x\sin(3x)+3x^2\cos(3x)\)`,
    wrong: [tex`\(2x\sin(3x)+x^2\cos(3x)\)`, tex`\(2x\sin(3x)-3x^2\cos(3x)\)`, tex`\(6x\cos(3x)\)`],
    explanation: tex`\(2x\sin(3x)+x^2\cdot3\cos(3x)\). The factor \(3\) comes from the chain rule.`,
  },

  // --- Level 3 ---
  {
    id: 'mix-3a',
    subtopic: 'u3-combined',
    level: 3,
    stem: tex`If \(y=\left(\dfrac{x}{x+1}\right)^4\), then \(\dfrac{dy}{dx}=\)`,
    correct: tex`\(\dfrac{4x^3}{(x+1)^5}\)`,
    wrong: [tex`\(\dfrac{4x^3}{(x+1)^3}\)`, tex`\(\dfrac{4x^3}{(x+1)^4}\)`, tex`\(\dfrac{4}{(x+1)^5}\)`],
    explanation: tex`\(4\left(\dfrac{x}{x+1}\right)^3\cdot\dfrac{1}{(x+1)^2}\): the chain rule, with the quotient rule for the inside.`,
  },
  {
    id: 'mix-3b',
    subtopic: 'u3-combined',
    level: 3,
    stem: tex`If \(y=\dfrac{e^{3x}}{x}\), then \(\dfrac{dy}{dx}=\)`,
    correct: tex`\(\dfrac{e^{3x}(3x-1)}{x^2}\)`,
    wrong: [tex`\(\dfrac{e^{3x}(1-3x)}{x^2}\)`, tex`\(\dfrac{e^{3x}(x-1)}{x^2}\)`, tex`\(3e^{3x}\)`],
    explanation: tex`\(\dfrac{3e^{3x}\cdot x-e^{3x}}{x^2}\).`,
  },

  // --- Level 4 ---
  {
    id: 'mix-4a',
    subtopic: 'u3-combined',
    level: 4,
    figure: {
      type: 'table',
      rows: [
        [tex`\(x\)`, 1, 2],
        [tex`\(f(x)\)`, 3, 5],
        [tex`\(f'(x)\)`, 4, 6],
        [tex`\(g(x)\)`, 7, -1],
        [tex`\(g'(x)\)`, 8, 2],
      ],
    },
    stem: tex`If \(h(x)=f(x)\,g(2x)\), what is \(h'(1)\)?`,
    correct: tex`\(8\)`,
    wrong: [tex`\(-8\)`, tex`\(2\)`, tex`\(40\)`],
    explanation: tex`\(h'(1)=f'(1)\,g(2)+f(1)\cdot2g'(2)=(4)(-1)+(3)(2)(2)=8\).`,
  },
  {
    id: 'mix-4b',
    subtopic: 'u3-combined',
    level: 4,
    stem: tex`If \(y=x\ln(x^2+1)\), then \(\dfrac{dy}{dx}=\)`,
    correct: tex`\(\ln(x^2+1)+\dfrac{2x^2}{x^2+1}\)`,
    wrong: [
      tex`\(\ln(x^2+1)+\dfrac{x}{x^2+1}\)`,
      tex`\(\ln(x^2+1)+\dfrac{2x}{x^2+1}\)`,
      tex`\(\dfrac{2x}{x^2+1}\)`,
    ],
    explanation: tex`Product rule, with the chain rule on the logarithm: \(\ln(x^2+1)+x\cdot\dfrac{2x}{x^2+1}\).`,
  },

  // --- Level 5 ---
  {
    id: 'mix-5a',
    subtopic: 'u3-combined',
    level: 5,
    stem: tex`If \(y=\ln(\sec x+\tan x)\), then \(\dfrac{dy}{dx}=\)`,
    correct: tex`\(\sec x\)`,
    wrong: [tex`\(\tan x\)`, tex`\(\sec x\tan x\)`, tex`\(\dfrac{1}{\sec x+\tan x}\)`],
    explanation: tex`\(\dfrac{\sec x\tan x+\sec^2x}{\sec x+\tan x}\). Factor \(\sec x\) from the numerator and cancel.`,
  },
  {
    id: 'mix-5b',
    subtopic: 'u3-combined',
    level: 5,
    figure: {
      type: 'table',
      rows: [
        [tex`\(x\)`, 2, 3],
        [tex`\(f(x)\)`, 1, 4],
        [tex`\(f'(x)\)`, 7, 5],
        [tex`\(g(x)\)`, 3, 6],
        [tex`\(g'(x)\)`, -2, 9],
      ],
    },
    stem: tex`If \(h(x)=\dfrac{f(g(x))}{x}\), what is \(h'(2)\)?`,
    correct: tex`\(-6\)`,
    wrong: [tex`\(-10\)`, tex`\(-4\)`, tex`\(\dfrac32\)`],
    explanation: tex`The numerator \(u=f(g(x))\) has \(u(2)=f(3)=4\) and \(u'(2)=f'(3)\,g'(2)=-10\). Then \(h'(2)=\dfrac{(-10)(2)-4}{4}=-6\).`,
  },

  // ===== Unit 3: Higher-order derivatives =====

  // --- Level 1 ---
  {
    id: 'hi-1a',
    subtopic: 'u3-higher',
    level: 1,
    stem: tex`If \(f(x)=x^4\), then \(f''(x)=\)`,
    correct: tex`\(12x^2\)`,
    wrong: [tex`\(4x^3\)`, tex`\(12x^3\)`, tex`\(24x\)`],
    explanation: tex`Differentiate twice: \(f'(x)=4x^3\), then \(f''(x)=12x^2\).`,
  },
  {
    id: 'hi-1b',
    subtopic: 'u3-higher',
    level: 1,
    stem: tex`What is the second derivative of \(\sin x\)?`,
    correct: tex`\(-\sin x\)`,
    wrong: [tex`\(-\cos x\)`, tex`\(\cos x\)`, tex`\(\sin x\)`],
    explanation: tex`The first derivative is \(\cos x\), and the derivative of \(\cos x\) is \(-\sin x\).`,
  },

  // --- Level 2 ---
  {
    id: 'hi-2a',
    subtopic: 'u3-higher',
    level: 2,
    stem: tex`If \(f(x)=2x^3-5x^2\), then \(f''(2)=\)`,
    correct: tex`\(14\)`,
    wrong: [tex`\(-4\)`, tex`\(4\)`, tex`\(24\)`],
    explanation: tex`\(f''(x)=12x-10\), so \(f''(2)=14\). The values \(4\) and \(-4\) are \(f'(2)\) and \(f(2)\).`,
  },
  {
    id: 'hi-2b',
    subtopic: 'u3-higher',
    level: 2,
    stem: tex`If \(y=e^{2x}\), then \(\dfrac{d^2y}{dx^2}=\)`,
    correct: tex`\(4e^{2x}\)`,
    wrong: [tex`\(e^{2x}\)`, tex`\(2e^{2x}\)`, tex`\(4x^2e^{2x}\)`],
    explanation: tex`Each differentiation brings out a factor of \(2\) by the chain rule.`,
  },

  // --- Level 3 ---
  {
    id: 'hi-3a',
    subtopic: 'u3-higher',
    level: 3,
    stem: tex`If \(f(x)=\ln x\), then \(f''(x)=\)`,
    correct: tex`\(-\dfrac{1}{x^2}\)`,
    wrong: [tex`\(-\dfrac1x\)`, tex`\(\dfrac1x\)`, tex`\(\dfrac{1}{x^2}\)`],
    explanation: tex`\(f'(x)=x^{-1}\), so \(f''(x)=-x^{-2}\).`,
  },
  {
    id: 'hi-3b',
    subtopic: 'u3-higher',
    level: 3,
    stem: tex`If \(f(x)=x\sin x\), then \(f''(x)=\)`,
    correct: tex`\(2\cos x-x\sin x\)`,
    wrong: [tex`\(2\cos x+x\sin x\)`, tex`\(\cos x-x\sin x\)`, tex`\(-\sin x\)`],
    explanation: tex`\(f'(x)=\sin x+x\cos x\). Then \(f''(x)=\cos x+\cos x-x\sin x\).`,
  },

  // --- Level 4 ---
  {
    id: 'hi-4a',
    subtopic: 'u3-higher',
    level: 4,
    stem: tex`If \(f(x)=(3x-1)^4\), then \(f''(1)=\)`,
    correct: tex`\(432\)`,
    wrong: [tex`\(48\)`, tex`\(96\)`, tex`\(144\)`],
    explanation: tex`\(f'(x)=12(3x-1)^3\) and \(f''(x)=108(3x-1)^2\), so \(f''(1)=108\cdot4=432\).`,
  },
  {
    id: 'hi-4b',
    subtopic: 'u3-higher',
    level: 4,
    stem: tex`What is the 50th derivative of \(\cos x\)?`,
    correct: tex`\(-\cos x\)`,
    wrong: [tex`\(-\sin x\)`, tex`\(\cos x\)`, tex`\(\sin x\)`],
    explanation: tex`The derivatives of \(\cos x\) repeat every four steps. Since \(50=4\cdot12+2\), the 50th equals the second derivative, \(-\cos x\).`,
  },

  // --- Level 5 ---
  {
    id: 'hi-5a',
    subtopic: 'u3-higher',
    level: 5,
    stem: tex`If \(x^2+y^2=25\) and \(y\ne0\), then \(\dfrac{d^2y}{dx^2}=\)`,
    correct: tex`\(-\dfrac{25}{y^3}\)`,
    wrong: [tex`\(-\dfrac{x}{y}\)`, tex`\(-\dfrac1y\)`, tex`\(\dfrac{25}{y^3}\)`],
    explanation: tex`From \(y'=-\dfrac{x}{y}\), \(y''=-\dfrac{y-xy'}{y^2}=-\dfrac{y^2+x^2}{y^3}=-\dfrac{25}{y^3}\).`,
  },
  {
    id: 'hi-5b',
    subtopic: 'u3-higher',
    level: 5,
    stem: tex`If \(f(x)=xe^x\), what is the 10th derivative of \(f\)?`,
    correct: tex`\((x+10)e^x\)`,
    wrong: [tex`\((x+9)e^x\)`, tex`\(10e^x\)`, tex`\(xe^x+10\)`],
    explanation: tex`\(f'(x)=(x+1)e^x\) and \(f''(x)=(x+2)e^x\). Each differentiation adds \(1\) inside the parentheses.`,
  },
];
