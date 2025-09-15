// Elements
const metricBtn = document.getElementById('metricBtn');
const imperialBtn = document.getElementById('imperialBtn');
const weight = document.getElementById('weight');
const weightUnit = document.getElementById('weightUnit');
const heightMetric = document.getElementById('heightMetric');
const heightImperial = document.getElementById('heightImperial');
const heightCm = document.getElementById('heightCm');
const heightFt = document.getElementById('heightFt');
const heightIn = document.getElementById('heightIn');
const calc = document.getElementById('calc');
const reset = document.getElementById('reset');
const bmiVal = document.getElementById('bmiVal');
const cat = document.getElementById('cat');
const interpret = document.getElementById('interpret');
const prog = document.getElementById('prog');
const copyBtn = document.getElementById('copyBtn');

let unit = 'metric';

function setUnit(u){
  unit = u;
  if(u==='metric'){
    metricBtn.classList.add('active');
    metricBtn.setAttribute('aria-selected','true');
    imperialBtn.classList.remove('active');
    imperialBtn.setAttribute('aria-selected','false');
    heightMetric.style.display='flex';
    heightImperial.style.display='none';
    weightUnit.textContent='kg';
    weight.placeholder = 'e.g. 70';
  } else {
    imperialBtn.classList.add('active');
    imperialBtn.setAttribute('aria-selected','true');
    metricBtn.classList.remove('active');
    metricBtn.setAttribute('aria-selected','false');
    heightMetric.style.display='none';
    heightImperial.style.display='block';
    weightUnit.textContent='lbs';
    weight.placeholder = 'e.g. 154';
  }
  // clear results when switching
  clearResult(false);
}

metricBtn.addEventListener('click', () => setUnit('metric'));
imperialBtn.addEventListener('click', () => setUnit('imperial'));

function clamp(n, min, max){return Math.max(min, Math.min(max, n));}

function calculateBMI(){
  let w = parseFloat(weight.value);
  if(Number.isNaN(w) || w <= 0){ alert('Please enter a valid weight.'); weight.focus(); return; }

  let bmi;
  if(unit==='metric'){
    let hCm = parseFloat(heightCm.value);
    if(Number.isNaN(hCm) || hCm <= 0){ alert('Please enter a valid height in cm.'); heightCm.focus(); return; }
    let hM = hCm / 100;
    bmi = w / (hM * hM);
  } else {
    let ft = parseFloat(heightFt.value) || 0;
    let inch = parseFloat(heightIn.value) || 0;
    let totalIn = ft * 12 + inch;
    if(totalIn <= 0){ alert('Please enter a valid height in feet and inches.'); heightFt.focus(); return; }
    bmi = 703 * w / (totalIn * totalIn);
  }
  bmi = Math.round(bmi * 10)/10; 
  displayResult(bmi);
}

function displayResult(bmi){
  bmiVal.textContent = bmi.toFixed(1);
  const {category, color, advice} = interpretBMI(bmi);
  cat.textContent = category;
  cat.style.background = color.background;
  cat.style.color = color.text || '#001018';
  interpret.textContent = advice;

  const min = 10; const max = 40;
  const pct = clamp((bmi - min) / (max - min), 0, 1);
  const circumference = 2 * Math.PI * 88;
  const dash = circumference * (1 - pct);
  prog.style.transition = 'stroke-dashoffset 900ms cubic-bezier(.2,.9,.3,1)';
  prog.style.strokeDashoffset = dash;

  prog.style.filter = category === 'Normal' ? 'saturate(120%)' : '';
  prog.setAttribute('aria-valuenow', bmi);
}

function interpretBMI(bmi){
  if(bmi < 18.5) return {category:'Underweight', color:{background:'rgba(96,165,250,0.12)', text:'#0369a1'}, advice:'You are underweight. Consider consulting a healthcare professional for advice on healthy weight gain.'};
  if(bmi < 25) return {category:'Normal', color:{background:'rgba(110,231,183,0.12)', text:'#044e32'}, advice:'Your BMI is in the normal range. Keep up a balanced diet and regular physical activity.'};
  if(bmi < 30) return {category:'Overweight', color:{background:'rgba(250,204,21,0.12)', text:'#6b4700'}, advice:'You are overweight. A combination of diet and exercise can help; consider speaking with a healthcare professional.'};
  return {category:'Obesity', color:{background:'rgba(255,99,99,0.12)', text:'#6b0b0b'}, advice:'Your BMI is in the obesity range. Please consult a healthcare professional for personalized guidance.'};
}

function clearResult(full=true){
  bmiVal.textContent = '—';
  cat.textContent = 'No data';
  cat.style.background = 'transparent';
  cat.style.color = 'var(--muted)';
  interpret.textContent = 'Enter your data and press Calculate to see the BMI and category.';
  prog.style.transition = 'stroke-dashoffset 600ms ease';
  prog.style.strokeDashoffset = 2 * Math.PI * 88;
  if(full){ weight.value=''; heightCm.value=''; heightFt.value=''; heightIn.value=''; }
}

calc.addEventListener('click', calculateBMI);
reset.addEventListener('click', ()=>{ clearResult(true); });

copyBtn.addEventListener('click', async ()=>{
  const text = `BMI: ${bmiVal.textContent} — ${cat.textContent}`;
  try{
    await navigator.clipboard.writeText(text);
    copyBtn.textContent = 'Copied!';
    setTimeout(()=>copyBtn.textContent='Copy Result',1300);
  }catch(e){
    alert('Copy failed. Your browser may not support clipboard API.');
  }
});

(function init(){
  const circumference = 2 * Math.PI * 88;
  prog.style.strokeDasharray = circumference;
  prog.style.strokeDashoffset = circumference;
  prog.setAttribute('role','progressbar');
  prog.setAttribute('aria-valuemin','10');
  prog.setAttribute('aria-valuemax','40');
  setUnit('metric');
})();