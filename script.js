(function () {
    var loader = document.getElementById("page-loader");
    function hideLoader() {
        document.body.classList.remove("is-loading");
        if (loader) loader.classList.add("is-done");
    }
    if (document.readyState === "complete") setTimeout(hideLoader, 280);
    else window.addEventListener("load", function () { setTimeout(hideLoader, 280); });
    setTimeout(hideLoader, 2200);

    document.addEventListener("click", function (e) {
        var a = e.target.closest("a[href]");
        if (!a) return;
        var href = a.getAttribute("href");
        if (!href) return;
        if (href.charAt(0) === "#" && href.length > 1) {
            var el = document.querySelector(href);
            if (el) {
                e.preventDefault();
                el.scrollIntoView({ behavior: "smooth", block: "start" });
                if (history.pushState) history.pushState(null, "", href);
            }
            return;
        }
        try {
            var url = new URL(a.href, location.href);
            if (url.origin === location.origin && !a.target && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
                if (url.pathname !== location.pathname) {
                    e.preventDefault();
                    document.body.classList.add("is-leaving");
                    setTimeout(function () { location.href = a.href; }, 320);
                }
            }
        } catch (err) {}
    });
})();

(function () {
    'use strict';

    const header = document.getElementById('header');
    const burger = document.getElementById('burger');
    const mobileMenu = document.getElementById('mobile-menu');
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('section[id]');

    function onScroll() {
        if (header) {
            header.classList.toggle('scrolled', window.scrollY > 20);
        }
        updateActiveNav();
    }

    function updateActiveNav() {
        const line = window.scrollY + window.innerHeight * 0.3;
        let current = 'home';
        sections.forEach((section) => {
            if (line >= section.offsetTop) {
                current = section.id;
            }
        });
        navLinks.forEach((link) => {
            link.classList.toggle('active', link.getAttribute('href') === '#' + current);
        });
    }

    function closeMenu() {
        if (!burger || !mobileMenu) return;
        burger.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
        mobileMenu.classList.remove('open');
    }

    if (burger && mobileMenu) {
        burger.addEventListener('click', () => {
            const open = !mobileMenu.classList.contains('open');
            burger.classList.toggle('open', open);
            burger.setAttribute('aria-expanded', String(open));
            mobileMenu.classList.toggle('open', open);
        });

        mobileMenu.querySelectorAll('a').forEach((a) => {
            a.addEventListener('click', closeMenu);
        });
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
})();
