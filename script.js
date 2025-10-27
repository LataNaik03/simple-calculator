// script.js
document.addEventListener('DOMContentLoaded', () => {
  const screen = document.getElementById('screen');
  let expression = '';

  // helper: update visible screen (shorten if long)
  function updateScreen() {
    screen.textContent = expression === '' ? '0' : expression;
  }

  // safe evaluate: only allow digits, operators and dots
  function safeEvaluate(expr) {
    // disallow multiple consecutive operators (except minus for negative)
    if (/[^0-9+\-*/().\s]/.test(expr)) return 'Error';
    try {
      // Basic validation to prevent weird endings
      expr = expr.replace(/×/g, '*').replace(/÷/g, '/');
      // remove leading zeros like "00" only if not decimal and not part of number intentionally
      // Use Function to evaluate safely after validation
      const result = Function(`"use strict"; return (${expr})`)();
      if (result === Infinity || result === -Infinity || Number.isNaN(result)) return 'Error';
      return String(result);
    } catch (e) {
      return 'Error';
    }
  }

  // button clicks
  document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const action = btn.dataset.action;
      const val = btn.dataset.value;

      if (action === 'clear') {
        expression = '';
        updateScreen();
        return;
      }

      if (action === 'delete') {
        expression = expression.slice(0, -1);
        updateScreen();
        return;
      }

      if (action === 'equals') {
        if (expression.trim() === '') return;
        const res = safeEvaluate(expression);
        expression = (res === 'Error') ? '' : res;
        updateScreen();
        return;
      }

      // normal values (numbers, ., operators)
      if (val) {
        // Basic guard: avoid two operators in a row (except '-' after another operator)
        const last = expression.slice(-1);
        const operators = '+-*/';
        if (operators.includes(val)) {
          // don't add operator if expression empty (except '-')
          if (expression === '' && val !== '-') return;
          // prevent double operators
          if (operators.includes(last) && !(val === '-' && last !== '-')) {
            // replace last operator with new one
            expression = expression.slice(0, -1) + val;
            updateScreen();
            return;
          }
        }
        expression += val;
        updateScreen();
      }
    });
  });

  // keyboard support
  document.addEventListener('keydown', (e) => {
    const k = e.key;
    if ((/^[0-9]$/).test(k)) document.querySelector(`[data-value="${k}"]`)?.click();
    if (k === '.') document.querySelector(`[data-value="."]`)?.click();
    if (k === 'Enter' || k === '=') document.querySelector(`[data-action="equals"]`)?.click();
    if (k === 'Backspace') document.querySelector(`[data-action="delete"]`)?.click();
    if (k === 'Escape') document.querySelector(`[data-action="clear"]`)?.click();
    if (['+','-','*','/'].includes(k)) document.querySelector(`[data-value="${k}"]`)?.click();
  });
});
