(function () {
  // Devis en 3 questions
  var w = document.getElementById('zpDevis');
  if (w) {
    var steps = w.querySelectorAll('.zp-q'), bars = w.querySelectorAll('.zp-prog span'), cur = 0, ans = {};
    var show = function (i) {
      cur = i;
      steps.forEach(function (s, k) { s.hidden = k !== i; });
      bars.forEach(function (b, k) { b.className = k <= i ? 'on' : ''; });
      if (i === 3) {
        ['effectif', 'secteur', 'besoin'].forEach(function (k) {
          w.querySelector('[data-sum=' + k + ']').textContent = ans[k] || '';
          w.querySelector('input[name=' + k + ']').value = ans[k] || '';
        });
      }
    };
    steps.forEach(function (s, i) {
      var key = s.dataset.key, multi = s.hasAttribute('data-multi'), next = s.querySelector('.zp-next[data-go]');
      s.querySelectorAll('.zp-opt').forEach(function (o) {
        o.addEventListener('click', function () {
          if (!multi) { s.querySelectorAll('.zp-opt').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); }); }
          o.setAttribute('aria-pressed', multi && o.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
          var sel = [].filter.call(s.querySelectorAll('.zp-opt'), function (x) { return x.getAttribute('aria-pressed') === 'true'; }).map(function (x) { return x.textContent.trim(); });
          ans[key] = sel.join(', ');
          if (next) { next.disabled = !sel.length; }
        });
      });
      if (next) { next.addEventListener('click', function () { show(i + 1); }); }
      var back = s.querySelector('.zp-back'); if (back) { back.addEventListener('click', function () { show(i - 1); }); }
    });
    show(0);
  }
  // Calendrier : une étape ouverte à la fois
  document.querySelectorAll('.zp-cal').forEach(function (cal) {
    var bs = cal.querySelectorAll('button');
    bs.forEach(function (b) {
      b.addEventListener('click', function () {
        var open = b.getAttribute('aria-expanded') === 'true';
        bs.forEach(function (x) { x.setAttribute('aria-expanded', 'false'); x.nextElementSibling.hidden = true; });
        if (!open) { b.setAttribute('aria-expanded', 'true'); b.nextElementSibling.hidden = false; }
      });
    });
  });
  // Qui fait quoi
  document.querySelectorAll('.zp-switch').forEach(function (sw) {
    var bs = sw.querySelectorAll('button');
    bs.forEach(function (b) {
      b.addEventListener('click', function () {
        bs.forEach(function (x) { x.setAttribute('aria-selected', x === b ? 'true' : 'false'); document.getElementById(x.getAttribute('aria-controls')).hidden = x !== b; });
      });
    });
  });
  // Rappel
  var call = document.getElementById('zpRappel');
  if (call) {
    var os = call.querySelectorAll('.zp-opt'), h = call.querySelector('input[name=moment]');
    os.forEach(function (o) {
      o.addEventListener('click', function () {
        os.forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        o.setAttribute('aria-pressed', 'true'); h.value = o.textContent.trim();
      });
    });
  }
})();

(function () {
  var wrap = document.querySelector('.zp-mapwrap'); if (!wrap) return;
  function pick(r) {
    wrap.querySelectorAll('.zp-pin').forEach(function (p) { p.classList.toggle('on', p.getAttribute('data-r') === r); });
    wrap.querySelectorAll('.zp-reg').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-r') === r ? 'true' : 'false'); });
    wrap.querySelectorAll('.zp-regpane').forEach(function (d) { d.hidden = d.getAttribute('data-r') !== r; });
  }
  wrap.querySelectorAll('.zp-pin, .zp-reg').forEach(function (el) {
    el.addEventListener('click', function () { pick(el.getAttribute('data-r')); });
    el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(el.getAttribute('data-r')); } });
  });
  pick('idf');
})();

(function () {
  var b = document.getElementById('zpMoreSvc'); if (!b) return;
  b.addEventListener('click', function () { var g = document.querySelector('#services .services-grid'); if (g) g.classList.add('open'); b.setAttribute('aria-expanded', 'true'); });
})();

// Envoi des formulaires sans quitter le site
(function () {
  ['zpDevis', 'zpRappel'].forEach(function (id) {
    var f = document.getElementById(id); if (!f || !window.fetch) return;
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var btn = f.querySelector('button[type=submit]'), txt = btn.textContent;
      btn.disabled = true; btn.textContent = 'Envoi en cours';
      fetch(f.action, { method: 'POST', body: new FormData(f), headers: { 'Accept': 'application/json' } })
        .then(function (r) {
          if (!r.ok) throw 0;
          var ok = document.createElement('div');
          ok.className = 'zp-merci'; ok.setAttribute('role', 'status');
          ok.innerHTML = id === 'zpDevis'
            ? '<strong>Merci, votre demande est bien envoyée.</strong><p>Nous vous répondons sous 24 h ouvrées, par e-mail ou par téléphone.</p>'
            : '<strong>Merci, c\'est noté.</strong><p>Nous vous rappelons au moment choisi, du lundi au vendredi.</p>';
          f.replaceWith(ok);
        })
        .catch(function () {
          btn.disabled = false; btn.textContent = txt;
          var m = f.querySelector('.zp-err');
          if (!m) { m = document.createElement('p'); m.className = 'zp-err zp-small'; m.setAttribute('role', 'alert'); btn.parentNode.appendChild(m); }
          m.textContent = 'L\'envoi n\'a pas abouti. Réessayez, ou appelez-nous au 07 69 33 86 81.';
        });
    });
  });
})();
