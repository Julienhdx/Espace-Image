/* ESPACE IMAGE — petits comportements communs à toutes les pages */
/* Quand tu modifies ce fichier, augmente le numéro "?v=" dans les pages HTML pour que les navigateurs prennent la nouvelle version. */
(function () {
    var navbar = document.querySelector('.navbar');
    var toggle = document.querySelector('.menu-toggle');

    /* Bouton "Menu" sur téléphone */
    if (toggle && navbar) {
        toggle.addEventListener('click', function () {
            var open = navbar.classList.toggle('menu-open');
            toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        });
    }

    /* Menus déroulants : s'ouvrent aussi au clic (pas seulement au survol) */
    var dropdowns = document.querySelectorAll('.dropdown');
    dropdowns.forEach(function (dd) {
        var btn = dd.querySelector('.dropbtn');
        btn.addEventListener('click', function (e) {
            e.stopPropagation();
            var isOpen = dd.classList.contains('open');
            dropdowns.forEach(function (o) {
                o.classList.remove('open');
                o.querySelector('.dropbtn').setAttribute('aria-expanded', 'false');
            });
            if (!isOpen) {
                dd.classList.add('open');
                btn.setAttribute('aria-expanded', 'true');
            }
        });
    });
    document.addEventListener('click', function () {
        dropdowns.forEach(function (o) {
            o.classList.remove('open');
            o.querySelector('.dropbtn').setAttribute('aria-expanded', 'false');
        });
    });

    /* Année du pied de page : suit la date de l'appareil (2027 l'an prochain, etc.) */
    var year = String(new Date().getFullYear());
    document.querySelectorAll('[data-current-year]').forEach(function (el) {
        el.textContent = year;
    });

    /* Horaires : met en avant le jour actuel */
    var today = new Date().getDay(); /* 0 = dimanche */
    var row = document.querySelector('.schedule [data-day="' + today + '"]');
    if (row) row.classList.add('today');

    /* Tarifs : agrandir une affiche au clic */
    var items = document.querySelectorAll('.tarif-item');
    if (items.length) {
        var box = document.createElement('div');
        box.className = 'lightbox';
        box.setAttribute('role', 'dialog');
        box.setAttribute('aria-modal', 'true');
        box.innerHTML = '<button type="button" class="lightbox-close">✕ Fermer</button><img alt="">';
        document.body.appendChild(box);
        var big = box.querySelector('img');
        var close = box.querySelector('.lightbox-close');
        var last = null;

        function hide() {
            box.classList.remove('open');
            document.body.style.overflow = '';
            if (last) last.focus();
        }

        items.forEach(function (a) {
            a.addEventListener('click', function (e) {
                e.preventDefault();
                last = a;
                var img = a.querySelector('img');
                big.src = a.getAttribute('href');
                big.alt = img ? img.alt : '';
                box.classList.add('open');
                document.body.style.overflow = 'hidden';
                close.focus();
            });
        });
        box.addEventListener('click', function (e) { if (e.target !== big) hide(); });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && box.classList.contains('open')) hide();
        });
    }
    /* Liens vers un service externe (Google Maps…) : on prévient avant de quitter le site */
    var leaving = document.querySelectorAll('a[data-external]');
    if (leaving.length && typeof HTMLDialogElement === 'function') {
        var dlg = document.createElement('dialog');
        dlg.className = 'leave-dialog';
        dlg.setAttribute('aria-labelledby', 'leave-title');
        dlg.innerHTML =
            '<span class="eyebrow">Lien externe</span>' +
            '<h2 id="leave-title">Vous quittez le site</h2>' +
            '<p>Ce lien ouvre <strong class="leave-name"></strong>, un service externe. ' +
            'Il peut utiliser des cookies et collecter des données selon ses propres règles.</p>' +
            '<div class="leave-actions">' +
            '<button type="button" class="btn btn-outline leave-cancel">Annuler</button>' +
            '<a class="btn btn-primary leave-go" target="_blank" rel="noopener">Continuer</a>' +
            '</div>';
        document.body.appendChild(dlg);
        var go = dlg.querySelector('.leave-go');
        dlg.querySelector('.leave-cancel').addEventListener('click', function () { dlg.close(); });
        go.addEventListener('click', function () { dlg.close(); });
        /* clic à côté de la fenêtre = annuler */
        dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });

        leaving.forEach(function (a) {
            a.addEventListener('click', function (e) {
                e.preventDefault();
                var name = a.getAttribute('data-external');
                dlg.querySelector('.leave-name').textContent = name;
                go.href = a.href;
                go.textContent = 'Continuer vers ' + name;
                dlg.showModal();
                dlg.querySelector('.leave-cancel').focus();
            });
        });
    }

    /* Bouton "Copier l'adresse" (pour ceux dont le bouton mail ne s'ouvre pas) */
    document.querySelectorAll('.copy-mail').forEach(function (b) {
        if (!navigator.clipboard) { b.hidden = true; return; }
        b.addEventListener('click', function () {
            navigator.clipboard.writeText(b.getAttribute('data-copy')).then(function () {
                b.textContent = 'Adresse copiée ✓';
                b.classList.add('copied');
                setTimeout(function () { b.textContent = "Copier l'adresse"; b.classList.remove('copied'); }, 2500);
            });
        });
    });

    /* ---------- Animations ---------- */
    var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* Barre de menu qui s'affine quand on descend */
    if (navbar) {
        var onScroll = function () { navbar.classList.toggle('scrolled', window.scrollY > 40); };
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
    }

    /* Plan : l'épingle tombe en place quand le plan devient visible */
    var plan = document.querySelector('.map-plan');
    if (plan && !calm && 'IntersectionObserver' in window) {
        plan.classList.add('pin-wait');
        var pinObs = new IntersectionObserver(function (entries) {
            if (entries[0].isIntersecting) {
                setTimeout(function () {
                    plan.classList.remove('pin-wait');
                    plan.classList.add('pin-in');
                }, 350);
                pinObs.disconnect();
            }
        }, { threshold: 0.4 });
        pinObs.observe(plan);
    }

    /* Les blocs apparaissent en douceur pendant le défilement */
    if (!calm && 'IntersectionObserver' in window) {
        var targets = document.querySelectorAll(
            '.service-link, .split-section > *, .map-container, .social-block, ' +
            '.studio-card, .pack-card, .pack-complet, .tarif-item, .content-box, ' +
            '.gallery img, .cta-band, .note-box, .reminder-box, .help-line, .send-box, .footer-brand-year'
        );
        var seen = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                if (en.isIntersecting) {
                    var el = en.target.revealTarget || en.target;
                    el.classList.add('is-visible');
                    seen.unobserve(el);
                    /* Une fois apparu, on rend la main aux effets de survol */
                    setTimeout(function () {
                        el.classList.remove('reveal', 'is-visible');
                        el.style.removeProperty('--delay');
                    }, 1500);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

        targets.forEach(function (el) {
            /* Ce qui est déjà visible à l'ouverture reste tel quel (pas de clignotement) */
            if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return;
            /* Petit décalage entre voisins d'une même grille */
            var i = Array.prototype.indexOf.call(el.parentNode.children, el);
            el.style.setProperty('--delay', (Math.min(i, 5) * 0.08) + 's');
            el.classList.add('reveal');
            /* "2026" est masqué au départ : on surveille son parent à la place */
            if (el.classList.contains('footer-brand-year')) {
                el.parentNode.revealTarget = el;
                seen.observe(el.parentNode);
            } else {
                seen.observe(el);
            }
        });
    }
})();
