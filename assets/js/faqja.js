/* =========================================================
   faqja.js: pjesa interaktive e faqes
   Faqja lexohet e plotë edhe pa këtë skedar.
   Çdo pjesë është e ndarë dhe e shpjeguar, që ta kuptojë
   kushdo që e lexon për të mësuar.
   ========================================================= */
(function () {
    'use strict';

    var rrenja = document.documentElement;
    var paLevizje = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var kaVezhgues = 'IntersectionObserver' in window;

    /* ---------- 1. Tema e çelët / e errët ----------
       Zgjedhja ruhet në shfletues (localStorage). */
    var butoniTemes = document.getElementById('ndryshoTemen');
    if (butoniTemes) {
        butoniTemes.addEventListener('click', function () {
            var eRe = rrenja.getAttribute('data-bs-theme') === 'dark' ? 'light' : 'dark';
            rrenja.setAttribute('data-bs-theme', eRe);
            localStorage.setItem('tema', eRe);
        });
    }

    /* ---------- 2. Menuja merr hije kur bën scroll; butoni "lart" shfaqet ---------- */
    var menuja = document.getElementById('menuja');
    var lart = document.getElementById('lart');
    function kurLeviz() {
        var y = window.scrollY;
        if (menuja) menuja.classList.toggle('e-levizur', y > 10);
        if (lart) lart.classList.toggle('duket', y > 600);
    }
    window.addEventListener('scroll', kurLeviz, { passive: true });
    kurLeviz();

    /* ---------- 3. Në telefon, menuja mbyllet pasi zgjedh një lidhje ---------- */
    var lidhjet = document.getElementById('lidhjet');
    if (lidhjet && window.bootstrap) {
        lidhjet.querySelectorAll('.nav-link').forEach(function (a) {
            a.addEventListener('click', function () {
                if (lidhjet.classList.contains('show')) {
                    bootstrap.Collapse.getOrCreateInstance(lidhjet).hide();
                }
            });
        });
    }

    /* ---------- 4. Pjesët shfaqen butë kur u afrohesh ---------- */
    if (!paLevizje && kaVezhgues) {
        var vezhguesi = new IntersectionObserver(function (hyrjet) {
            hyrjet.forEach(function (h) {
                if (!h.isIntersecting) return;
                h.target.classList.add('duket');
                vezhguesi.unobserve(h.target);
            });
        }, { rootMargin: '0px 0px -10% 0px' });

        document.querySelectorAll('.seksion .titulli, .seksion .karte, .shifra, .pike').forEach(function (el) {
            el.classList.add('zbulohet');
            vezhguesi.observe(el);
        });
    }

    /* ---------- 5. Shifrat numërohen nga 0 kur shfaqen ---------- */
    function numero(el) {
        var deri = parseInt(el.getAttribute('data-numri'), 10);
        var pas = el.getAttribute('data-pas') || '';
        var kohezgjatja = 1200;
        var fillimi = null;
        function hap(koha) {
            if (fillimi === null) fillimi = koha;
            var p = Math.min((koha - fillimi) / kohezgjatja, 1);
            var lehtesuar = 1 - Math.pow(1 - p, 3);
            el.textContent = Math.round(deri * lehtesuar) + pas;
            if (p < 1) requestAnimationFrame(hap);
        }
        requestAnimationFrame(hap);
    }

    if (!paLevizje && kaVezhgues) {
        var vShifrat = new IntersectionObserver(function (hyrjet) {
            hyrjet.forEach(function (h) {
                if (!h.isIntersecting) return;
                numero(h.target);
                vShifrat.unobserve(h.target);
            });
        }, { threshold: .6 });
        document.querySelectorAll('[data-numri]').forEach(function (el) { vShifrat.observe(el); });
    }

    /* ---------- 6. Shiritat e gjuhëve mbushen kur shfaqen ---------- */
    if (!paLevizje && kaVezhgues) {
        var shiritat = document.querySelectorAll('.progress-bar');
        shiritat.forEach(function (s) {
            s.dataset.gjeresia = s.style.width;
            s.style.width = '0%';
        });
        var vShiritat = new IntersectionObserver(function (hyrjet) {
            hyrjet.forEach(function (h) {
                if (!h.isIntersecting) return;
                h.target.style.width = h.target.dataset.gjeresia;
                vShiritat.unobserve(h.target);
            });
        }, { threshold: .5 });
        shiritat.forEach(function (s) { vShiritat.observe(s); });
    }

    /* ---------- 7. Filtri i çertifikatave ---------- */
    var butonatFiltrit = document.querySelectorAll('[data-filtri]');
    var certifikatat = document.querySelectorAll('.cert');
    butonatFiltrit.forEach(function (b) {
        b.addEventListener('click', function () {
            var zgjedhja = b.getAttribute('data-filtri');
            butonatFiltrit.forEach(function (x) {
                var aktiv = x === b;
                x.classList.toggle('active', aktiv);
                x.setAttribute('aria-pressed', aktiv ? 'true' : 'false');
            });
            certifikatat.forEach(function (c) {
                var shfaq = zgjedhja === 'te-gjitha' || c.getAttribute('data-kategoria') === zgjedhja;
                c.classList.toggle('fshehur', !shfaq);
                if (shfaq) {
                    c.classList.remove('hyn');
                    void c.offsetWidth; // rinis animacionin
                    c.classList.add('hyn');
                    var karta = c.querySelector('.zbulohet');
                    if (karta) karta.classList.add('duket');
                }
            });
        });
    });

    /* ---------- 8. Zmadhimi i fotove (Bootstrap Modal) ---------- */
    var dritarja = document.getElementById('dritarjaFoto');
    var fotoMadhe = document.getElementById('fotoMadhe');
    if (dritarja && fotoMadhe && window.bootstrap) {
        var modali = bootstrap.Modal.getOrCreateInstance(dritarja);
        document.querySelectorAll('[data-foto]').forEach(function (b) {
            b.addEventListener('click', function () {
                var img = b.querySelector('img');
                fotoMadhe.src = b.getAttribute('data-foto');
                fotoMadhe.alt = img ? img.alt : '';
                modali.show();
            });
        });
        dritarja.addEventListener('hidden.bs.modal', function () {
            fotoMadhe.removeAttribute('src');
        });
    }

    /* ---------- 9. Kopjimi i e-mailit ---------- */
    var njoftimi = document.getElementById('njoftimi');
    function tregoNjoftimin() {
        if (njoftimi && window.bootstrap) bootstrap.Toast.getOrCreateInstance(njoftimi, { delay: 2200 }).show();
    }
    document.querySelectorAll('[data-kopjo]').forEach(function (b) {
        b.addEventListener('click', function () {
            var teksti = b.getAttribute('data-kopjo');
            if (navigator.clipboard && window.isSecureContext) {
                navigator.clipboard.writeText(teksti).then(tregoNjoftimin);
            } else {
                var fusha = document.createElement('textarea');
                fusha.value = teksti;
                document.body.appendChild(fusha);
                fusha.select();
                try { document.execCommand('copy'); tregoNjoftimin(); } catch (e) { /* shfletues i vjetër */ }
                fusha.remove();
            }
        });
    });

    /* ---------- 10. Forma e kontaktit ----------
       Mesazhi dërgohet pa u larguar nga faqja (fetch), te shërbimi Web3Forms,
       që e përcjell te e-maili. Pa JavaScript, forma dërgohet në mënyrën e zakonshme.
       Nëse shërbimi nuk përgjigjet, vizitori e hap mesazhin në e-mailin e vet,
       të shkruar gati, që të mos humbasë asgjë. */
    var forma = document.getElementById('formaKontaktit');
    if (forma && window.fetch) {
        var sukses = document.getElementById('sukses');
        var gabimi = document.getElementById('gabimi');
        var butoni = document.getElementById('dergoButoni');
        var mesazhi = document.getElementById('mesazhi');
        var numruesi = document.getElementById('numruesi');

        // Numëruesi i shkronjave poshtë mesazhit
        mesazhi.addEventListener('input', function () {
            numruesi.textContent = mesazhi.value.length;
        });

        function duke(poDergohet) {
            butoni.disabled = poDergohet;
            butoni.querySelector('.teksti-normal').classList.toggle('d-none', poDergohet);
            butoni.querySelector('.teksti-duke').classList.toggle('d-none', !poDergohet);
        }

        forma.addEventListener('submit', function (e) {
            e.preventDefault();
            gabimi.classList.add('d-none');

            // Kontrolli i fushave me stilin e Bootstrap-it
            if (!forma.checkValidity()) {
                forma.classList.add('was-validated');
                var ePara = forma.querySelector(':invalid');
                if (ePara) ePara.focus();
                return;
            }

            var te = {};
            new FormData(forma).forEach(function (vlera, emri) { te[emri] = vlera; });
            if (te.botcheck) return; // spam
            delete te.botcheck;
            delete te.redirect;
            te.subject = 'Mesazh nga faqja: ' + te.Tema + ' (' + te.Emri + ')';
            te.from_name = te.Emri + ' (nga faqja)';

            // Rezerva: i njëjti mesazh, gati për t'u hapur në e-mail
            var trupi = 'Tema: ' + te.Tema + '\n' +
                'Emri: ' + te.Emri + '\n' +
                (te.Telefoni ? 'Telefoni: ' + te.Telefoni + '\n' : '') +
                (te.Kompania ? 'Kompania: ' + te.Kompania + '\n' : '') +
                '\n' + te.Mesazhi;
            document.getElementById('hapEmailin').href = 'mailto:kreshnik.kamolli@proton.me' +
                '?subject=' + encodeURIComponent(te.subject) + '&body=' + encodeURIComponent(trupi);
            document.getElementById('hapWhatsApp').href = 'https://wa.me/355692868686?text=' +
                encodeURIComponent('Përshëndetje Kreshnik, jam ' + te.Emri + '. ' + te.Mesazhi);

            // Nëse shërbimi nuk përgjigjet brenda 25 sekondash, kalojmë te rezerva
            var nderprerja = window.AbortController ? new AbortController() : null;
            var afati = setTimeout(function () { if (nderprerja) nderprerja.abort(); }, 25000);

            duke(true);
            fetch(forma.action, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                body: JSON.stringify(te),
                signal: nderprerja ? nderprerja.signal : undefined
            })
                .then(function (p) { return p.json(); })
                .then(function (r) {
                    if (r.success !== true && String(r.success) !== 'true') throw new Error(r.message || 'gabim');
                    forma.classList.add('d-none');
                    sukses.classList.remove('d-none');
                    sukses.focus();
                })
                .catch(function () {
                    gabimi.classList.remove('d-none');
                })
                .then(function () { clearTimeout(afati); duke(false); });
        });

        document.getElementById('mesazhiRi').addEventListener('click', function () {
            forma.reset();
            forma.classList.remove('was-validated', 'd-none');
            numruesi.textContent = '0';
            sukses.classList.add('d-none');
            document.getElementById('emri').focus();
        });
    }

    /* ---------- 11. Viti në fund të faqes përditësohet vetë ---------- */
    var viti = document.getElementById('viti');
    if (viti) viti.textContent = new Date().getFullYear();

    /* ---------- 11b. Roli në krye shkruhet vetë, shkronjë pas shkronje ----------
       Lexuesit e ekranit lexojnë kopjen e plotë të fshehur, jo shkronjat një nga një.
       Pa JavaScript, ose me "pa lëvizje", teksti del i plotë që në fillim. */
    var roli = document.querySelector('.hero .roli');
    var roliTeksti = roli ? roli.querySelector('.roli-teksti') : null;
    if (roliTeksti && !paLevizje) {
        var tekstiPlote = roliTeksti.textContent;
        var shkronja = 0;
        roli.style.minHeight = roli.offsetHeight + 'px'; // që faqja të mos kërcejë ndërsa shkruhet
        roliTeksti.textContent = '';
        roli.classList.add('duke-shkruar');

        var shkruaj = function () {
            shkronja++;
            roliTeksti.textContent = tekstiPlote.slice(0, shkronja);
            if (shkronja < tekstiPlote.length) {
                var germa = tekstiPlote.charAt(shkronja - 1);
                setTimeout(shkruaj, germa === '·' ? 260 : 45 + Math.random() * 45);
            } else {
                roli.classList.remove('duke-shkruar');
                roli.style.minHeight = '';
            }
        };
        setTimeout(shkruaj, 700);
    }

    /* ---------- 12. Rrjeti i lëvizshëm në krye ----------
       Pika që lëvizin ngadalë dhe lidhen me vija kur afrohen, si nyjet e një rrjeti.
       Ndalet kur kreu nuk duket, që të mos harxhojë bateri.
       Kur përdoruesi ka zgjedhur "pa lëvizje", vizatohet vetëm një herë, pa animacion. */
    var kanavaca = document.querySelector('.hero-rrjeti');
    if (kanavaca && kanavaca.getContext) {
        var ctx = kanavaca.getContext('2d');
        var nyjet = [];
        var gjeresia = 0, lartesia = 0;
        var largesiaMax = 140;
        var duketKreu = true;
        var nePune = false;

        function pergatit() {
            var dpr = Math.min(window.devicePixelRatio || 1, 2);
            gjeresia = kanavaca.offsetWidth;
            lartesia = kanavaca.offsetHeight;
            kanavaca.width = gjeresia * dpr;
            kanavaca.height = lartesia * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            largesiaMax = gjeresia < 600 ? 110 : 140;

            var sa = Math.max(18, Math.min(70, Math.round(gjeresia * lartesia / 15000)));
            nyjet = [];
            for (var i = 0; i < sa; i++) {
                nyjet.push({
                    x: Math.random() * gjeresia,
                    y: Math.random() * lartesia,
                    vx: (Math.random() - 0.5) * 0.35,
                    vy: (Math.random() - 0.5) * 0.35,
                    r: Math.random() * 1.6 + 1
                });
            }
        }

        function vizato() {
            ctx.clearRect(0, 0, gjeresia, lartesia);
            var i, j, a, b, dx, dy, d;

            for (i = 0; i < nyjet.length; i++) {
                a = nyjet[i];
                if (!paLevizje) {
                    a.x += a.vx;
                    a.y += a.vy;
                    if (a.x < 0 || a.x > gjeresia) a.vx *= -1;
                    if (a.y < 0 || a.y > lartesia) a.vy *= -1;
                }
            }

            ctx.lineWidth = 1;
            for (i = 0; i < nyjet.length; i++) {
                a = nyjet[i];
                for (j = i + 1; j < nyjet.length; j++) {
                    b = nyjet[j];
                    dx = a.x - b.x;
                    dy = a.y - b.y;
                    d = Math.sqrt(dx * dx + dy * dy);
                    if (d < largesiaMax) {
                        ctx.strokeStyle = 'rgba(159, 230, 216, ' + ((1 - d / largesiaMax) * 0.45).toFixed(3) + ')';
                        ctx.beginPath();
                        ctx.moveTo(a.x, a.y);
                        ctx.lineTo(b.x, b.y);
                        ctx.stroke();
                    }
                }
            }

            ctx.fillStyle = 'rgba(159, 230, 216, .85)';
            for (i = 0; i < nyjet.length; i++) {
                a = nyjet[i];
                ctx.beginPath();
                ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        function cikli() {
            if (!duketKreu) { nePune = false; return; }
            vizato();
            window.requestAnimationFrame(cikli);
        }

        function nise() {
            if (paLevizje) { vizato(); return; }
            if (!nePune) { nePune = true; window.requestAnimationFrame(cikli); }
        }

        pergatit();
        nise();

        var pritja;
        window.addEventListener('resize', function () {
            clearTimeout(pritja);
            pritja = setTimeout(function () { pergatit(); if (paLevizje) vizato(); }, 200);
        });

        if ('IntersectionObserver' in window) {
            new IntersectionObserver(function (te) {
                duketKreu = te[0].isIntersecting;
                if (duketKreu) nise();
            }).observe(kanavaca);
        }
    }
})();
