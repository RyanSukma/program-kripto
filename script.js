
function mod(n, m) {
  return ((n % m) + m) % m;
}

function charToNum(c) {
  return c.toUpperCase().charCodeAt(0) - 65;
}

function numToChar(n) {
  return String.fromCharCode(mod(n, 26) + 65);
}

function showError(id, msg) {
  const el = document.getElementById(id);
  el.textContent = msg;
  el.classList.add('show');
}

function hideError(id) {
  const el = document.getElementById(id);
  el.classList.remove('show');
}

function setResult(id, text) {
  const el = document.getElementById(id);
  el.textContent = text || '—';
  el.classList.toggle('has-result', !!text && text !== '—');
}

function copyResult(id) {
  const text = document.getElementById(id).textContent;
  if (text && text !== '—') {
    navigator.clipboard.writeText(text).then(() => {
      const btn = event.target;
      btn.textContent = 'COPIED!';
      setTimeout(() => btn.textContent = 'COPY', 1500);
    });
  }
}

function showPanel(name, btn) {
  document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('panel-' + name).classList.add('active');
  btn.classList.add('active');
}


function clearPanel(prefix) {
  ['input', 'key', 'a', 'b'].forEach(s => {
    const el = document.getElementById(prefix + '-' + s);
    if (el) el.value = el.tagName === 'SELECT' ? el.options[0].value : '';
  });
  const result = document.getElementById(prefix + '-result');
  if (result) {
    result.textContent = '—';
    result.classList.remove('has-result');
  }
}



function vigProcess(mode) {
  hideError('vig-error');
  const input = document.getElementById('vig-input').value;
  const key   = document.getElementById('vig-key').value
                  .toUpperCase().replace(/[^A-Z]/g, '');

  if (!input.trim()) { showError('vig-error', '⚠ Masukkan teks!'); return; }
  if (!key)          { showError('vig-error', '⚠ Kunci tidak boleh kosong!'); return; }

  let result = '';
  let ki = 0; 

  for (let c of input) {
    if (/[A-Za-z]/.test(c)) {
      const p = charToNum(c);
      const k = charToNum(key[ki % key.length]);
      const enc = mode === 'encrypt' ? mod(p + k, 26) : mod(p - k, 26);
      
      result += /[a-z]/.test(c) ? numToChar(enc).toLowerCase() : numToChar(enc);
      ki++;
    } else {
      result += c; 
    }
  }
  setResult('vig-result', result);
}



const AFF_INV = {
  1:1, 3:9, 5:21, 7:15, 9:3, 11:19,
  15:7, 17:23, 19:11, 21:5, 23:17, 25:25
};

function affProcess(mode) {
  hideError('aff-error');
  const input = document.getElementById('aff-input').value;
  const a = parseInt(document.getElementById('aff-a').value);
  const b = parseInt(document.getElementById('aff-b').value);

  if (!input.trim()) { showError('aff-error', '⚠ Masukkan teks!'); return; }

  let result = '';
  for (let c of input) {
    if (/[A-Za-z]/.test(c)) {
      const x = charToNum(c);
      let enc;
      if (mode === 'encrypt') {
        enc = mod(a * x + b, 26);          
      } else {
        const aInv = AFF_INV[a];             
        enc = mod(aInv * (x - b), 26);      
      }
      result += /[a-z]/.test(c) ? numToChar(enc).toLowerCase() : numToChar(enc);
    } else {
      result += c;
    }
  }
  setResult('aff-result', result);
}


function buildPlayfairMatrix(key) {
  const seen = new Set();
  let letters = '';
  for (let c of (key.toUpperCase() + 'ABCDEFGHIKLMNOPQRSTUVWXYZ')) {
    const ch = c === 'J' ? 'I' : c;
    if (/[A-Z]/.test(ch) && !seen.has(ch)) {
      seen.add(ch);
      letters += ch;
    }
  }
  return letters; 
}


function pfPos(matrix, c) {
  const ch = c === 'J' ? 'I' : c;
  const i = matrix.indexOf(ch);
  return [Math.floor(i / 5), i % 5];
}


document.getElementById('pf-key').addEventListener('input', updatePFMatrix);
function updatePFMatrix() {
  const key = document.getElementById('pf-key').value;
  const m   = buildPlayfairMatrix(key);
  let html  = '';
  for (let r = 0; r < 5; r++) {
    html += m.slice(r * 5, r * 5 + 5).split('').join(' ') + '<br>';
  }
  document.getElementById('pf-matrix').innerHTML = html;
}
updatePFMatrix(); 


function preparePlayfairText(text) {
  let t = text.toUpperCase().replace(/J/g, 'I').replace(/[^A-Z]/g, '');
  let pairs = [];
  let i = 0;
  while (i < t.length) {
    let a = t[i];
    let b = t[i + 1] || 'X'; 
    if (a === b) { b = 'X'; i++; } 
    else { i += 2; }
    pairs.push([a, b]);
  }
  return pairs;
}

function pfProcess(mode) {
  hideError('pf-error');
  const input = document.getElementById('pf-input').value;
  const key   = document.getElementById('pf-key').value;

  if (!input.trim()) { showError('pf-error', '⚠ Masukkan teks!'); return; }
  if (!key)          { showError('pf-error', '⚠ Kunci tidak boleh kosong!'); return; }

  const matrix = buildPlayfairMatrix(key);
  const pairs  = preparePlayfairText(input);
  const shift  = mode === 'encrypt' ? 1 : 4; 
  let result   = '';

  for (let [a, b] of pairs) {
    const [ra, ca] = pfPos(matrix, a);
    const [rb, cb] = pfPos(matrix, b);
    let na, nb;

    if (ra === rb) {
      
      na = matrix[ra * 5 + mod(ca + shift, 5)];
      nb = matrix[rb * 5 + mod(cb + shift, 5)];
    } else if (ca === cb) {
      
      na = matrix[mod(ra + shift, 5) * 5 + ca];
      nb = matrix[mod(rb + shift, 5) * 5 + cb];
    } else {
      
      na = matrix[ra * 5 + cb];
      nb = matrix[rb * 5 + ca];
    }
    result += na + nb;
  }
  setResult('pf-result', result);
}



