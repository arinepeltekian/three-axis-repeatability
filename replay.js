'use strict';

const reference = 0.05;
const total = 30;
const axes = [
  {label: 'X', color: '#ff6860', trend: 0.0007, phase: 0},
  {label: 'Y', color: '#77baff', trend: -0.0005, phase: 1.4},
  {label: 'Z', color: '#ffc06a', trend: 0.0013, phase: 2.8},
];
for (const axis of axes) {
  axis.values = Array.from({length: total}, (_, i) =>
    i * axis.trend + 0.006 * (Math.sin(i * 0.81 + axis.phase) - Math.sin(axis.phase)));
}

const seek = document.getElementById('seek');
const play = document.getElementById('play');
const canvas = document.getElementById('chart');
const context = canvas.getContext('2d');
const summary = document.getElementById('summary');
const visible = new Set(axes);
let timer;

for (const axis of axes) {
  const label = document.createElement('label');
  const select = document.createElement('input');
  select.type = 'checkbox';
  select.checked = true;
  select.addEventListener('change', () => {
    if (select.checked) visible.add(axis);
    else visible.delete(axis);
    draw(Number(seek.value));
  });
  label.style.color = axis.color;
  label.append(select, ' ' + axis.label);
  document.getElementById('axes').append(label);
}

function draw(count) {
  const {width, height} = canvas.getBoundingClientRect();
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  const left = 55, right = width - 18, top = 20, bottom = height - 32;
  const x = i => left + i * (right - left) / (total - 1);
  const y = value => top + (0.06 - value) * (bottom - top) / 0.12;
  context.font = '12px system-ui';
  context.fillStyle = '#c6cdd4';
  for (const tick of [-reference, -0.025, 0, 0.025, reference]) {
    const isReference = Math.abs(tick) === reference;
    context.strokeStyle = isReference ? '#f4f5f6' : '#36414c';
    context.setLineDash(isReference ? [5, 5] : []);
    context.beginPath();
    context.moveTo(left, y(tick));
    context.lineTo(right, y(tick));
    context.stroke();
    context.fillText(tick.toFixed(3), 5, y(tick) + 4);
  }
  for (const i of [0, 9, 19, 29]) context.fillText(String(i + 1), x(i) - 5, bottom + 22);
  for (const axis of visible) {
    context.strokeStyle = context.fillStyle = axis.color;
    context.lineWidth = 2;
    context.setLineDash([]);
    context.beginPath();
    axis.values.slice(0, count).forEach((value, i) => {
      if (i === 0) context.moveTo(x(i), y(value));
      else context.lineTo(x(i), y(value));
    });
    context.stroke();
    axis.values.slice(0, count).forEach((value, i) => {
      context.beginPath();
      context.arc(x(i), y(value), 2.5, 0, 2 * Math.PI);
      context.fill();
    });
  }
}

function render() {
  const count = Number(seek.value);
  document.getElementById('count').value = count + ' / ' + total;
  draw(count);
  summary.replaceChildren();
  for (const axis of axes) {
    const average = axis.values.slice(0, count).reduce((sum, value) => sum + value, 0) / count;
    const gap = Math.abs(average) - reference;
    const row = summary.insertRow();
    const label = document.createElement('th');
    label.scope = 'row';
    label.textContent = axis.label;
    label.style.color = axis.color;
    row.append(label);
    const comparison = Math.abs(gap) < 0.00005 ? 'At reference' :
      Math.abs(gap).toFixed(4) + ' mm ' + (gap < 0 ? 'below' : 'above');
    for (const value of [count < 2 ? 'Awaiting second contact' :
      (average > 0 ? '+' : '') + average.toFixed(4), count, count < 2 ? '—' : comparison]) {
      row.insertCell().textContent = value;
    }
  }
}

function pause() {
  clearInterval(timer);
  timer = undefined;
  play.textContent = 'Play';
}

play.addEventListener('click', () => {
  if (timer !== undefined) {
    pause();
    return;
  }
  if (Number(seek.value) === total) seek.value = '1';
  render();
  play.textContent = 'Pause';
  timer = setInterval(() => {
    seek.stepUp();
    render();
    if (Number(seek.value) === total) pause();
  }, 350);
});
document.getElementById('reset').addEventListener('click', () => {
  pause();
  seek.value = '1';
  render();
});
seek.addEventListener('input', render);
window.addEventListener('resize', () => draw(Number(seek.value)));
render();
