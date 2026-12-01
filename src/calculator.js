#!/usr/bin/env node

// Supports addition (+), subtraction (-), multiplication (*), and division (/).
function calculate(leftInput, operator, rightInput) {
  const leftText = String(leftInput);
  const rightText = String(rightInput);
  if (leftText.trim() === '' || rightText.trim() === '') {
    throw new Error('Operands must be numbers.');
  }

  const left = Number(leftText);
  const right = Number(rightText);

  if (!Number.isFinite(left) || !Number.isFinite(right)) {
    throw new Error('Operands must be finite numbers.');
  }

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
    default:
      throw new Error('Unsupported operation. Use +, -, *, or /.');
  }
}

if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.length !== 3) {
    console.error('Usage: node src/calculator.js <number> <+|-|*|/> <number>');
    process.exitCode = 1;
  } else {
    try {
      console.log(calculate(args[0], args[1], args[2]));
    } catch (error) {
      console.error(error.message);
      process.exitCode = 1;
    }
  }
}

module.exports = { calculate };
