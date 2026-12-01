const { spawnSync } = require('node:child_process');
const path = require('node:path');
const { calculate } = require('../calculator');

describe('calculate', () => {
  test.each([
    ['image addition example', '2', '+', '3', 5],
    ['image subtraction example', '10', '-', '4', 6],
    ['image multiplication example', '45', '*', '2', 90],
    ['image division example', '20', '/', '5', 4],
  ])('handles the %s', (_description, left, operator, right, expected) => {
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
    expect(() => calculate('2', '%', '3')).toThrow(
      'Unsupported operation. Use +, -, *, or /.'
    );
  });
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
