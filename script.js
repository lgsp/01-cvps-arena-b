// Navigation
document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(btn.dataset.section).classList.add('active');
    if (window.MathJax) MathJax.typesetPromise();
    window.scrollTo({top: 0, behavior: 'smooth'});
  });
});

/* ============== SECTION 1 : PROJECTION ============== */
const canvasProj = document.getElementById('canvasProj');
const ctxP = canvasProj.getContext('2d');
const Ap = {x: 200, y: 250};
const Bp = {x: 550, y: 250};
let theta = 0.6;
let animating = false;

function drawProjection() {
  ctxP.clearRect(0, 0, 800, 500);
  
  const ABlen = Bp.x - Ap.x;
  const ACradius = 150;
  const Cp = {
    x: Ap.x + ACradius * Math.cos(theta),
    y: Ap.y - ACradius * Math.sin(theta)  // y inversé
  };
  const AHalg = ACradius * Math.cos(theta); // mesure algébrique
  const Hp = {x: Ap.x + AHalg, y: Ap.y};
  
  // Axe (AB) prolongé
  ctxP.strokeStyle = '#ccc';
  ctxP.lineWidth = 1;
  ctxP.setLineDash([5,5]);
  ctxP.beginPath();
  ctxP.moveTo(50, Ap.y); ctxP.lineTo(750, Ap.y);
  ctxP.stroke();
  ctxP.setLineDash([]);
  
  // Cercle des positions de C
  ctxP.strokeStyle = '#eee';
  ctxP.beginPath();
  ctxP.arc(Ap.x, Ap.y, ACradius, 0, 2*Math.PI);
  ctxP.stroke();
  
  // Vecteur AB
  drawArrow(ctxP, Ap, Bp, '#000', 3);
  
  // Vecteur AC
  drawArrow(ctxP, Ap, Cp, '#1976d2', 2);
  
  // Projection (pointillés C-H)
  ctxP.strokeStyle = '#888';
  ctxP.setLineDash([4,4]);
  ctxP.beginPath();
  ctxP.moveTo(Cp.x, Cp.y); ctxP.lineTo(Hp.x, Hp.y);
  ctxP.stroke();
  ctxP.setLineDash([]);
  
  // Segment AH coloré (vert si positif, rouge si négatif)
  const ahColor = AHalg > 0.5 ? '#2e7d32' : (AHalg < -0.5 ? '#c62828' : '#888');
  ctxP.strokeStyle = ahColor;
  ctxP.lineWidth = 5;
  ctxP.beginPath();
  ctxP.moveTo(Ap.x, Ap.y); ctxP.lineTo(Hp.x, Hp.y);
  ctxP.stroke();
  
  // Petit angle droit en H
  if (Math.abs(AHalg) > 5) {
    const sign = Cp.y < Ap.y ? -1 : 1;
    const dir = AHalg > 0 ? -1 : 1;
    ctxP.strokeStyle = '#888';
    ctxP.lineWidth = 1;
    ctxP.beginPath();
    ctxP.moveTo(Hp.x + 8*dir, Hp.y);
    ctxP.lineTo(Hp.x + 8*dir, Hp.y + 8*sign);
    ctxP.lineTo(Hp.x, Hp.y + 8*sign);
    ctxP.stroke();
  }
  
  // Arc d'angle
  ctxP.strokeStyle = '#ff9800';
  ctxP.lineWidth = 2;
  ctxP.beginPath();
  ctxP.arc(Ap.x, Ap.y, 35, 0, -theta, theta > 0 ? true : false);
  ctxP.stroke();
  
  // Labels
  ctxP.fillStyle = '#000';
  ctxP.font = 'bold 16px Arial';
  ctxP.fillText('A', Ap.x - 18, Ap.y + 5);
  ctxP.fillText('B', Bp.x + 8, Bp.y + 5);
  ctxP.fillStyle = '#1976d2';
  ctxP.fillText('C', Cp.x + 8, Cp.y - 5);
  ctxP.fillStyle = ahColor;
  ctxP.fillText('H', Hp.x - 5, Hp.y + 22);
  ctxP.fillStyle = '#ff9800';
  ctxP.font = 'italic 14px Arial';
  ctxP.fillText('θ', Ap.x + 40, Ap.y - 10);
  
  // Indicateur de configuration
  let config = '';
  let psSign = '';
  const pi = Math.PI;
  if (theta > 0 && theta < pi/2) { config = 'Configuration 1'; psSign = '✓ POSITIF'; }
  else if (Math.abs(theta - pi/2) < 0.02) { config = 'Configuration 2'; psSign = '✗ NUL (orthogonal)'; }
  else if (theta > pi/2 && theta < pi) { config = 'Configuration 3'; psSign = '✗ NÉGATIF'; }
  else if (theta > pi && theta < 3*pi/2) { config = 'Configuration 4'; psSign = '✗ NÉGATIF'; }
  else if (Math.abs(theta - 3*pi/2) < 0.02) { config = 'Configuration 5'; psSign = '✗ NUL (orthogonal)'; }
  else if (theta > 3*pi/2 && theta < 2*pi) { config = 'Configuration 6'; psSign = '✓ POSITIF'; }
  else { config = 'θ ≈ 0'; psSign = 'POSITIF max'; }
  
  ctxP.fillStyle = '#4a4a8a';
  ctxP.font = 'bold 18px Arial';
  ctxP.fillText(config, 280, 30);
  ctxP.fillStyle = psSign.includes('POSITIF') ? '#2e7d32' : (psSign.includes('NÉGATIF') ? '#c62828' : '#888');
  ctxP.font = 'bold 16px Arial';
  ctxP.fillText(psSign, 320, 55);
  
  // Mise à jour des infos
  const ABreal = ABlen / 50; // échelle: 50px = 1 unité
  const AHreal = AHalg / 50;
  const ps = AHreal * ABreal;
  
  document.getElementById('infoTheta').textContent = theta.toFixed(2);
  document.getElementById('infoAB').textContent = ABreal.toFixed(2);
  document.getElementById('infoAH').textContent = AHreal.toFixed(2);
  document.getElementById('infoPS').textContent = ps.toFixed(2);
  document.getElementById('thetaValue').textContent = theta.toFixed(2) + ' rad';
}

