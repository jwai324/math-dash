// --- Helpers ---

function rand(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// --- Skill level configs ---

const LEVEL_DEFAULTS = {
  1: { ops: ['+'], min: 1, max: 10, mcRatio: 1.0 },
  2: { ops: ['+', '-'], min: 1, max: 20, mcRatio: 1.0 },
  3: { ops: ['+', '-', '×'], min: 1, max: 50, mcRatio: 0.5 },
  4: { ops: ['+', '-', '×', '÷'], min: 1, max: 100, mcRatio: 0.25 },
  5: { ops: ['+', '-', '×', '÷'], min: 1, max: 200, mcRatio: 0.0 },
};

export function getLevelDefaults(level) {
  return LEVEL_DEFAULTS[level] || LEVEL_DEFAULTS[3];
}

// --- Arithmetic question generation ---

function generateArithmeticQuestion(op, minNum, maxNum, level, timesTableNumbers) {
  let a, b, answer, text;

  switch (op) {
    case '+':
      a = rand(minNum, maxNum);
      b = rand(minNum, maxNum);
      answer = a + b;
      text = `${a} + ${b}`;
      break;

    case '-':
      a = rand(minNum, maxNum);
      b = rand(minNum, maxNum);
      if (level <= 3 && a < b) [a, b] = [b, a]; // no negatives for levels 1-3
      answer = a - b;
      text = `${a} − ${b}`;
      break;

    case '×': {
      if (timesTableNumbers && timesTableNumbers.length > 0) {
        // Times table mode: pick one of the selected numbers, multiply by 0-10
        a = timesTableNumbers[rand(0, timesTableNumbers.length - 1)];
        b = rand(0, 10);
        // Randomly swap order so it's not always N × small
        if (Math.random() < 0.5) [a, b] = [b, a];
      } else {
        const factorMax = level <= 4 ? Math.min(12, maxNum) : maxNum;
        a = rand(minNum, Math.min(factorMax, maxNum));
        b = rand(minNum, Math.min(factorMax, maxNum));
        if (level <= 4 && a > 12 && b > 12) {
          a = rand(minNum, 12);
        }
      }
      answer = a * b;
      text = `${a} × ${b}`;
      break;
    }

    case '÷': {
      if (timesTableNumbers && timesTableNumbers.length > 0) {
        // Times table mode: pick a selected number as divisor, quotient is 0-10
        b = timesTableNumbers[rand(0, timesTableNumbers.length - 1)];
        if (b === 0) b = 1; // avoid divide by zero
        answer = rand(0, 10); // quotient
        a = b * answer; // dividend
      } else {
        const divisorMax = level <= 4 ? Math.min(12, maxNum) : maxNum;
        b = rand(Math.max(1, minNum), Math.min(divisorMax, maxNum));
        answer = rand(minNum, Math.min(Math.floor(maxNum / Math.max(b, 1)), maxNum));
        a = b * answer;
        if (a === 0) { a = b; answer = 1; }
      }
      text = `${a} ÷ ${b}`;
      break;
    }

    default:
      a = rand(minNum, maxNum);
      b = rand(minNum, maxNum);
      answer = a + b;
      text = `${a} + ${b}`;
  }

  return { text, answer, type: 'arithmetic' };
}

// --- Pattern/sequence question generation ---

function generatePatternQuestion(level) {
  let sequence, answer, step;

  if (level <= 1) {
    const start = rand(1, 20);
    step = 1;
    sequence = Array.from({ length: 4 }, (_, i) => start + i * step);
    answer = start + 4 * step;
  } else if (level === 2) {
    step = [2, 5][rand(0, 1)];
    const start = rand(0, 10) * step;
    sequence = Array.from({ length: 4 }, (_, i) => start + i * step);
    answer = start + 4 * step;
  } else if (level === 3) {
    step = [2, 3, 5, 10][rand(0, 3)];
    const start = rand(0, 5) * step;
    sequence = Array.from({ length: 4 }, (_, i) => start + i * step);
    answer = start + 4 * step;
  } else if (level === 4) {
    const useDoubling = Math.random() < 0.3;
    if (useDoubling) {
      const start = rand(1, 5);
      sequence = [start, start * 2, start * 4, start * 8];
      answer = start * 16;
    } else {
      step = rand(2, 9);
      const start = rand(0, 5) * step;
      sequence = Array.from({ length: 4 }, (_, i) => start + i * step);
      answer = start + 4 * step;
    }
  } else {
    const pType = rand(0, 2);
    if (pType === 0) {
      step = rand(3, 15);
      const start = rand(1, 20);
      sequence = Array.from({ length: 4 }, (_, i) => start + i * step);
      answer = start + 4 * step;
    } else if (pType === 1) {
      const mult = rand(2, 3);
      const start = rand(1, 4);
      sequence = Array.from({ length: 4 }, (_, i) => start * Math.pow(mult, i));
      answer = start * Math.pow(mult, 4);
    } else {
      const a = rand(2, 5);
      const b = rand(3, 7);
      const start = rand(1, 10);
      sequence = [start, start + a, start + a + b, start + 2 * a + b];
      answer = start + 2 * a + 2 * b;
    }
  }

  const text = `What comes next?\n${sequence.join(', ')}, ?`;
  return { text, answer, type: 'pattern' };
}

// --- Multiple choice distractor generation ---

function generateDistractors(correctAnswer, count = 3) {
  const distractors = new Set();
  const abs = Math.abs(correctAnswer);
  const range = Math.max(5, Math.floor(abs * 0.3));

  const candidates = [
    correctAnswer + 1, correctAnswer - 1,
    correctAnswer + 2, correctAnswer - 2,
    correctAnswer + 10, correctAnswer - 10,
    correctAnswer * 2, Math.floor(correctAnswer / 2),
    correctAnswer + rand(1, range),
    correctAnswer - rand(1, range),
  ];

  for (const c of shuffle(candidates)) {
    if (c !== correctAnswer && !distractors.has(c)) {
      distractors.add(c);
    }
    if (distractors.size >= count) break;
  }

  let offset = 1;
  while (distractors.size < count) {
    if (correctAnswer + offset !== correctAnswer && !distractors.has(correctAnswer + offset)) {
      distractors.add(correctAnswer + offset);
    }
    if (correctAnswer - offset !== correctAnswer && !distractors.has(correctAnswer - offset)) {
      distractors.add(correctAnswer - offset);
    }
    offset++;
  }

  return [...distractors].slice(0, count);
}

// --- Main generator ---

export function generateQuestions(config) {
  const { skillLevel, operations, numberRange, questionCount, timesTableNumbers } = config;
  const levelDef = LEVEL_DEFAULTS[skillLevel] || LEVEL_DEFAULTS[3];
  const [minNum, maxNum] = numberRange;
  const questions = [];

  const hasPatterns = operations.includes('patterns');
  const arithmeticOps = operations.filter(op => op !== 'patterns');

  for (let i = 0; i < questionCount; i++) {
    let question;

    const usePattern = hasPatterns && (arithmeticOps.length === 0 || Math.random() < 0.2);

    if (usePattern) {
      question = generatePatternQuestion(skillLevel);
    } else if (arithmeticOps.length > 0) {
      const op = arithmeticOps[rand(0, arithmeticOps.length - 1)];
      question = generateArithmeticQuestion(op, minNum, maxNum, skillLevel, timesTableNumbers);
    } else {
      question = generatePatternQuestion(skillLevel);
    }

    const isMC = Math.random() < levelDef.mcRatio;

    if (isMC) {
      const distractors = generateDistractors(question.answer);
      question.choices = shuffle([question.answer, ...distractors]);
      question.format = 'mc';
    } else {
      question.format = 'fill';
    }

    questions.push(question);
  }

  return questions;
}