function gcd(a, b) {
  return b === 0 ? a : gcd(b, mod(a, b));
}


['h00', 'h01', 'h10', 'h11'].forEach(id => {
  document.getElementById(id).addEventListener('input', updateHillDet);
});

function updateHillDet() {
  const a = parseInt(document.getElementById('h00').value) || 0;
  const b = parseInt(document.getElementById('h01').value) || 0;
  const c = parseInt(document.getElementById('h10').value) || 0;
  const d = parseInt(document.getElementById('h11').value) || 0;
  const det   = mod(a * d - b * c, 26);
  const valid = gcd(det, 26) === 1;

  const el = document.getElementById('hill-det');
  el.textContent = `det = ${det} mod 26 | ${valid ? '✓ VALID (dapat diinvers)' : '✗ TIDAK VALID (gcd ≠ 1)'}`;
  el.style.color = valid ? 'var(--accent2)' : 'var(--accent3)';
}
updateHillDet(); 

function hillProcess(mode) {
  hideError('hill-error');
  const rawInput = document.getElementById('hill-input').value
                     .toUpperCase().replace(/[^A-Z]/g, '');
  const a = parseInt(document.getElementById('h00').value) || 0;
  const b = parseInt(document.getElementById('h01').value) || 0;
  const c = parseInt(document.getElementById('h10').value) || 0;
  const d = parseInt(document.getElementById('h11').value) || 0;

  if (!rawInput) { showError('hill-error', '⚠ Masukkan teks!'); return; }

  const det = mod(a * d - b * c, 26);
  if (gcd(det, 26) !== 1) {
    showError('hill-error', '⚠ Det matriks tidak invertibel! Pilih matriks lain.');
    return;
  }

  
  let text = rawInput;
  if (text.length % 2 !== 0) text += 'X';

  let key;
  if (mode === 'encrypt') {
   
    key = [a, b, c, d];
  } else {
    
    const detInv = AFF_INV[det];
    key = [
      mod(detInv *  d, 26),
      mod(detInv * -b, 26),
      mod(detInv * -c, 26),
      mod(detInv *  a, 26)
    ];
  }

  
  let result = '';
  for (let i = 0; i < text.length; i += 2) {
    const p1 = charToNum(text[i]);
    const p2 = charToNum(text[i + 1]);
    
    const c1 = mod(key[0] * p1 + key[1] * p2, 26);
    const c2 = mod(key[2] * p1 + key[3] * p2, 26);
    result += numToChar(c1) + numToChar(c2);
  }
  setResult('hill-result', result);
}

// ENIGMA CIPHER
const REFLECTOR = 'YRUHQSLDPXNGOKMIEBFZCWVJAT'; 

// Tukar huruf melalui plugboard
function plugboardSwap(plugboard, c) {
  for (let pair of plugboard) {
    if (c === pair[0]) return pair[1];
    if (c === pair[1]) return pair[0];
  }
  return c; 
}


function rotorForward(rotor, pos, c) {
  const idx = mod(charToNum(c) + pos, 26);
  return String.fromCharCode(mod(charToNum(rotor[idx]) - pos, 26) + 65);
}


function rotorBackward(rotor, pos, c) {
  const shifted = mod(charToNum(c) + pos, 26);
  const idx     = rotor.indexOf(numToChar(shifted));
  return numToChar(idx - pos);
}

function enigmaProcess() {
  hideError('en-error');
  const input = document.getElementById('en-input').value
                  .toUpperCase().replace(/[^A-Z]/g, '');
  const r1    = document.getElementById('en-r1').value;
  const r2    = document.getElementById('en-r2').value;
  const r3    = document.getElementById('en-r3').value;
  const pos1  = charToNum(document.getElementById('en-pos1').value.toUpperCase() || 'A');
  const pos2  = charToNum(document.getElementById('en-pos2').value.toUpperCase() || 'A');
  const plugStr = document.getElementById('en-plug').value
                    .toUpperCase().replace(/[^A-Z ]/g, '');

  if (!input) { showError('en-error', '⚠ Masukkan teks!'); return; }

  
  const plugboard = [];
  for (let pair of plugStr.split(' ')) {
    if (pair.length === 2) plugboard.push([pair[0], pair[1]]);
  }

  let p1 = pos1, p2 = pos2, p3 = 0; 
  let result = '';

  for (let c of input) {
    
    p3 = mod(p3 + 1, 26);
    if (p3 === 0) p2 = mod(p2 + 1, 26);
    if (p2 === 0 && p3 === 0) p1 = mod(p1 + 1, 26);

  
    let ch = plugboardSwap(plugboard, c);
    ch = rotorForward(r3, p3, ch);
    ch = rotorForward(r2, p2, ch);
    ch = rotorForward(r1, p1, ch);
    ch = REFLECTOR[charToNum(ch)]; 
    ch = rotorBackward(r1, p1, ch);
    ch = rotorBackward(r2, p2, ch);
    ch = rotorBackward(r3, p3, ch);
    ch = plugboardSwap(plugboard, ch);

    result += ch;
  }
  setResult('en-result', result);
}