function drawArrow(ctx, from, to, color, width) {
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.lineTo(to.x, to.y);
  ctx.stroke();
  const angle = Math.atan2(to.y - from.y, to.x - from.x);
  const arrowSize = 10;
  ctx.beginPath();
  ctx.moveTo(to.x, to.y);
  ctx.lineTo(to.x - arrowSize * Math.cos(angle - Math.PI/6), to.y - arrowSize * Math.sin(angle - Math.PI/6));
  ctx.lineTo(to.x - arrowSize * Math.cos(angle + Math.PI/6), to.y - arrowSize * Math.sin(angle + Math.PI/6));
  ctx.closePath();
  ctx.fill();
}

const thetaSlider = document.getElementById('thetaSlider');
thetaSlider.addEventListener('input', (e) => {
  theta = e.target.value / 100;
  drawProjection();
});

function setTheta(val) {
  theta = val;
  thetaSlider.value = Math.round(val * 100);
  drawProjection();
}

document.getElementById('playBtn').addEventListener('click', () => {
  animating = true;
  animate();
});
document.getElementById('pauseBtn').addEventListener('click', () => animating = false);

function animate() {
  if (!animating) return;
  theta += 0.015;
  if (theta > 2*Math.PI) theta = 0;
  thetaSlider.value = Math.round(theta * 100);
  drawProjection();
  requestAnimationFrame(animate);
}
drawProjection();

/* ============== SECTION 2 : COSINUS ============== */
const canvasCos = document.getElementById('canvasCos');
const ctxC = canvasCos.getContext('2d');
let cosTheta = 60;

