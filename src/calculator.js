#!/usr/bin/env node

// Supports addition (+), subtraction (-), multiplication (*), division (/),
// modulo (%), exponentiation (**), and square root (sqrt).
function parseOperand(input) {
  const text = String(input);
  if (text.trim() === '') {
    throw new Error('Operands must be numbers.');
  }

  const value = Number(text);
  if (!Number.isFinite(value)) {
    throw new Error('Operands must be finite numbers.');
  }

  return value;
}

function modulo(a, b) {
  const dividend = parseOperand(a);
  const divisor = parseOperand(b);
  if (divisor === 0) {
    throw new Error('Cannot take modulo by zero.');
  }
  return dividend % divisor;
}

function power(base, exponent) {
  return parseOperand(base) ** parseOperand(exponent);
}

function squareRoot(n) {
  const value = parseOperand(n);
  if (value < 0) {
    throw new Error('Cannot take the square root of a negative number.');
  }
  return Math.sqrt(value);
}

function calculate(leftInput, operator, rightInput) {
  const left = parseOperand(leftInput);
  const right = parseOperand(rightInput);

  switch (operator) {
    case '+':
      return left + right;
    case '-':
      return left - right;
    case '*':
      return left * right;
    case '/':
      if (right === 0) {
        throw new Error('Cannot divide by zero.');
      }
      return left / right;
    case '%':
      return modulo(left, right);
    case '**':
      return power(left, right);
    default:
      throw new Error('Unsupported operation. Use +, -, *, /, %, or **.');
  }
}

if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.length === 2 && args[0] === 'sqrt') {
    try {
      console.log(squareRoot(args[1]));
    } catch (error) {
      console.error(error.message);
      process.exitCode = 1;
    }
  } else if (args.length === 3) {
    try {
      console.log(calculate(args[0], args[1], args[2]));
    } catch (error) {
      console.error(error.message);
      process.exitCode = 1;
    }
  } else {
    console.error(
      'Usage: node src/calculator.js <number> <+|-|*|/|%|**> <number> | sqrt <number>'
    );
    process.exitCode = 1;
  }
}

module.exports = { calculate, modulo, power, squareRoot };
