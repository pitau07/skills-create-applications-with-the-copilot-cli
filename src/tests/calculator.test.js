const { spawnSync } = require('node:child_process');
const path = require('node:path');
const { calculate, modulo, power, squareRoot } = require('../calculator');

describe('calculate', () => {
  test.each([
    ['image addition example', '2', '+', '3', 5],
    ['image subtraction example', '10', '-', '4', 6],
    ['image multiplication example', '45', '*', '2', 90],
    ['image division example', '20', '/', '5', 4],
  ])('handles the %s', (_description, left, operator, right, expected) => {
    expect(calculate(left, operator, right)).toBe(expected);
  });

  test.each([
    ['10', '%', '3', 1],
    ['-10', '%', '3', -1],
    ['2', '**', '3', 8],
    ['2', '**', '-2', 0.25],
  ])('supports the %s %s %s operation', (left, operator, right, expected) => {
    expect(calculate(left, operator, right)).toBe(expected);
  });

  test('supports decimal operands', () => {
    expect(calculate('0.1', '+', '0.2')).toBeCloseTo(0.3);
    expect(calculate('5.5', '-', '2.25')).toBe(3.25);
    expect(calculate('1.5', '*', '2')).toBe(3);
    expect(calculate('7.5', '/', '2.5')).toBe(3);
  });

  test('supports negative operands and zero', () => {
    expect(calculate('-2', '+', '3')).toBe(1);
    expect(calculate('3', '-', '5')).toBe(-2);
    expect(calculate('-4', '*', '2')).toBe(-8);
    expect(calculate('-8', '/', '2')).toBe(-4);
    expect(calculate('0', '*', '5')).toBe(0);
  });

  test.each(['0', '-0'])('rejects division by zero (%s)', (divisor) => {
    expect(() => calculate('10', '/', divisor)).toThrow('Cannot divide by zero.');
  });

  test('rejects modulo by zero', () => {
    expect(() => calculate('10', '%', '0')).toThrow('Cannot take modulo by zero.');
  });

  test.each([
    ['', '1'],
    ['1', ' '],
    ['not a number', '1'],
    ['1', 'NaN'],
    ['Infinity', '1'],
    ['1', '-Infinity'],
  ])('rejects invalid operands (%p, %p)', (left, right) => {
    expect(() => calculate(left, '+', right)).toThrow('Operands must');
  });

  test('rejects unsupported operators', () => {
    expect(() => calculate('2', 'unknown', '3')).toThrow(
      'Unsupported operation. Use +, -, *, /, %, or **.'
    );
  });
});

describe('modulo', () => {
  test('returns the remainder of two operands', () => {
    expect(modulo(10, 3)).toBe(1);
    expect(modulo(10.5, 2)).toBe(0.5);
  });

  test('rejects a zero divisor', () => {
    expect(() => modulo(10, 0)).toThrow('Cannot take modulo by zero.');
  });
});

describe('power', () => {
  test('raises a base to an exponent', () => {
    expect(power(2, 3)).toBe(8);
    expect(power(2, -2)).toBe(0.25);
    expect(power(9, 0)).toBe(1);
  });
});

describe('squareRoot', () => {
  test('returns the square root of non-negative numbers', () => {
    expect(squareRoot(0)).toBe(0);
    expect(squareRoot(9)).toBe(3);
    expect(squareRoot(16)).toBe(4);
    expect(squareRoot(2)).toBeCloseTo(Math.sqrt(2));
  });

  test('rejects negative numbers', () => {
    expect(() => squareRoot(-1)).toThrow(
      'Cannot take the square root of a negative number.'
    );
  });
});

test('matches the extended operations image examples', () => {
  expect(modulo(5, 2)).toBe(1);
  expect(power(2, 3)).toBe(8);
  expect(squareRoot(16)).toBe(4);
});

describe('CLI', () => {
  const calculatorPath = path.join(__dirname, '..', 'calculator.js');

  test('prints the result of an operation', () => {
    const result = spawnSync(process.execPath, [calculatorPath, '2', '+', '3'], {
      encoding: 'utf8',
    });

    expect(result.status).toBe(0);
    expect(result.stdout.trim()).toBe('5');
    expect(result.stderr).toBe('');
  });

  test.each([
    [['5', '%', '2'], '1'],
    [['2', '**', '3'], '8'],
    [['sqrt', '16'], '4'],
  ])('supports the CLI arguments %j', (args, expected) => {
    const result = spawnSync(process.execPath, [calculatorPath, ...args], {
      encoding: 'utf8',
    });

    expect(result.status).toBe(0);
    expect(result.stdout.trim()).toBe(expected);
  });

  test('reports a negative square root and exits unsuccessfully', () => {
    const result = spawnSync(process.execPath, [calculatorPath, 'sqrt', '-1'], {
      encoding: 'utf8',
    });

    expect(result.status).toBe(1);
    expect(result.stderr).toContain('Cannot take the square root of a negative number.');
  });

  test('reports division by zero and exits unsuccessfully', () => {
    const result = spawnSync(process.execPath, [calculatorPath, '10', '/', '0'], {
      encoding: 'utf8',
    });

    expect(result.status).toBe(1);
    expect(result.stderr).toContain('Cannot divide by zero.');
  });

  test('prints usage when arguments are missing', () => {
    const result = spawnSync(process.execPath, [calculatorPath], {
      encoding: 'utf8',
    });

    expect(result.status).toBe(1);
    expect(result.stderr).toContain('Usage:');
  });
});
