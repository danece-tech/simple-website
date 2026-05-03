/**
 * OwlsEye — site-wide interactions (GPU-friendly: transform + opacity only)
 * Page entrance · navbar scroll · mobile nav · scroll reveals · lazy map · hero skeleton
 */

(function () {
    'use strict';

    var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* -------------------------------------------------------------------------
       Navbar — stronger scrim + shadow after scroll (transform-free)
       ------------------------------------------------------------------------- */
    function initNavScroll() {
        var nav = document.querySelector('.site-nav');
        if (!nav) return;

        var threshold = 16;

        function update() {
            if (window.scrollY > threshold) {
                nav.classList.add('site-nav--scrolled');
            } else {
                nav.classList.remove('site-nav--scrolled');
            }
        }

        update();
        window.addEventListener('scroll', update, { passive: true });
    }

    /* -------------------------------------------------------------------------
       Mobile navigation
       ------------------------------------------------------------------------- */
    function initMobileNav() {
        var nav = document.querySelector('.site-nav');
        var toggle = document.querySelector('[data-nav-toggle]');
        var panel = document.querySelector('[data-nav-panel]');
        if (!nav || !toggle || !panel) return;

        function setOpen(open) {
            toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
            nav.classList.toggle('is-open', open);
            document.body.classList.toggle('overflow-hidden', open);
        }

        toggle.addEventListener('click', function () {
            setOpen(!nav.classList.contains('is-open'));
        });

        panel.querySelectorAll('a').forEach(function (link) {
            link.addEventListener('click', function () {
                setOpen(false);
            });
        });
    }

    /* -------------------------------------------------------------------------
       Scroll-triggered section reveals (IntersectionObserver)
       ------------------------------------------------------------------------- */
    function initScrollReveals() {
        var nodes = document.querySelectorAll('[data-reveal]');
        if (!nodes.length) return;

        if (prefersReducedMotion) {
            nodes.forEach(function (el) {
                el.classList.add('reveal-visible');
            });
            return;
        }

        var observer = new IntersectionObserver(
            function (entries) {
                entries.forEach(function (entry) {
                    if (!entry.isIntersecting) return;
                    var el = entry.target;
                    var delay = parseInt(el.getAttribute('data-reveal-delay'), 10);
                    if (!isNaN(delay) && delay > 0) {
                        el.style.transitionDelay = delay + 'ms';
                    }
                    el.classList.add('reveal-visible');
                    observer.unobserve(el);
                });
            },
            { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
        );

        nodes.forEach(function (el) {
            observer.observe(el);
        });
    }

    /* -------------------------------------------------------------------------
       Smooth anchor navigation with fixed header offset
       ------------------------------------------------------------------------- */
    function initAnchorScroll() {
        document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
            anchor.addEventListener('click', function (e) {
                var id = this.getAttribute('href');
                if (!id || id === '#') return;
                var target = document.querySelector(id);
                if (!target) return;
                e.preventDefault();
                target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
                history.pushState(null, '', id);
            });
        });
    }

    /* -------------------------------------------------------------------------
       Hero video — hide shimmer skeleton when frames are ready
       ------------------------------------------------------------------------- */
    function initHeroSkeleton() {
        var video = document.querySelector('.bg-video');
        var skeleton = document.querySelector('[data-hero-skeleton]');
        if (!video || !skeleton) return;

        function hideSkeleton() {
            skeleton.classList.add('pointer-events-none', 'opacity-0');
            setTimeout(function () {
                skeleton.classList.add('hidden');
            }, 400);
        }

        if (video.readyState >= 2) {
            hideSkeleton();
        } else {
            video.addEventListener('loadeddata', hideSkeleton, { once: true });
            video.addEventListener('error', hideSkeleton, { once: true });
        }

        setTimeout(hideSkeleton, 8000);
    }

    /* -------------------------------------------------------------------------
       Lazy iframe (map) — load src when section enters view
       ------------------------------------------------------------------------- */
    function initLazyMap() {
        var iframe = document.querySelector('[data-lazy-map]');
        if (!iframe) return;

        var src = iframe.getAttribute('data-src');
        if (!src) return;

        function load() {
            iframe.setAttribute('src', src);
            iframe.removeAttribute('data-src');
        }

        var section = iframe.closest('section') || iframe.parentElement;
        var observer = new IntersectionObserver(
            function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        load();
                        observer.disconnect();
                    }
                });
            },
            { rootMargin: '120px', threshold: 0 }
        );

        observer.observe(section || iframe);
    }

    document.addEventListener('DOMContentLoaded', function () {
        initNavScroll();
        initMobileNav();
        initScrollReveals();
        initAnchorScroll();
        initHeroSkeleton();
        initLazyMap();
    });
})();
