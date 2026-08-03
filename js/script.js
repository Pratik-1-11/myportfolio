(function () {
    'use strict';

    var doc = document;
    var root = doc.documentElement;

    root.classList.add('js-anim');

    function $(sel, ctx) {
        return (ctx || doc).querySelector(sel);
    }

    function $$(sel, ctx) {
        return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel));
    }

    var prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function hasTouch() {
        return window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    }

    var themeToggle = $('.theme-toggle');
    var backToTopBtn = $('.back-to-top');
    var hamburger = $('.hamburger');
    var navLinks = $('.nav-links');
    var navItems = $$('.nav-links a');
    var navbar = $('.navbar');
    var progressBar = $('.scroll-progress');
    var sections = $$('main section[id], .hero[id], .blog-post, .subpage-header');

    var savedTheme = localStorage.getItem('theme') ||
        (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    root.setAttribute('data-theme', savedTheme);

    function updateThemeIcon(theme) {
        if (!themeToggle) return;
        var icon = themeToggle.querySelector('i');
        if (icon) icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
    }

    updateThemeIcon(savedTheme);

    if (themeToggle) {
        themeToggle.addEventListener('click', function () {
            var current = root.getAttribute('data-theme');
            var next = current === 'dark' ? 'light' : 'dark';
            root.setAttribute('data-theme', next);
            localStorage.setItem('theme', next);
            updateThemeIcon(next);
        });
    }

    function closeMenu() {
        if (!hamburger || !navLinks) return;
        hamburger.classList.remove('active');
        navLinks.classList.remove('active');
        doc.body.classList.remove('menu-open');
        hamburger.setAttribute('aria-expanded', 'false');
    }

    if (hamburger && navLinks) {
        hamburger.addEventListener('click', function () {
            var expanded = hamburger.getAttribute('aria-expanded') === 'true';
            hamburger.classList.toggle('active');
            navLinks.classList.toggle('active');
            doc.body.classList.toggle('menu-open');
            hamburger.setAttribute('aria-expanded', String(!expanded));
        });

        navItems.forEach(function (link) {
            link.addEventListener('click', function () {
                if (window.innerWidth <= 768) closeMenu();
            });
        });

        doc.addEventListener('click', function (e) {
            if (navLinks.classList.contains('active') &&
                !navLinks.contains(e.target) &&
                !(hamburger && hamburger.contains(e.target))) {
                closeMenu();
            }
        });

        doc.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && navLinks.classList.contains('active')) closeMenu();
        });
    }

    function onScroll() {
        var y = window.scrollY || root.scrollTop || 0;

        if (navbar) navbar.classList.toggle('scrolled', y > 10);

        if (backToTopBtn) backToTopBtn.classList.toggle('visible', y > 400);

        if (progressBar) {
            var max = doc.documentElement.scrollHeight - window.innerHeight;
            root.style.setProperty('--scroll', String(max > 0 ? Math.min(y / max, 1) : 0));
        }

        if (!sections.length || !navItems.length) return;
        var current = '';
        for (var i = 0; i < sections.length; i++) {
            var s = sections[i];
            if (!s.id) continue;
            if (y >= s.offsetTop - 220) current = '#' + s.id;
        }
        navItems.forEach(function (link) {
            link.classList.toggle('active', link.getAttribute('href') === current);
        });
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (backToTopBtn) {
        backToTopBtn.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        });
    }

    function initReveal() {
        var targets = $$('[data-reveal], [data-aos]');
        if (!targets.length) return;

        if (!('IntersectionObserver' in window)) {
            targets.forEach(function (el) { el.classList.add('revealed'); });
            return;
        }

        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('revealed');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

        targets.forEach(function (el) { observer.observe(el); });
    }

    function initTilt() {
        if (prefersReducedMotion || hasTouch()) return;
        var cards = $$('.project-card, .skill-module, .blog-card');
        cards.forEach(function (card) {
            card.addEventListener('mousemove', function (e) {
                var r = card.getBoundingClientRect();
                var px = (e.clientX - r.left) / r.width - 0.5;
                var py = (e.clientY - r.top) / r.height - 0.5;
                requestAnimationFrame(function () {
                    card.style.transform = 'perspective(900px) rotateY(' + (px * 6).toFixed(2) + 'deg) rotateX(' + (-py * 6).toFixed(2) + 'deg) translateY(-3px)';
                });
            });
            card.addEventListener('mouseleave', function () {
                requestAnimationFrame(function () { card.style.transform = ''; });
            });
        });
    }

    function initBoot() {
        var screen = $('.boot-screen');
        if (!screen) return;

        var lines = $$('.boot-line', screen);
        var duration = prefersReducedMotion ? 250 : 1650;

        if (prefersReducedMotion || !lines.length) {
            finish();
            return;
        }

        var shown = 0;
        lines.forEach(function (line, idx) {
            var text = line.getAttribute('data-text') || '';
            setTimeout(function () {
                line.textContent = text;
                shown++;
                if (shown === lines.length) setTimeout(finish, 320);
            }, (idx / lines.length) * duration);
        });

        function finish() {
            screen.classList.add('hidden');
            setTimeout(function () {
                if (screen.parentNode) screen.parentNode.removeChild(screen);
            }, 400);
        }
    }

    function initForm() {
        var form = $('#contact-form');
        if (!form) return;

        form.addEventListener('submit', function (e) {
            e.preventDefault();

            var msg = form.querySelector('.form-msg');
            var btn = form.querySelector('button[type="submit"]');
            var original = btn ? btn.textContent : '';

            if (msg) { msg.classList.remove('success', 'error'); msg.textContent = ''; }
            if (btn) { btn.disabled = true; btn.textContent = 'sending …'; }

            function showMsg(kind, text) {
                if (!msg) return;
                msg.classList.add(kind);
                msg.textContent = text;
            }

            fetch(form.getAttribute('action') || '', {
                method: 'POST',
                body: new FormData(form),
                headers: { 'Accept': 'application/json' }
            }).then(function (res) {
                if (res.ok) {
                    showMsg('success', '✓ message delivered');
                    form.reset();
                } else {
                    showMsg('error', '✗ failed to send — try again');
                }
            }).catch(function () {
                showMsg('error', '✗ network error — try again');
            }).finally(function () {
                if (btn) { btn.disabled = false; btn.textContent = original; }
            });
        });
    }

    function initExternal() {
        $$('a[href^="http"]').forEach(function (link) {
            if (link.hostname && link.hostname !== window.location.hostname) {
                link.setAttribute('target', '_blank');
                link.setAttribute('rel', 'noopener noreferrer');
            }
        });
    }

    function boot() {
        initReveal();
        initBoot();
        initForm();
        initTilt();
        initExternal();
    }

    if (doc.readyState === 'loading') {
        doc.addEventListener('DOMContentLoaded', boot);
    } else {
        boot();
    }
})();