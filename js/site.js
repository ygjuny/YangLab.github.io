/* ==========================================================================
   Yang Lab - Shared Interactive Behaviors
   Mobile Menu · Hero Carousel · Auto Counters · Lightbox Gallery · Back-to-Top
   ========================================================================== */

(function () {
    'use strict';

    /* ----------------------------------------------------------------------
       1. Mobile Navigation Toggle
       ---------------------------------------------------------------------- */
    function initMobileNav() {
        var toggle = document.querySelector('.nav-toggle');
        var menu = document.querySelector('.nav-menu');
        if (!toggle || !menu) return;

        toggle.addEventListener('click', function () {
            var isOpen = menu.classList.toggle('is-open');
            toggle.setAttribute('aria-expanded', String(isOpen));
        });
    }

    /* ----------------------------------------------------------------------
       2. Automatic Item Counting (Zero Manual Maintenance)
       Usage: <span data-count-selector="#curr1 .member-card"
                    data-count-prefix="共 " data-count-suffix=" 人"></span>
       ---------------------------------------------------------------------- */
    function initAutoCounts() {
        var nodes = document.querySelectorAll('[data-count-selector]');
        Array.prototype.forEach.call(nodes, function (el) {
            var selector = el.getAttribute('data-count-selector');
            if (!selector) return;
            var count = document.querySelectorAll(selector).length;
            var prefix = el.getAttribute('data-count-prefix') || '';
            var suffix = el.getAttribute('data-count-suffix') || '';
            el.textContent = prefix + count + suffix;
        });
    }

    /* ----------------------------------------------------------------------
       3. Hero Carousel (index.html)
       ---------------------------------------------------------------------- */
    function initHeroCarousel() {
        var carousel = document.querySelector('.hero-carousel');
        if (!carousel) return;

        var slides = Array.prototype.slice.call(carousel.querySelectorAll('.hero-slide'));
        var dots = Array.prototype.slice.call(carousel.querySelectorAll('.hero-dot'));
        var prevBtn = carousel.querySelector('.hero-prev');
        var nextBtn = carousel.querySelector('.hero-next');
        if (slides.length <= 1) return;

        var current = 0;
        var timer = null;

        function goTo(index) {
            current = (index + slides.length) % slides.length;
            slides.forEach(function (slide, i) {
                slide.classList.toggle('is-active', i === current);
            });
            dots.forEach(function (dot, i) {
                dot.classList.toggle('is-active', i === current);
                dot.setAttribute('aria-current', i === current ? 'true' : 'false');
            });
        }

        function startAuto() {
            stopAuto();
            timer = window.setInterval(function () {
                goTo(current + 1);
            }, 4500);
        }

        function stopAuto() {
            if (timer) {
                window.clearInterval(timer);
                timer = null;
            }
        }

        if (prevBtn) {
            prevBtn.addEventListener('click', function () {
                goTo(current - 1);
                startAuto();
            });
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', function () {
                goTo(current + 1);
                startAuto();
            });
        }

        dots.forEach(function (dot, i) {
            dot.addEventListener('click', function () {
                goTo(i);
                startAuto();
            });
        });

        carousel.addEventListener('mouseenter', stopAuto);
        carousel.addEventListener('mouseleave', startAuto);

        startAuto();
    }

    /* ----------------------------------------------------------------------
       3b. Research Direction Carousel (index.html)
       ---------------------------------------------------------------------- */
    function initDirCarousel() {
        var carousel = document.querySelector('.dir-carousel');
        if (!carousel) return;

        var slides = Array.prototype.slice.call(carousel.querySelectorAll('.dir-slide'));
        var tabs = Array.prototype.slice.call(carousel.querySelectorAll('.dir-tab'));
        var prevBtn = carousel.querySelector('.dir-prev');
        var nextBtn = carousel.querySelector('.dir-next');
        if (slides.length <= 1) return;

        var current = 0;
        var timer = null;

        function goTo(index) {
            current = (index + slides.length) % slides.length;
            slides.forEach(function (slide, i) {
                slide.classList.toggle('is-active', i === current);
            });
            tabs.forEach(function (tab, i) {
                tab.classList.toggle('is-active', i === current);
                tab.setAttribute('aria-selected', i === current ? 'true' : 'false');
            });
        }

        function startAuto() {
            stopAuto();
            timer = window.setInterval(function () {
                goTo(current + 1);
            }, 4500);
        }

        function stopAuto() {
            if (timer) {
                window.clearInterval(timer);
                timer = null;
            }
        }

        if (prevBtn) {
            prevBtn.addEventListener('click', function () {
                goTo(current - 1);
                startAuto();
            });
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', function () {
                goTo(current + 1);
                startAuto();
            });
        }

        tabs.forEach(function (tab, i) {
            tab.addEventListener('click', function () {
                goTo(i);
                startAuto();
            });
        });

        carousel.addEventListener('mouseenter', stopAuto);
        carousel.addEventListener('mouseleave', startAuto);

        startAuto();
    }

    /* ----------------------------------------------------------------------
       4. Unified Lightbox Viewer (Single Image & Gallery Navigation)
       ---------------------------------------------------------------------- */
    function initLightbox() {
        var zoomImgs = Array.prototype.slice.call(document.querySelectorAll('img.zoomable'));
        if (zoomImgs.length === 0) return;

        var overlay = document.createElement('div');
        overlay.className = 'lightbox-overlay';
        overlay.setAttribute('role', 'dialog');
        overlay.setAttribute('aria-modal', 'true');
        overlay.setAttribute('aria-label', '高清大图预览');
        overlay.innerHTML =
            '<button type="button" class="lightbox-close" aria-label="关闭">&times;</button>' +
            '<button type="button" class="lightbox-nav lightbox-prev" aria-label="上一张">&#8249;</button>' +
            '<figure class="lightbox-figure">' +
            '  <img class="lightbox-img" src="" alt="">' +
            '  <figcaption class="lightbox-caption"></figcaption>' +
            '</figure>' +
            '<button type="button" class="lightbox-nav lightbox-next" aria-label="下一张">&#8250;</button>';
        document.body.appendChild(overlay);

        var imgEl = overlay.querySelector('.lightbox-img');
        var captionEl = overlay.querySelector('.lightbox-caption');
        var closeBtn = overlay.querySelector('.lightbox-close');
        var prevBtn = overlay.querySelector('.lightbox-prev');
        var nextBtn = overlay.querySelector('.lightbox-next');

        var activeGroup = [];
        var activeIndex = 0;

        function getCaption(img) {
            return img.getAttribute('data-caption') || img.getAttribute('alt') || '';
        }

        function renderCurrent() {
            var target = activeGroup[activeIndex];
            if (!target) return;
            imgEl.src = target.getAttribute('data-full') || target.currentSrc || target.src;
            imgEl.alt = target.alt || '';
            var cap = getCaption(target);
            if (activeGroup.length > 1) {
                captionEl.textContent = cap + '  (' + (activeIndex + 1) + ' / ' + activeGroup.length + ')';
            } else {
                captionEl.textContent = cap;
            }
            var multi = activeGroup.length > 1;
            prevBtn.hidden = !multi;
            nextBtn.hidden = !multi;
        }

        function openLightbox(img) {
            var groupName = img.getAttribute('data-gallery');
            if (groupName) {
                activeGroup = Array.prototype.slice.call(
                    document.querySelectorAll('img.zoomable[data-gallery="' + groupName + '"]')
                );
                activeIndex = Math.max(0, activeGroup.indexOf(img));
            } else {
                activeGroup = [img];
                activeIndex = 0;
            }
            renderCurrent();
            overlay.classList.add('is-open');
            document.body.style.overflow = 'hidden';
        }

        function closeLightbox() {
            overlay.classList.remove('is-open');
            document.body.style.overflow = '';
            imgEl.src = '';
        }

        function step(delta) {
            if (activeGroup.length <= 1) return;
            activeIndex = (activeIndex + delta + activeGroup.length) % activeGroup.length;
            renderCurrent();
        }

        zoomImgs.forEach(function (img) {
            img.addEventListener('click', function (e) {
                var frame = img.closest('.media-frame');
                if (frame && frame.classList.contains('is-missing')) return;
                e.preventDefault();
                openLightbox(img);
            });
        });

        closeBtn.addEventListener('click', closeLightbox);
        prevBtn.addEventListener('click', function (e) {
            e.stopPropagation();
            step(-1);
        });
        nextBtn.addEventListener('click', function (e) {
            e.stopPropagation();
            step(1);
        });

        overlay.addEventListener('click', function (e) {
            if (e.target === overlay) closeLightbox();
        });

        document.addEventListener('keydown', function (e) {
            if (!overlay.classList.contains('is-open')) return;
            if (e.key === 'Escape') closeLightbox();
            if (e.key === 'ArrowLeft') step(-1);
            if (e.key === 'ArrowRight') step(1);
        });
    }

    /* ----------------------------------------------------------------------
       5. Back to Top Floating Button
       ---------------------------------------------------------------------- */
    function initBackToTop() {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'back-to-top';
        btn.setAttribute('aria-label', '返回顶部');
        btn.title = '返回顶部';
        btn.textContent = '↑';
        document.body.appendChild(btn);

        function onScroll() {
            btn.classList.toggle('is-visible', window.scrollY > 360);
        }

        window.addEventListener('scroll', onScroll, { passive: true });
        btn.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
        onScroll();
    }

    document.addEventListener('DOMContentLoaded', function () {
        initMobileNav();
        initAutoCounts();
        initHeroCarousel();
        initDirCarousel();
        initLightbox();
        initBackToTop();
    });
})();
