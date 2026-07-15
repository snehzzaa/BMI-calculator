const form = document.getElementById('bmiForm');
const themeToggle = document.getElementById('themeToggle');
const unitButtons = document.querySelectorAll('[data-unit]');
const metricFields = document.querySelector('.metric-fields');
const imperialFields = document.querySelector('.imperial-fields');
const bmiValue = document.getElementById('bmiValue');
const statusPill = document.getElementById('statusPill');
const resultCopy = document.getElementById('resultCopy');
const resultCard = document.getElementById('resultCard');
const bmiPointer = document.getElementById('bmiPointer');
const pointerValue = document.getElementById('pointerValue');
const tipsList = document.getElementById('tipsList');
const resetButton = document.getElementById('resetButton');
const weightKg = document.getElementById('weightKg');
const heightCm = document.getElementById('heightCm');
const weightLb = document.getElementById('weightLb');
const heightFt = document.getElementById('heightFt');
const heightIn = document.getElementById('heightIn');

const bmiBands = [
  { label: 'Underweight', category: 'underweight', max: 18.5, color: '#4f46e5' },
  { label: 'Healthy', category: 'healthy', max: 24.9, color: '#168f5b' },
  { label: 'Overweight', category: 'overweight', max: 29.9, color: '#d97706' },
  { label: 'Obese', category: 'obese', max: 45, color: '#dc2626' },
];

const categoryDetails = {
  underweight: {
    title: 'Underweight',
    message: 'Your BMI is below the healthy range. Focus on building energy-dense meals and steady progress.',
    tips: [
      'Add calorie-rich meals with protein, whole grains, nuts, and healthy fats.',
      'Strength training can help build lean mass when paired with enough calories.',
      'If weight loss is unintentional, speak with a healthcare professional.',
    ],
  },
  healthy: {
    title: 'Healthy weight',
    message: 'Your BMI is in the healthy range. Keep your routine consistent to maintain it.',
    tips: [
      'Keep a balanced plate with vegetables, protein, fiber, and healthy fats.',
      'Aim for regular movement, including cardio and muscle-strengthening exercise.',
      'Track sleep and hydration because both support long-term health.',
    ],
  },
  overweight: {
    title: 'Overweight',
    message: 'Your BMI is above the healthy range. Small, sustainable changes can make a difference.',
    tips: [
      'Reduce sugary drinks and ultra-processed snacks where possible.',
      'Build meals around lean protein, vegetables, and portions you can keep up long term.',
      'Even 20-30 minutes of daily movement can improve results over time.',
    ],
  },
  obese: {
    title: 'Obese',
    message: 'Your BMI is well above the healthy range. A clinician can help you choose the safest next steps.',
    tips: [
      'Start with manageable goals, like consistent walks and portion awareness.',
      'Prioritize sleep, hydration, and regular meals before making bigger changes.',
      'Consider professional guidance for a personalized plan if weight loss is a goal.',
    ],
  },
};

const storageKeys = {
  theme: 'bmi-calculator-theme',
  unit: 'bmi-calculator-unit',
};

let activeUnit = localStorage.getItem(storageKeys.unit) || 'metric';
let activeTheme = localStorage.getItem(storageKeys.theme) || 'light';

function setTheme(theme) {
  activeTheme = theme;
  document.documentElement.dataset.theme = theme === 'dark' ? 'dark' : 'light';
  const icon = theme === 'dark' ? '☀️' : '🌙';
  const text = theme === 'dark' ? 'Light mode' : 'Dark mode';
  themeToggle.querySelector('.theme-toggle__icon').textContent = icon;
  themeToggle.querySelector('.theme-toggle__text').textContent = text;
  themeToggle.setAttribute('aria-pressed', String(theme === 'dark'));
  localStorage.setItem(storageKeys.theme, theme);
}

function setUnit(unit) {
  activeUnit = unit;
  unitButtons.forEach((button) => {
    const isActive = button.dataset.unit === unit;
    button.classList.toggle('is-active', isActive);
    button.setAttribute('aria-pressed', String(isActive));
  });

  metricFields.classList.toggle('is-hidden', unit !== 'metric');
  imperialFields.classList.toggle('is-hidden', unit !== 'imperial');

  weightKg.required = unit === 'metric';
  heightCm.required = unit === 'metric';
  weightLb.required = unit === 'imperial';
  heightFt.required = unit === 'imperial';
  heightIn.required = unit === 'imperial';

  localStorage.setItem(storageKeys.unit, unit);
}

function calculateBmi() {
  if (activeUnit === 'metric') {
    const weight = Number.parseFloat(weightKg.value);
    const height = Number.parseFloat(heightCm.value);

    if (!weight || !height) {
      return null;
    }

    const heightMeters = height / 100;
    return weight / (heightMeters * heightMeters);
  }

  const weight = Number.parseFloat(weightLb.value);
  const feet = Number.parseFloat(heightFt.value) || 0;
  const inches = Number.parseFloat(heightIn.value) || 0;
  const totalInches = feet * 12 + inches;

  if (!weight || !totalInches) {
    return null;
  }

  return (weight * 703) / (totalInches * totalInches);
}

function getCategory(bmi) {
  if (bmi < 18.5) {
    return 'underweight';
  }
  if (bmi < 25) {
    return 'healthy';
  }
  if (bmi < 30) {
    return 'overweight';
  }
  return 'obese';
}

function getMeterPosition(bmi) {
  const clamped = Math.max(15, Math.min(bmi, 40));
  return ((clamped - 15) / 25) * 100;
}

function renderTips(category) {
  const details = categoryDetails[category];
  tipsList.innerHTML = details.tips.map((tip) => `<li>${tip}</li>`).join('');
  resultCopy.textContent = details.message;
  statusPill.textContent = details.title;
}

function updateResult(bmi) {
  const rounded = bmi.toFixed(1);
  const category = getCategory(bmi);
  const details = categoryDetails[category];

  bmiValue.textContent = rounded;
  pointerValue.textContent = rounded;
  statusPill.textContent = details.title;
  resultCopy.textContent = details.message;
  resultCard.dataset.category = category;
  tipsList.innerHTML = details.tips.map((tip) => `<li>${tip}</li>`).join('');

  const position = getMeterPosition(bmi);
  bmiPointer.style.left = `${position}%`;
}

function resetResults() {
  bmiValue.textContent = '--';
  pointerValue.textContent = '--';
  statusPill.textContent = 'Awaiting input';
  resultCopy.textContent = 'Use the calculator to get your BMI, category, and personalized guidance.';
  resultCard.dataset.category = 'none';
  bmiPointer.style.left = '0%';
  tipsList.innerHTML = '';
}

unitButtons.forEach((button) => {
  button.addEventListener('click', () => setUnit(button.dataset.unit));
});

themeToggle.addEventListener('click', () => {
  setTheme(activeTheme === 'dark' ? 'light' : 'dark');
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const bmi = calculateBmi();

  if (bmi === null || Number.isNaN(bmi)) {
    resetResults();
    return;
  }

  updateResult(bmi);
});

resetButton.addEventListener('click', () => {
  form.reset();
  resetResults();
  if (activeUnit === 'metric') {
    weightKg.focus();
  } else {
    weightLb.focus();
  }
});

setTheme(activeTheme);
setUnit(activeUnit);
resetResults();
