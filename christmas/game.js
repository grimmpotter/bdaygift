const byId = id => document.getElementById(id);
const lock = byId('lock');
const password = byId('password');
const show = byId('show');
const target = byId('target');
const box = byId('box');
const envelope = byId('envelope');
const letter = byId('letter');
const replay = byId('replay');
const hint = byId('hint');
const progress = [...document.querySelectorAll('#progress i')];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const steps = [
  ['Untie the bow', 'Tap the golden bow to untie it', '50%', '21%'],
  ['Tear the paper', 'Tap the star to tear the wrapping', '50%', '62%'],
  ['Lift the lid', 'Tap the lid to peek inside', '50%', '30%'],
  ['Open the envelope', 'Tap the wax seal to open your letter', '50%', '50%']
];
let step = 0;

async function unlock(value) {
  const [salt, iv, ciphertext] = gift.map(part => Uint8Array.from(atob(part), c => c.charCodeAt(0)));
  const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(value), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: 600000, hash: 'SHA-256' },
    material, { name: 'AES-GCM', length: 256 }, false, ['decrypt']
  );
  const bytes = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ciphertext);
  return JSON.parse(new TextDecoder().decode(bytes));
}

function showStep() {
  progress.forEach((dot, index) => dot.classList.toggle('done', index < step));
  const [action, instruction, x, y] = steps[step];
  hint.textContent = instruction;
  target.setAttribute('aria-label', action);
  target.style.left = x;
  target.style.top = y;
  target.textContent = step === 1 ? '✦' : '';
  target.hidden = false;
  target.focus({ preventScroll: true });
}

function start() {
  step = 0;
  box.hidden = false;
  box.className = 'box';
  envelope.hidden = true;
  envelope.className = '';
  letter.hidden = true;
  replay.hidden = true;
  byId('progress').hidden = false;
  document.body.className = 'playing';
  showStep();
}

show.onclick = () => {
  const visible = password.type === 'password';
  password.type = visible ? 'text' : 'password';
  show.textContent = visible ? 'Hide' : 'Show';
  show.setAttribute('aria-label', visible ? 'Hide password' : 'Show password');
  password.focus();
};
password.oninput = () => {
  byId('error').textContent = '';
  password.removeAttribute('aria-invalid');
};
lock.onsubmit = async event => {
  event.preventDefault();
  const submit = lock.querySelector('[type=submit]');
  if (submit.disabled) return;
  submit.disabled = true;
  password.readOnly = true;
  try {
    const note = await unlock(password.value);
    for (const field of ['greeting', 'message', 'prize', 'signature']) {
      byId(field).textContent = note[field];
    }
    password.value = '';
    lock.hidden = true;
    byId('game').hidden = false;
    start();
  } catch {
    byId('error').textContent = crypto.subtle ? 'That password didn’t work. Try again.' : 'Please open the gift over HTTPS or localhost.';
    password.setAttribute('aria-invalid', 'true');
    password.select();
  } finally {
    submit.disabled = false;
    password.readOnly = false;
  }
};

const pause = ms => new Promise(resolve => setTimeout(resolve, reducedMotion.matches ? 0 : ms));
target.onclick = async () => {
  if (target.hidden) return;
  target.hidden = true;
  hint.textContent = '';
  if (step === 0) {
    box.classList.add('untied');
    await pause(650);
  } else if (step === 1) {
    box.classList.add('torn');
    await pause(720);
  } else if (step === 2) {
    box.classList.add('opened');
    await pause(460);
    envelope.hidden = false;
    await pause(750);
    box.hidden = true;
  } else {
    envelope.classList.add('unsealed');
    await pause(500);
    letter.hidden = false;
    document.body.classList.add('revealed');
    byId('progress').hidden = true;
    replay.hidden = false;
    letter.focus({ preventScroll: true });
    return;
  }
  step++;
  showStep();
};
replay.onclick = start;

const snow = document.querySelector('.snow');
for (let n = 0; n < 80; n++) {
  const flake = document.createElement('i');
  flake.style.left = Math.random() * 100 + '%';
  flake.style.animationDelay = -Math.random() * 18 + 's';
  flake.style.animationDuration = 10 + Math.random() * 12 + 's';
  flake.style.width = 1 + Math.random() * 3 + 'px';
  snow.append(flake);
}
