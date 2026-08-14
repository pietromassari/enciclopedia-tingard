/* ==========================================================================
   ENCICLOPEDIA TINGARD — comportamenti
   ========================================================================== */
(function () {
  'use strict';

  const motoRidotto = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------------------------------------------------------------
     1. Video dell'incipit — rispetta prefers-reduced-motion
     --------------------------------------------------------------- */
  (function video() {
    const v = document.getElementById('hero-video');
    if (!v) return;
    const applica = () => {
      if (motoRidotto.matches) {
        v.pause();
        v.removeAttribute('autoplay');
        v.style.display = 'none'; // resta il poster tramite l'immagine di fondo
        const media = v.parentElement;
        if (media && !media.querySelector('img')) {
          const img = document.createElement('img');
          img.src = 'assets/hero_forgia.jpg';
          img.alt = 'La forgia dei Tingard: braci e metallo incandescente';
          media.appendChild(img);
        }
      } else {
        v.style.display = '';
        const p = v.play();
        if (p && p.catch) p.catch(() => {});
      }
    };
    applica();
    motoRidotto.addEventListener('change', applica);
  })();

  /* ---------------------------------------------------------------
     2. Avanzamento di lettura
     --------------------------------------------------------------- */
  (function progresso() {
    const barra = document.getElementById('progresso');
    if (!barra) return;
    let inCoda = false;
    const aggiorna = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, h.scrollTop / max)) : 0;
      barra.style.transform = 'scaleX(' + p + ')';
      inCoda = false;
    };
    window.addEventListener(
      'scroll',
      () => {
        if (!inCoda) {
          inCoda = true;
          requestAnimationFrame(aggiorna);
        }
      },
      { passive: true }
    );
    aggiorna();
  })();

  /* ---------------------------------------------------------------
     3. Navigazione: scroll-spy + cassetto mobile
     --------------------------------------------------------------- */
  (function navigazione() {
    const nav = document.getElementById('nav');
    const toggle = document.getElementById('nav-toggle');
    const link = Array.prototype.slice.call(document.querySelectorAll('.nav__link'));
    if (!nav || !link.length) return;

    const sezioni = link
      .map((a) => document.querySelector(a.getAttribute('href')))
      .filter(Boolean);

    const attiva = (id) => {
      link.forEach((a) => {
        const on = a.getAttribute('href') === '#' + id;
        a.classList.toggle('attivo', on);
        if (on) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    };

    let inCoda = false;
    const spia = () => {
      inCoda = false;
      const soglia = window.innerHeight * 0.35;
      let corrente = sezioni[0];
      sezioni.forEach((s) => {
        if (s.getBoundingClientRect().top <= soglia) corrente = s;
      });
      if (corrente) attiva(corrente.id);
    };
    window.addEventListener(
      'scroll',
      () => {
        if (!inCoda) {
          inCoda = true;
          requestAnimationFrame(spia);
        }
      },
      { passive: true }
    );
    spia();

    // cassetto
    const chiudi = () => {
      nav.setAttribute('data-aperto', 'false');
      if (toggle) {
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', "Apri l'indice");
      }
    };
    if (toggle) {
      toggle.addEventListener('click', () => {
        const aperto = nav.getAttribute('data-aperto') === 'true';
        if (aperto) {
          chiudi();
        } else {
          nav.setAttribute('data-aperto', 'true');
          toggle.setAttribute('aria-expanded', 'true');
          toggle.setAttribute('aria-label', "Chiudi l'indice");
        }
      });
    }
    link.forEach((a) => a.addEventListener('click', chiudi));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') chiudi();
    });
  })();

  /* ---------------------------------------------------------------
     4. Rivelazione allo scorrimento
     --------------------------------------------------------------- */
  (function rivela() {
    const elementi = document.querySelectorAll('.rivela');
    if (!elementi.length) return;
    if (motoRidotto.matches || !('IntersectionObserver' in window)) {
      elementi.forEach((el) => el.classList.add('visibile'));
      return;
    }
    const oss = new IntersectionObserver(
      (voci) => {
        voci.forEach((v) => {
          if (v.isIntersecting) {
            v.target.classList.add('visibile');
            oss.unobserve(v.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    );
    elementi.forEach((el) => oss.observe(el));
  })();

  /* ---------------------------------------------------------------
     5. Strato di braci (canvas, puramente procedurale)
     --------------------------------------------------------------- */
  (function braci() {
    const cvs = document.getElementById('braci');
    if (!cvs) return;
    const ctx = cvs.getContext('2d');
    if (!ctx) return;

    let l = 0,
      h = 0,
      dpr = 1,
      particelle = [],
      anim = null;

    const nuova = (iniziale) => ({
      x: Math.random() * l,
      y: iniziale ? Math.random() * h : h + Math.random() * 60,
      r: 0.35 + Math.random() * 0.85,
      vy: 0.18 + Math.random() * 0.55,
      vx: (Math.random() - 0.5) * 0.22,
      fase: Math.random() * Math.PI * 2,
      vita: 0,
      durata: 380 + Math.random() * 620,
      caldo: Math.random(),
    });

    const dimensiona = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      l = window.innerWidth;
      h = window.innerHeight;
      cvs.width = Math.floor(l * dpr);
      cvs.height = Math.floor(h * dpr);
      cvs.style.width = l + 'px';
      cvs.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const quante = Math.round(Math.min(54, Math.max(18, (l * h) / 34000)));
      particelle = [];
      for (let i = 0; i < quante; i++) particelle.push(nuova(true));
    };

    const disegna = () => {
      ctx.clearRect(0, 0, l, h);
      for (let i = 0; i < particelle.length; i++) {
        const p = particelle[i];
        p.vita++;
        p.y -= p.vy;
        p.fase += 0.014;
        p.x += p.vx + Math.sin(p.fase) * 0.28;
        if (p.y < -20 || p.vita > p.durata) {
          particelle[i] = nuova(false);
          continue;
        }
        const q = p.vita / p.durata;
        const alfa = Math.sin(Math.min(1, q) * Math.PI) * 0.42;
        if (alfa <= 0.01) continue;
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4.5);
        const c = p.caldo > 0.75 ? '250,190,120' : p.caldo > 0.3 ? '235,120,52' : '190,66,22';
        g.addColorStop(0, 'rgba(' + c + ',' + alfa.toFixed(3) + ')');
        g.addColorStop(1, 'rgba(' + c + ',0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      anim = requestAnimationFrame(disegna);
    };

    const avvia = () => {
      if (motoRidotto.matches) {
        if (anim) cancelAnimationFrame(anim);
        anim = null;
        ctx.clearRect(0, 0, l, h);
        cvs.style.display = 'none';
        return;
      }
      cvs.style.display = '';
      dimensiona();
      if (!anim) anim = requestAnimationFrame(disegna);
    };

    let tempoRid;
    window.addEventListener('resize', () => {
      clearTimeout(tempoRid);
      tempoRid = setTimeout(() => {
        if (!motoRidotto.matches) dimensiona();
      }, 180);
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (anim) cancelAnimationFrame(anim);
        anim = null;
      } else if (!motoRidotto.matches && !anim) {
        anim = requestAnimationFrame(disegna);
      }
    });
    motoRidotto.addEventListener('change', avvia);
    avvia();
  })();

  /* ---------------------------------------------------------------
     6. Le Sei Fiamme (+ la Settima)
     --------------------------------------------------------------- */
  (function fiamme() {
    const selettore = document.getElementById('fiamme-selettore');
    if (!selettore) return;
    const tab = Array.prototype.slice.call(selettore.querySelectorAll('[role="tab"]'));
    const immagini = Array.prototype.slice.call(document.querySelectorAll('.fiamme__figura img'));
    const vuoto = document.getElementById('settima-vuoto');

    const seleziona = (indice, muoviFuoco) => {
      tab.forEach((t, i) => {
        const on = i === indice;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        const pannello = document.getElementById(t.getAttribute('aria-controls'));
        if (pannello) {
          if (on) {
            pannello.hidden = false;
            pannello.setAttribute('data-attiva', 'true');
          } else {
            pannello.removeAttribute('data-attiva');
            pannello.hidden = true;
          }
        }
      });

      const chiave = tab[indice].id.replace('tab-', '');
      const settima = chiave === 'settima';
      immagini.forEach((img) => {
        if (!settima && img.getAttribute('data-fiamma') === chiave) img.setAttribute('data-attiva', 'true');
        else img.removeAttribute('data-attiva');
      });
      if (vuoto) {
        if (settima) vuoto.setAttribute('data-attiva', 'true');
        else vuoto.removeAttribute('data-attiva');
      }
      if (muoviFuoco) tab[indice].focus();
    };

    tab.forEach((t, i) => {
      t.addEventListener('click', () => seleziona(i, false));
      t.addEventListener('keydown', (e) => {
        let n = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = (i + 1) % tab.length;
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = (i - 1 + tab.length) % tab.length;
        else if (e.key === 'Home') n = 0;
        else if (e.key === 'End') n = tab.length - 1;
        if (n !== null) {
          e.preventDefault();
          seleziona(n, true);
        }
      });
    });

    seleziona(0, false);
  })();

  /* ---------------------------------------------------------------
     7. Le Arti — schede espandibili
     --------------------------------------------------------------- */
  (function arti() {
    const bottoni = document.querySelectorAll('.arte__testata');
    bottoni.forEach((b) => {
      b.addEventListener('click', () => {
        const carta = b.closest('.arte');
        const aperta = carta.getAttribute('data-aperta') === 'true';
        carta.setAttribute('data-aperta', aperta ? 'false' : 'true');
        b.setAttribute('aria-expanded', aperta ? 'false' : 'true');
      });
    });
  })();

  /* ---------------------------------------------------------------
     8. Prova dell'Ardore
     --------------------------------------------------------------- */
  (function prova() {
    const si = document.getElementById('prova-si');
    const no = document.getElementById('prova-no');
    const esito = document.getElementById('prova-esito');
    const testo = document.getElementById('prova-testo');
    const massima = document.getElementById('prova-massima');
    if (!si || !no || !esito) return;

    const risposte = {
      si: {
        testo: '',
        massima: '\u00abL\u2019ego cerca applausi. L\u2019Ardore cerca miglioramenti.\u00bb',
      },
      no: {
        testo:
          'Chi crea soltanto per essere ricordato serve s\u00e9 stesso.\nNon la propria opera.',
        massima: '',
      },
    };

    const rispondi = (chiave, bottone, altro) => {
      const r = risposte[chiave];
      testo.textContent = r.testo;
      testo.style.display = r.testo ? '' : 'none';
      massima.textContent = r.massima;
      massima.style.display = r.massima ? '' : 'none';
      esito.setAttribute('data-visibile', 'true');
      bottone.setAttribute('aria-pressed', 'true');
      altro.setAttribute('aria-pressed', 'false');
    };

    si.addEventListener('click', () => rispondi('si', si, no));
    no.addEventListener('click', () => rispondi('no', no, si));
  })();

  /* ---------------------------------------------------------------
     9. Lettore del Giuramento
     --------------------------------------------------------------- */
  (function giuramento() {
    const lettore = document.getElementById('lettore');
    const audio = document.getElementById('giuramento-audio');
    const btn = document.getElementById('lettore-btn');
    const barra = document.getElementById('lettore-barra');
    const riempimento = document.getElementById('lettore-riempimento');
    const stato = document.getElementById('lettore-stato');
    const corrente = document.getElementById('lettore-corrente');
    const durata = document.getElementById('lettore-durata');
    const righe = Array.prototype.slice.call(document.querySelectorAll('#giuramento-righe li'));
    if (!lettore || !audio || !btn) return;

    const mmss = (s) => {
      if (!isFinite(s) || s < 0) s = 0;
      const m = Math.floor(s / 60);
      const r = Math.floor(s % 60);
      return m + ':' + (r < 10 ? '0' : '') + r;
    };

    const evidenzia = () => {
      if (!audio.duration || !isFinite(audio.duration) || !righe.length) return;
      const q = audio.currentTime / audio.duration;
      const i = Math.min(righe.length - 1, Math.floor(q * righe.length));
      righe.forEach((r, k) => {
        if (k === i && !audio.paused) r.setAttribute('data-attiva', 'true');
        else r.removeAttribute('data-attiva');
      });
    };

    audio.addEventListener('loadedmetadata', () => {
      durata.textContent = mmss(audio.duration);
    });

    audio.addEventListener('timeupdate', () => {
      const q = audio.duration ? audio.currentTime / audio.duration : 0;
      riempimento.style.width = (q * 100).toFixed(2) + '%';
      corrente.textContent = mmss(audio.currentTime);
      if (barra) {
        const pc = Math.round(q * 100);
        barra.setAttribute('aria-valuenow', String(pc));
        barra.setAttribute('aria-valuetext', pc + ' per cento');
      }
      evidenzia();
    });

    audio.addEventListener('play', () => {
      lettore.setAttribute('data-stato', 'riproduce');
      btn.setAttribute('aria-label', 'Metti in pausa il Giuramento dell\u2019Ardore');
      stato.textContent = 'Il Custode recita\u2026';
      evidenzia();
    });

    const fermato = (etichetta) => {
      lettore.setAttribute('data-stato', 'pausa');
      btn.setAttribute('aria-label', 'Riproduci il Giuramento dell\u2019Ardore');
      stato.textContent = etichetta;
      righe.forEach((r) => r.removeAttribute('data-attiva'));
    };

    audio.addEventListener('pause', () => fermato('In pausa'));
    audio.addEventListener('ended', () => {
      fermato('Giuramento compiuto');
      riempimento.style.width = '100%';
    });
    audio.addEventListener('error', () => fermato('Registrazione non disponibile'));

    btn.addEventListener('click', () => {
      if (audio.paused) {
        const p = audio.play();
        if (p && p.catch) p.catch(() => fermato('Registrazione non disponibile'));
      } else {
        audio.pause();
      }
    });

    const cerca = (clientX) => {
      const r = barra.getBoundingClientRect();
      const q = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
      if (audio.duration && isFinite(audio.duration)) audio.currentTime = q * audio.duration;
    };
    if (barra) {
      barra.addEventListener('click', (e) => cerca(e.clientX));
      barra.addEventListener('keydown', (e) => {
        if (!audio.duration || !isFinite(audio.duration)) return;
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          audio.currentTime = Math.min(audio.duration, audio.currentTime + 5);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          audio.currentTime = Math.max(0, audio.currentTime - 5);
        } else if (e.key === 'Home') {
          e.preventDefault();
          audio.currentTime = 0;
        } else if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          btn.click();
        }
      });
    }
  })();

  /* ---------------------------------------------------------------
     10. Le Massime Tingard — rotazione lenta
     --------------------------------------------------------------- */
  (function massime() {
    const pila = document.getElementById('massime-pila');
    const punti = document.getElementById('massime-punti');
    if (!pila || !punti) return;
    const voci = Array.prototype.slice.call(pila.querySelectorAll('.massime__voce'));
    const bottoni = Array.prototype.slice.call(punti.querySelectorAll('[role="tab"]'));
    let indice = 0;
    let timer = null;

    const mostra = (i, muoviFuoco) => {
      indice = (i + voci.length) % voci.length;
      voci.forEach((v, k) => {
        if (k === indice) v.setAttribute('data-attiva', 'true');
        else v.removeAttribute('data-attiva');
      });
      bottoni.forEach((b, k) => {
        b.setAttribute('aria-selected', k === indice ? 'true' : 'false');
        b.tabIndex = k === indice ? 0 : -1;
      });
      if (muoviFuoco) bottoni[indice].focus();
    };

    const avvia = () => {
      if (timer || motoRidotto.matches) return;
      timer = setInterval(() => mostra(indice + 1, false), 7000);
    };
    const ferma = () => {
      if (timer) clearInterval(timer);
      timer = null;
    };

    bottoni.forEach((b, i) => {
      b.addEventListener('click', () => {
        ferma();
        mostra(i, false);
        avvia();
      });
      b.addEventListener('keydown', (e) => {
        let n = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = indice + 1;
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = indice - 1;
        else if (e.key === 'Home') n = 0;
        else if (e.key === 'End') n = voci.length - 1;
        if (n !== null) {
          e.preventDefault();
          ferma();
          mostra(n, true);
          avvia();
        }
      });
    });

    const contenitore = document.getElementById('massime');
    contenitore.addEventListener('mouseenter', ferma);
    contenitore.addEventListener('mouseleave', avvia);
    contenitore.addEventListener('focusin', ferma);
    contenitore.addEventListener('focusout', avvia);

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(
        (voci2) => {
          voci2.forEach((v) => (v.isIntersecting ? avvia() : ferma()));
        },
        { threshold: 0.25 }
      ).observe(contenitore);
    } else {
      avvia();
    }

    mostra(0, false);
  })();
})();
