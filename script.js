function updateDeductionSymbol() {
    const type = document.getElementById('deductionType').value;
    const symbol = document.getElementById('deductionSymbol');
    const input = document.getElementById('deductionInput');
    
    if (type === 'percentage') {
        symbol.innerText = '%';
        input.placeholder = 'e.g. 10';
        if (input.value == '150000') input.value = '';
    } else {
        symbol.innerText = '₹';
        input.placeholder = 'e.g. 150,000';
    }
}

function formatCurrency(amount) {
    return '₹' + amount.toLocaleString('en-IN');
}

function animateValue(obj, start, end, duration) {
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        
        // ease out quad
        const easeProgress = progress * (2 - progress);
        const current = Math.floor(easeProgress * (end - start) + start);
        
        obj.innerText = formatCurrency(current);
        if (progress < 1) {
            window.requestAnimationFrame(step);
        } else {
            obj.innerText = formatCurrency(end);
            obj.classList.add('count-up');
            setTimeout(() => obj.classList.remove('count-up'), 300);
        }
    };
    window.requestAnimationFrame(step);
}

function calculateFinance() {
    const salaryInput = document.getElementById('salaryInput');
    const sal = parseFloat(salaryInput.value);
    
    if (isNaN(sal) || sal <= 0) {
        // Shake animation for error
        salaryInput.parentElement.style.animation = 'shake 0.4s ease-in-out';
        setTimeout(() => {
            salaryInput.parentElement.style.animation = '';
        }, 400);
        return;
    }

    const deductionInput = document.getElementById('deductionInput');
    let dedVal = parseFloat(deductionInput.value);
    if (isNaN(dedVal) || dedVal < 0) dedVal = 0;

    const dedType = document.getElementById('deductionType').value;
    let ded = 0;
    
    if (dedType === 'percentage') {
        ded = sal * (dedVal / 100);
    } else {
        ded = dedVal;
    }

    let sav = sal - ded;
    if (sav < 0) sav = 0; // Prevent negative savings if salary < deduction

    let tax = 0;

    if (sal <= 500000) {
        tax = sal * 0.10;
    } else if (sal <= 1000000) {
        tax = sal * 0.20;
    } else {
        tax = sal * 0.30;
    }
    
    const finalSal = sal - tax;

    // UI Update
    const resultsArea = document.getElementById('resultsArea');
    
    // Check if it's the first time calculating
    const isFirstTime = resultsArea.classList.contains('hidden');
    
    if (isFirstTime) {
        resultsArea.classList.remove('hidden');
        resultsArea.classList.add('show');
    }

    // Animate values
    const dedEl = document.getElementById('deductionVal');
    const savEl = document.getElementById('savVal');
    const taxEl = document.getElementById('taxVal');
    const finalSalEl = document.getElementById('finalSalVal');
    
    // Get previous values if any, otherwise 0
    const prevDed = parseInt(dedEl.getAttribute('data-val') || 0);
    const prevSav = parseInt(savEl.getAttribute('data-val') || 0);
    const prevTax = parseInt(taxEl.getAttribute('data-val') || 0);
    const prevFinal = parseInt(finalSalEl.getAttribute('data-val') || 0);

    animateValue(dedEl, prevDed, ded, 800);
    animateValue(savEl, prevSav, sav, 800);
    animateValue(taxEl, prevTax, tax, 800);
    animateValue(finalSalEl, prevFinal, finalSal, 1000);

    // Store current values for next animation
    dedEl.setAttribute('data-val', ded);
    savEl.setAttribute('data-val', sav);
    taxEl.setAttribute('data-val', tax);
    finalSalEl.setAttribute('data-val', finalSal);
}

// Add shake animation to CSS dynamically for validation errors
const style = document.createElement('style');
style.innerHTML = `
@keyframes shake {
    0%, 100% { transform: translateX(0); }
    25% { transform: translateX(-8px); border-color: #ef4444; }
    50% { transform: translateX(8px); }
    75% { transform: translateX(-8px); border-color: #ef4444; }
}
`;
document.head.appendChild(style);

// Allow pressing Enter to calculate
document.getElementById('salaryInput').addEventListener('keypress', function (e) {
    if (e.key === 'Enter') {
        calculateFinance();
    }
});
