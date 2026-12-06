/* ESPACE IMAGE — petits comportements communs à toutes les pages */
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
})();
