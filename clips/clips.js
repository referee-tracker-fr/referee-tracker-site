// REF CLIPS sur www.referee-tracker.fr/clips/ : bouton de téléchargement (Mac et Linux), démo « tape un code ».
// Les animations communes (apparitions, compteurs, menu téléphone) viennent de site.js. L'installateur reste servi par
// clips.referee-tracker.fr, à une adresse stable qui mène toujours à la dernière version.
(() => {
  const EN = document.documentElement.lang === 'en';
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

  /* Téléchargement : sur Mac et Linux, le bouton principal mène directement à l'installateur ; ailleurs, à la section « Installer » de la page */
  const mac = /Macintosh|Mac OS X/i.test(navigator.userAgent) && !navigator.maxTouchPoints;   // iPhone et iPad se disent aussi « Mac » : ils ont un écran tactile
  const linux = /Linux x86_64/i.test(navigator.userAgent) && !/Android/i.test(navigator.userAgent);
  if (mac || linux) {
    const nom = mac ? 'Mac' : 'Linux';
    const label = $('[data-os-label]');
    if (label) label.textContent = (EN ? 'Download for ' : 'Télécharger pour ') + nom;
    $$('[data-dl="auto"]').forEach(a => { a.href = 'https://clips.referee-tracker.fr/telecharger/' + nom.toLowerCase(); });
    // Haut de page : un bouton par système ; celui de l'ordinateur du visiteur est le bouton jaune
    ['mac', 'linux'].forEach(os => $$('[data-dl="' + os + '"]').forEach(a => { a.href = 'https://clips.referee-tracker.fr/telecharger/' + os; const ici = os === nom.toLowerCase(); a.classList.toggle('btn-gold', ici); a.classList.toggle('btn-ghost', !ici); }));
  }

  /* Démo : on tape le début d'un code, le clip se crée comme dans l'app */
  const CODES = [
    ['V-MAR', 'Marcher', 'Travelling', 'viol'], ['V-DRI', 'Dribble irrégulier', 'Illegal dribble', 'viol'], ['V-3s', '3 secondes', '3 seconds', 'viol'],
    ['V-24s', '24 secondes', '24 seconds', 'viol'], ['F-POU', 'Pousser', 'Pushing', 'faute'], ['F-HOLD', 'Tenir', 'Holding', 'faute'],
    ['F-PF', 'Passage en force', 'Charge', 'faute'], ['F-ECR', 'Écran', 'Screen', 'faute'], ['F-FAS-C1', 'Antisportive C1', 'Unsportsmanlike C1', 'faute'],
    ['M-HZ', 'Hors zone', 'Out of area', 'meca'], ['M-CRO', 'Croisé', 'Crossed', 'meca'],
    ['G-TM', 'Temps-mort', 'Time-out', 'gest'], ['G-ENT', 'Gestion entraîneur', 'Coach management', 'gest'],
  ].map(([code, fr, en, cat]) => ({ code, label: EN ? en : fr, cat }));
  const THEME = EN ? { viol: 'Violations', faute: 'Fouls', meca: 'Mechanics', gest: 'Management' } : { viol: 'Violations', faute: 'Fautes', meca: 'Mécanique', gest: 'Gestion' };
  const input = $('#demoIn'), list = $('#demoSugg'), bar = $('#demoBar');
  if (!input) return;
  const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  let res = [], sel = 0, play = 58, count = {};
  const find = q => {
    q = norm(q.trim()); if (!q) return [];
    return CODES.map(c => { const l = norm(c.label);
      return { c, s: l.startsWith(q) ? 3 : l.split(/[\s(-]+/).some(w => w.startsWith(q)) ? 2 : norm(c.code).includes(q) ? 1 : 0 }; })
      .filter(x => x.s).sort((a, b) => b.s - a.s).slice(0, 4).map(x => x.c);
  };
  const draw = () => {
    list.innerHTML = res.map((c, i) => `<li role="option" aria-selected="${i === sel}" data-i="${i}" class="${i === sel ? 'on' : ''}"><em style="--c:var(--${c.cat})"></em><span>${c.label}</span><code>${c.code}</code></li>`).join('');
    input.setAttribute('aria-expanded', res.length > 0);
  };
  const mark = c => {
    if (!c) return;
    play = play >= 94 ? 6 : play + 3 + Math.random() * 4; // la lecture avance ; en fin de match, on repart du début
    const min = play / 100 * 40, qt = Math.min(4, Math.floor(play / 25) + 1);
    count[c.code] = (count[c.code] || 0) + 1;
    const m = document.createElement('i'); m.style.left = play + '%'; m.style.setProperty('--c', `var(--${c.cat})`); bar.appendChild(m);
    bar.querySelector('b').style.width = play + '%';
    $('#rCode').textContent = `${c.code} · ${c.label}`;
    $('#rTheme').textContent = THEME[c.cat];
    $('#rQt').textContent = `QT${qt} · ${String(Math.floor(min)).padStart(2, '0')}:${String(Math.floor(min % 1 * 60)).padStart(2, '0')}`;
    $('#rDur').textContent = '16 s';
    $('#rFile').textContent = `${c.code} (${count[c.code]}).mp4`;
    input.value = ''; res = []; draw();
  };
  input.addEventListener('input', () => { res = find(input.value); sel = 0; draw(); });
  input.addEventListener('keydown', e => {
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && res.length) { e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : res.length - 1)) % res.length; draw(); }
    if (e.key === 'Enter') { e.preventDefault(); mark(res[sel]); }
    if (e.key === 'Escape') { input.value = ''; res = []; draw(); }
  });
  list.addEventListener('mousedown', e => { const li = e.target.closest('[data-i]'); if (li) { e.preventDefault(); mark(res[+li.dataset.i]); input.focus(); } });
})();
