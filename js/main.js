/* Portfolio de DEPREZ Christopher */

(() => {
  const grandEcran = window.matchMedia('(min-width: 861px)');
  const mouvementReduit = window.matchMedia('(prefers-reduced-motion: reduce)');


  const boutons = document.querySelectorAll('.bouton');


  /* Lumière : un éclat suit le curseur sur les miroirs */

  const surfaces = document.querySelectorAll('main .miroir, main > .profil, .apropos, .pied');
  const curseur = { x: 0, y: 0 };
  let enAttente = false;

  function eclairer() {
    enAttente = false;
    const mesures = [...surfaces].map((el) => [el, el.getBoundingClientRect()]);

    for (const [el, r] of mesures) {
      if (r.bottom < 0 || r.top > innerHeight) continue;
      const x = curseur.x - r.left;
      const y = curseur.y - r.top;
      el.style.setProperty('--x', `${x}px`);
      el.style.setProperty('--y', `${y}px`);
    }
  }

  function demanderEclairage() {
    if (enAttente) return;
    enAttente = true;
    requestAnimationFrame(eclairer);
  }

  window.addEventListener('pointermove', (e) => {
    curseur.x = e.clientX;
    curseur.y = e.clientY;
    demanderEclairage();
  }, { passive: true });

  window.addEventListener('scroll', () => {
    if (curseur.x || curseur.y) demanderEclairage();
  }, { passive: true });


  /* Séparation : les bandes s'épaississent quand elles remontent dans l'écran */

  const bandes = document.querySelector('.bandes');

  function ouvrirBandes() {
    const avance = mouvementReduit.matches ? 1 : (innerHeight - bandes.getBoundingClientRect().top) / (innerHeight * .75);
    bandes.style.setProperty('--avance', Math.min(1, Math.max(0, avance)).toFixed(3));
  }

  if (bandes) {
    window.addEventListener('scroll', () => requestAnimationFrame(ouvrirBandes), { passive: true });
    window.addEventListener('resize', ouvrirBandes);
    ouvrirBandes();
  }


  /* Boutons : onde lumineuse au clic */

  boutons.forEach((bouton) => {
    bouton.addEventListener('click', (e) => {
      const r = bouton.getBoundingClientRect();
      const auClavier = e.detail === 0;
      const onde = document.createElement('span');
      onde.className = 'bouton__onde';
      onde.style.left = `${auClavier ? r.width / 2 : e.clientX - r.left}px`;
      onde.style.top = `${auClavier ? r.height / 2 : e.clientY - r.top}px`;
      onde.addEventListener('animationend', () => onde.remove());
      bouton.append(onde);
    });
  });


  document.querySelectorAll('[data-imprimer]').forEach((bouton) => {
    bouton.addEventListener('click', () => window.print());
  });


  /* Projets */

  const scene = document.querySelector('.scene');
  const lumiere = { ouverture: 0, cible: 0, teinte: [1, .41, .47], teinteCible: [1, .41, .47] };

  if (scene) {
    const sceneTexte = scene.querySelector('.scene__texte');
    const sceneReflet = scene.querySelector('.scene__reflet');
    const projets = [...document.querySelectorAll('.projet')];
    let fermeture;

    const reflets = projets.map((projet) => {
      const img = projet.querySelector('img').cloneNode();
      img.loading = 'eager';
      sceneReflet.append(img);
      return img;
    });

    function versRvb(hex) {
      return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    }

    function ouvrir(projet) {
      clearTimeout(fermeture);
      if (projet.classList.contains('actif')) return;

      projets.forEach((p, i) => {
        const actif = p === projet;
        p.classList.toggle('actif', actif);
        p.querySelector('.projet__ouvrir').setAttribute('aria-expanded', actif);
        reflets[i].classList.toggle('visible', actif);
      });

      sceneTexte.innerHTML = projet.querySelector('.projet__texte > div').innerHTML;
      scene.classList.add('ouverte');
      lumiere.cible = 1;
      lumiere.teinteCible = versRvb(projet.dataset.teinte);
    }

    function fermer() {
      clearTimeout(fermeture);
      projets.forEach((p) => {
        p.classList.remove('actif');
        p.querySelector('.projet__ouvrir').setAttribute('aria-expanded', false);
      });
      scene.classList.remove('ouverte');
      lumiere.cible = 0;
    }

    function fermerBientot() {
      clearTimeout(fermeture);
      fermeture = setTimeout(fermer, 260);
    }

    projets.forEach((projet) => {
      const bouton = projet.querySelector('.projet__ouvrir');
      projet.style.setProperty('--teinte', projet.dataset.teinte);

      bouton.addEventListener('pointerenter', (e) => {
        if (grandEcran.matches && e.pointerType === 'mouse') ouvrir(projet);
      });
      bouton.addEventListener('pointerleave', (e) => {
        if (grandEcran.matches && e.pointerType === 'mouse') fermerBientot();
      });
      bouton.addEventListener('focus', () => {
        if (grandEcran.matches && bouton.matches(':focus-visible')) ouvrir(projet);
      });
      bouton.addEventListener('blur', () => {
        if (grandEcran.matches) fermerBientot();
      });
      bouton.addEventListener('click', () => {
        if (!grandEcran.matches && projet.classList.contains('actif')) fermer();
        else ouvrir(projet);
      });
    });

    // Le texte reste ouvert tant que la souris est dessus
    sceneTexte.addEventListener('pointerenter', () => clearTimeout(fermeture));
    sceneTexte.addEventListener('pointerleave', fermerBientot);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') fermer(); });
  }


  /* Page Projets : une tuile ouverte à la fois */

  const tuiles = [...document.querySelectorAll('.tuile')];

  function activer(choisie) {
    tuiles.forEach((tuile) => {
      tuile.classList.toggle('actif', tuile === choisie);
      tuile.querySelector('.tuile__ouvrir').setAttribute('aria-expanded', tuile === choisie);
    });
  }

  tuiles.forEach((tuile) => {
    const bouton = tuile.querySelector('.tuile__ouvrir');
    bouton.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') activer(tuile); });
    bouton.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') activer(null); });
    bouton.addEventListener('focus', () => { if (bouton.matches(':focus-visible')) activer(tuile); });
    bouton.addEventListener('blur', () => activer(null));
    bouton.addEventListener('click', (e) => {
      const ferme = e.pointerType !== 'mouse' && tuile.classList.contains('actif') && !bouton.matches(':focus-visible');
      activer(ferme ? null : tuile);
    });
  });

  if (tuiles.length) document.addEventListener('keydown', (e) => { if (e.key === 'Escape') activer(null); });


  /* Miroir liquide (WebGL), partagé par toutes les pages */

  const sommets = `
    attribute vec2 position;
    void main() { gl_Position = vec4(position, 0., 1.); }
  `;

  const fragments = `
    precision highp float;
    uniform vec2 taille;
    uniform vec2 souris;
    uniform vec3 teinte;
    uniform float temps;
    uniform float ouverture;

    const vec3 ROSE   = vec3(.992, .929, .941);
    const vec3 CORAIL = vec3(1., .412, .471);
    const vec3 JAUNE  = vec3(1., .737, .259);

    // Relief : des plis lents, tirés en diagonale
    float relief(vec2 p) {
      float t = temps * .13;
      p += .38 * vec2(sin(p.y * 1.7 + t), cos(p.x * 1.4 - t * .8));
      p += .24 * vec2(sin(p.y * 3.1 - t * 1.3), cos(p.x * 2.6 + t));
      float h = sin(p.x * 2.1 + p.y * 1.5 + t);
      h += .5 * sin(p.x * 3.4 - p.y * 2.2 - t * 1.2);
      vec2 d = p - souris;
      h += .7 * exp(-dot(d, d) * 3.);
      return h;
    }

    void main() {
      vec2 uv = gl_FragCoord.xy / taille;
      vec2 p = (gl_FragCoord.xy * 2. - taille) / min(taille.x, taille.y);

      // Vague de lumière venue du projet, à droite
      float front = uv.x + ouverture * 1.5 - 1.1;
      float vague = exp(-front * front * 14.) * ouverture * (1. - ouverture) * 4.;

      vec2 e = vec2(.012, 0.);
      float h = relief(p);
      vec2 pente = vec2(relief(p + e.xy) - h, relief(p + e.yx) - h) / e.x;
      vec3 n = normalize(vec3(-pente * .55, 1.));
      vec3 r = reflect(vec3(0., 0., -1.), n);

      // Environnement réfléchi
      float a = r.y * .8 + r.x * .6;
      vec3 c = mix(ROSE, vec3(1., .80, .83), smoothstep(-.1, .75, a));
      c = mix(c, mix(CORAIL, teinte, .5 * ouverture), smoothstep(.55, .98, a) * .85);
      c = mix(c, JAUNE, smoothstep(.45, .95, -r.x * .7 + r.y * .5) * .75);
      c = mix(c, vec3(1.), smoothstep(.3, .95, -a) * .85);

      // Éclats
      vec3 l = normalize(vec3(souris - p, 1.1));
      float eclat = pow(max(dot(r, l), 0.), 38.);
      float filet = smoothstep(.06, .0, abs(a + .32));
      c += eclat * .8 + filet * .45;
      c = mix(c, vec3(1.), vague * .8);
      c = mix(c, c * mix(vec3(1.), teinte, .22), ouverture * uv.x);

      gl_FragColor = vec4(min(c, 1.), 1.);
    }
  `;

  function miroirLiquide(canvas, etat, apresDessin) {
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false });
    if (!gl) {
      canvas.style.background = 'radial-gradient(circle at 30% 40%, #fff, #ffc3ca 45%, #ffdca0 75%, #fdedf0)';
      return;
    }

    function compiler(type, source) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      return shader;
    }

    const programme = gl.createProgram();
    gl.attachShader(programme, compiler(gl.VERTEX_SHADER, sommets));
    gl.attachShader(programme, compiler(gl.FRAGMENT_SHADER, fragments));
    gl.linkProgram(programme);
    gl.useProgram(programme);

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(programme, 'position');
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    const u = Object.fromEntries(['taille', 'souris', 'teinte', 'temps', 'ouverture']
      .map((nomVariable) => [nomVariable, gl.getUniformLocation(programme, nomVariable)]));

    const souris = { x: .4, y: .5 };
    let visible = false;
    let boucle = 0;

    function dimensionner() {
      const echelle = Math.min(devicePixelRatio, 1.5) * .75;
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * echelle));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * echelle));
      gl.viewport(0, 0, canvas.width, canvas.height);
      if (!boucle) dessiner(0);
    }

    function dessiner(ms) {
      const r = canvas.getBoundingClientRect();
      if (curseur.x || curseur.y) {
        const cote = Math.min(r.width, r.height);
        const x = ((curseur.x - r.left) * 2 - r.width) / cote;
        const y = -((curseur.y - r.top) * 2 - r.height) / cote;
        souris.x += (x - souris.x) * .06;
        souris.y += (y - souris.y) * .06;
      }

      etat.ouverture += (etat.cible - etat.ouverture) * .06;
      etat.teinte = etat.teinte.map((v, i) => v + (etat.teinteCible[i] - v) * .08);

      gl.uniform2f(u.taille, canvas.width, canvas.height);
      gl.uniform2f(u.souris, souris.x, souris.y);
      gl.uniform3fv(u.teinte, etat.teinte);
      gl.uniform1f(u.temps, ms / 1000);
      gl.uniform1f(u.ouverture, etat.ouverture);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (apresDessin) apresDessin();
    }

    function animer(ms) {
      dessiner(ms);
      boucle = requestAnimationFrame(animer);
    }

    function actualiser() {
      cancelAnimationFrame(boucle);
      boucle = 0;
      if (visible && !mouvementReduit.matches) boucle = requestAnimationFrame(animer);
    }

    new ResizeObserver(dimensionner).observe(canvas);
    new IntersectionObserver(([entree]) => {
      visible = entree.isIntersecting;
      actualiser();
    }).observe(canvas);
    mouvementReduit.addEventListener('change', actualiser);
  }

  function copier(toile, haut, part, cible) {
    const ctx = cible.getContext('2d');
    ctx.drawImage(toile, 0, toile.height * haut, toile.width, toile.height * part, 0, 0, cible.width, cible.height);
  }

  document.querySelectorAll('.liquide').forEach((toile) => {
    const etat = scene && scene.contains(toile)
      ? lumiere
      : { ouverture: 0, cible: 0, teinte: [1, .41, .47], teinteCible: [1, .41, .47] };
    let image = 0;

    miroirLiquide(toile, etat, () => {
      const periodique = image++ % 3 === 0;
      // Chaque bouton montre un morceau différent de la même lumière
      boutons.forEach((bouton, i) => {
        if (!periodique && !bouton.matches(':hover, :focus-visible')) return;
        copier(toile, .12 + i % 2 * .4, 1 / 3, bouton.querySelector('.bouton__lumiere'));
      });
    });
  });
})();
