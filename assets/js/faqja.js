// Pak JavaScript për faqen. Faqja punon edhe pa të; ky skedar vetëm e bën më të këndshme.
(function () {
    'use strict';

    // 1. Pjesët shfaqen butë kur i afrohesh me lëvizje (vetëm nëse pajisja nuk kërkon më pak lëvizje).
    var paLevizje = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!paLevizje && 'IntersectionObserver' in window) {
        var pjeset = document.querySelectorAll('main section, .shifrat li, .project');
        var vrojtuesi = new IntersectionObserver(function (hyrjet) {
            hyrjet.forEach(function (h) {
                if (h.isIntersecting) {
                    h.target.classList.add('duket');
                    vrojtuesi.unobserve(h.target);
                }
            });
        }, { rootMargin: '0px 0px -8% 0px' });
        pjeset.forEach(function (p) {
            p.classList.add('zbulohet');
            vrojtuesi.observe(p);
        });
    }

    // 2. Fotot e portofolit zmadhohen me një klik.
    var fotot = document.querySelectorAll('.project-image img');
    if (!fotot.length || typeof HTMLDialogElement !== 'function') return;

    var dritarja = document.createElement('dialog');
    dritarja.className = 'zmadhimi';
    dritarja.innerHTML = '<button type="button" class="mbyll" aria-label="Mbyll">×</button><img alt="">';
    document.body.appendChild(dritarja);
    var fotoMadhe = dritarja.querySelector('img');

    fotot.forEach(function (foto) {
        foto.classList.add('zmadhohet');
        foto.setAttribute('tabindex', '0');
        foto.setAttribute('role', 'button');
        foto.setAttribute('title', 'Kliko për ta parë më të madhe');
        function hap() {
            fotoMadhe.src = foto.currentSrc || foto.src;
            fotoMadhe.alt = foto.alt;
            dritarja.showModal();
        }
        foto.addEventListener('click', hap);
        foto.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hap(); }
        });
    });

    dritarja.addEventListener('click', function (e) {
        if (e.target !== fotoMadhe) dritarja.close();
    });
})();