function drawCosinus() {
  ctxC.clearRect(0, 0, 800, 450);
  const O = {x: 400, y: 225};
  const r1 = 130, r2 = 180;
  const u = {x: O.x + r1, y: O.y};
  const rad = cosTheta * Math.PI / 180;
  const v = {x: O.x + r2 * Math.cos(rad), y: O.y - r2 * Math.sin(rad)};
  
  // Repère léger
  ctxC.strokeStyle = '#eee';
  ctxC.beginPath();
  ctxC.moveTo(50, O.y); ctxC.lineTo(750, O.y);
  ctxC.moveTo(O.x, 30); ctxC.lineTo(O.x, 420);
  ctxC.stroke();
  
  drawArrow(ctxC, O, u, '#1976d2', 3);
  drawArrow(ctxC, O, v, '#d32f2f', 3);
  
  // Arc
  ctxC.strokeStyle = '#ff9800';
  ctxC.lineWidth = 2;
  ctxC.beginPath();
  ctxC.arc(O.x, O.y, 40, 0, -rad, rad > 0);
  ctxC.stroke();
  
  ctxC.fillStyle = '#000';
  ctxC.font = 'bold 16px Arial';
  ctxC.fillText('O', O.x - 15, O.y + 18);
  ctxC.fillStyle = '#1976d2';
  ctxC.fillText('u', u.x + 8, u.y + 5);
  ctxC.fillStyle = '#d32f2f';
  ctxC.fillText('v', v.x + 8, v.y);
  ctxC.fillStyle = '#ff9800';
  ctxC.fillText(cosTheta + '°', O.x + 50, O.y - 15);
  
  // Formule au-dessus
  const normU = r1/50, normV = r2/50;
  const ps = normU * normV * Math.cos(rad);
  ctxC.fillStyle = '#4a4a8a';
  ctxC.font = '16px Arial';
  ctxC.fillText(`u·v = ${normU.toFixed(1)} × ${normV.toFixed(1)} × cos(${cosTheta}°) = ${ps.toFixed(2)}`, 200, 40);
  
  document.getElementById('cosVal').textContent = Math.cos(rad).toFixed(3);
  document.getElementById('cosNorm').textContent = (normU * normV).toFixed(2);
  document.getElementById('cosPS').textContent = ps.toFixed(2);
  document.getElementById('cosThetaVal').textContent = cosTheta + '°';
}
document.getElementById('cosSlider').addEventListener('input', (e) => {
  cosTheta = parseInt(e.target.value);
  drawCosinus();
});
drawCosinus();

/* ============== SECTION 3 : COORDONNÉES ============== */
const canvasCoord = document.getElementById('canvasCoord');
const ctxCo = canvasCoord.getContext('2d');

function drawCoord() {
  ctxCo.clearRect(0, 0, 800, 500);
  const O = {x: 400, y: 250};
  const scale = 40;
  
  // Grille
  ctxCo.strokeStyle = '#eee';
  ctxCo.lineWidth = 1;
  for (let i = -10; i <= 10; i++) {
    ctxCo.beginPath();
    ctxCo.moveTo(O.x + i*scale, 0); ctxCo.lineTo(O.x + i*scale, 500);
    ctxCo.moveTo(0, O.y + i*scale); ctxCo.lineTo(800, O.y + i*scale);
    ctxCo.stroke();
  }
  // Axes
  ctxCo.strokeStyle = '#666';
  ctxCo.lineWidth = 2;
  ctxCo.beginPath();
  ctxCo.moveTo(0, O.y); ctxCo.lineTo(800, O.y);
  ctxCo.moveTo(O.x, 0); ctxCo.lineTo(O.x, 500);
  ctxCo.stroke();
  
  const x = parseFloat(document.getElementById('ux').value) || 0;
  const y = parseFloat(document.getElementById('uy').value) || 0;
  const xp = parseFloat(document.getElementById('vx').value) || 0;
  const yp = parseFloat(document.getElementById('vy').value) || 0;
  
  const u = {x: O.x + x*scale, y: O.y - y*scale};
  const v = {x: O.x + xp*scale, y: O.y - yp*scale};
  
  drawArrow(ctxCo, O, u, '#1976d2', 3);
  drawArrow(ctxCo, O, v, '#d32f2f', 3);
  
  ctxCo.fillStyle = '#1976d2';
  ctxCo.font = 'bold 14px Arial';
  ctxCo.fillText(`u(${x};${y})`, u.x + 10, u.y);
  ctxCo.fillStyle = '#d32f2f';
  ctxCo.fillText(`v(${xp};${yp})`, v.x + 10, v.y);
  
  const ps = x*xp + y*yp;
  const nU = Math.sqrt(x*x + y*y);
  const nV = Math.sqrt(xp*xp + yp*yp);
  const cosA = (nU > 0 && nV > 0) ? ps/(nU*nV) : 0;
  const angle = Math.acos(Math.max(-1, Math.min(1, cosA))) * 180 / Math.PI;
  
  document.getElementById('normU').textContent = nU.toFixed(2);
  document.getElementById('normV').textContent = nV.toFixed(2);
  document.getElementById('psCoord').textContent = ps.toFixed(2);
  document.getElementById('cosAngle').textContent = cosA.toFixed(3);
  document.getElementById('angleDeg').textContent = angle.toFixed(1) + '°';
}
function updateCoord() { drawCoord(); }
['ux','uy','vx','vy'].forEach(id => {
  document.getElementById(id).addEventListener('input', drawCoord);
});
drawCoord();

