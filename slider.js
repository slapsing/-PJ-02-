(() => {
    'use strict';

    const SLIDES = [
        {
            tab: 'Rostov-on-Don, Admiral',
            city: 'Rostov-on-Don<br>LCD admiral',
            area: '81 m2',
            time: '3.5 months',
            cost: 'Upon request',
            image: 'img/image 1.png'
        },
        {
            tab: 'Sochi Thieves',
            city: 'Sochi<br>Thieves',
            area: '105 m2',
            time: '4 months',
            cost: 'Upon request',
            image: 'img/image 2.png'
        },
        {
            tab: 'Rostov-on-Don Patriotic',
            city: 'Rostov-on-Don<br>Patriotic',
            area: '93 m2',
            time: '3 months',
            cost: 'Upon request',
            image: 'img/image 3.png'
        }
    ];

    const root = document.querySelector('.projects');
    const tabsWrap = root.querySelector('.projects__tabs');
    const tabs = Array.from(root.querySelectorAll('.projects__tab'));
    const underline = root.querySelector('.projects__tab-underline');

    const cityEl = root.querySelector('[data-city]');
    const areaEl = root.querySelector('[data-area]');
    const timeEl = root.querySelector('[data-time]');
    const costEl = root.querySelector('[data-cost]');
    const imgEl = root.querySelector('[data-image]');

    const btnPrev = root.querySelector('[data-prev]');
    const btnNext = root.querySelector('[data-next]');
    const dotsWrap = root.querySelector('[data-dots]');
    const swipeArea = root.querySelector('.projects__grid');

    let index = 0;

    const dots = SLIDES.map((_, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'projects__dot';
        b.setAttribute('aria-label', `Slide ${i + 1}`);
        b.addEventListener('click', () => goTo(i));
        dotsWrap.appendChild(b);
        return b;
    });

    function syncUnderline() {
        if (!tabs.length) return;
        const active = tabs[index];
        const rect = active.getBoundingClientRect();
        const base = tabsWrap.getBoundingClientRect();
        underline.style.width = `${rect.width}px`;
        underline.style.transform = `translateX(${rect.left - base.left}px)`;
    }

    function render() {
        const s = SLIDES[index];
        tabs.forEach((t, i) => {
            t.classList.toggle('projects__tab--active', i === index);
            t.setAttribute('aria-selected', String(i === index));
        });
        dots.forEach((d, i) => d.setAttribute('aria-selected', String(i === index)));
        cityEl.innerHTML = s.city;
        areaEl.textContent = s.area;
        timeEl.textContent = s.time;
        costEl.textContent = s.cost;
        imgEl.style.opacity = '0';
        const tmp = new Image();
        tmp.onload = () => {
            imgEl.src = s.image;
            imgEl.alt = s.tab;
            requestAnimationFrame(() => {
                imgEl.style.opacity = '1';
            });
        };
        tmp.src = s.image;
        if (tabs.length) syncUnderline();
    }

    function goTo(i) {
        index = (i + SLIDES.length) % SLIDES.length;
        render();
    }

    const next = () => goTo(index + 1);
    const prev = () => goTo(index - 1);

    tabs.forEach((btn, i) => btn.addEventListener('click', () => goTo(i)));
    btnPrev.addEventListener('click', prev);
    btnNext.addEventListener('click', next);
    window.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') prev();
        if (e.key === 'ArrowRight') next();
    });
    window.addEventListener('resize', syncUnderline);
    window.addEventListener('load', syncUnderline);

    (() => {
        let sx = 0, sy = 0, dx = 0, dy = 0, active = false;
        const THRESH = 48;
        const onDown = (e) => {
            if (e.pointerType === 'mouse' && e.button !== 0) return;
            active = true;
            dx = dy = 0;
            sx = e.clientX;
            sy = e.clientY;
            swipeArea.setPointerCapture?.(e.pointerId);
        };
        const onMove = (e) => {
            if (!active) return;
            dx = e.clientX - sx;
            dy = e.clientY - sy;
            if (Math.abs(dx) > Math.abs(dy) * 1.2) e.preventDefault?.();
        };
        const onUp = () => {
            if (!active) return;
            if (Math.abs(dx) > THRESH && Math.abs(dx) > Math.abs(dy)) {
                if (dx < 0) next(); else prev();
            }
            active = false;
            dx = dy = 0;
        };
        if (window.PointerEvent) {
            swipeArea.addEventListener('pointerdown', onDown, {passive: false});
            swipeArea.addEventListener('pointermove', onMove, {passive: false});
            swipeArea.addEventListener('pointerup', onUp);
            swipeArea.addEventListener('pointercancel', onUp);
            swipeArea.addEventListener('pointerleave', onUp);
        } else {
            swipeArea.addEventListener('touchstart', (e) => {
                const t = e.changedTouches[0];
                onDown({clientX: t.clientX, clientY: t.clientY, pointerType: 'touch'});
            }, {passive: true});
            swipeArea.addEventListener('touchmove', (e) => {
                const t = e.changedTouches[0];
                onMove({clientX: t.clientX, clientY: t.clientY, preventDefault: () => e.preventDefault()});
            }, {passive: false});
            swipeArea.addEventListener('touchend', () => onUp());
            swipeArea.addEventListener('touchcancel', () => onUp());
        }
    })();

    render();
})();