/* ============== SECTION 5 : AL-KASHI ============== */
const canvasAlKashi = document.getElementById('canvasAlKashi');
const ctxK = canvasAlKashi.getContext('2d');

function drawAlKashi() {
  ctxK.clearRect(0, 0, 800, 450);
  const A = {x: 250, y: 320};
  const b = parseFloat(document.getElementById('bSlider').value);
  const c = parseFloat(document.getElementById('cSlider').value);
  const angleDeg = parseFloat(document.getElementById('angleSlider').value);
  const angleRad = angleDeg * Math.PI / 180;
  const scale = 35;
  
  const B = {x: A.x + c*scale, y: A.y};
  const C = {x: A.x + b*scale*Math.cos(angleRad), y: A.y - b*scale*Math.sin(angleRad)};
  
  // Triangle
  ctxK.strokeStyle = '#1976d2';
  ctxK.lineWidth = 2;
  ctxK.beginPath();
  ctxK.moveTo(A.x, A.y); ctxK.lineTo(B.x, B.y); ctxK.lineTo(C.x, C.y); ctxK.closePath();
  ctxK.stroke();
  ctxK.fillStyle = 'rgba(102,126,234,0.1)';
  ctxK.fill();
  
  // Arc d'angle
  ctxK.strokeStyle = '#ff9800';
  ctxK.lineWidth = 2;
  ctxK.beginPath();
  ctxK.arc(A.x, A.y, 30, 0, -angleRad, true);
  ctxK.stroke();
  
  // Labels
  ctxK.fillStyle = '#000';
  ctxK.font = 'bold 16px Arial';
  ctxK.fillText('A', A.x - 18, A.y + 18);
  ctxK.fillText('B', B.x + 8, B.y + 18);
  ctxK.fillText('C', C.x + 8, C.y - 5);
  ctxK.fillStyle = '#666';
  ctxK.font = '14px Arial';
  ctxK.fillText('c = '+c, (A.x+B.x)/2 - 15, A.y + 35);
  ctxK.fillText('b = '+b, (A.x+C.x)/2 - 30, (A.y+C.y)/2);
  
  const aSquared = b*b + c*c - 2*b*c*Math.cos(angleRad);
  const a = Math.sqrt(aSquared);
  ctxK.fillText('a = '+a.toFixed(2), (B.x+C.x)/2 + 10, (B.y+C.y)/2);
  
  ctxK.fillStyle = '#ff9800';
  ctxK.fillText(angleDeg+'°', A.x + 35, A.y - 10);
  
  // Formule
  ctxK.fillStyle = '#4a4a8a';
  ctxK.font = 'bold 16px Arial';
  ctxK.fillText(`a² = ${b}² + ${c}² - 2×${b}×${c}×cos(${angleDeg}°) = ${aSquared.toFixed(2)}`, 100, 40);
  
  document.getElementById('bVal').textContent = b;
  document.getElementById('cVal').textContent = c;
  document.getElementById('angleVal').textContent = angleDeg + '°';
  document.getElementById('aSquared').textContent = aSquared.toFixed(2);
  document.getElementById('aVal').textContent = a.toFixed(2);
}
['bSlider','cSlider','angleSlider'].forEach(id => {
  document.getElementById(id).addEventListener('input', drawAlKashi);
});
drawAlKashi();

/* ============== QUIZ ============== */
let answered = {};
function checkAnswer(q, correct) {
  const fb = document.getElementById('fb' + q);
  fb.style.display = 'block';
  if (correct) {
    fb.className = 'feedback correct';
    fb.textContent = '✓ Bonne réponse !';
    answered[q] = true;
  } else {
    fb.className = 'feedback incorrect';
    fb.textContent = '✗ Mauvaise réponse, réessayez.';
    answered[q] = false;
  }
  let score = Object.values(answered).filter(v => v).length;
  document.getElementById('score').textContent = score + ' / 5';
}