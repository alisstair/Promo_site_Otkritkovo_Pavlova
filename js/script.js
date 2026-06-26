
(function () {
    var track = document.getElementById('featTrack');
    var inner = document.getElementById('featInner');
    var prev = document.getElementById('featPrev');
    var next = document.getElementById('featNext');
    if (!track || !inner) return;

    var cards = inner.querySelectorAll('.feature-card');
    if (!cards.length) return;

    var active = 0;

    function step() {
        var cs = getComputedStyle(inner);
        var gap = parseInt(cs.columnGap || cs.gap, 10) || 24;
        return cards[0].offsetWidth + gap;
    }

    function maxActive() {
        var s = step();
        var visible = Math.max(1, Math.floor(track.clientWidth / s));
        return Math.max(0, cards.length - visible);
    }

    function render() {
        if (active < 0) active = 0;
        if (active > cards.length - 1) active = cards.length - 1;

        var scroll = Math.min(active, maxActive());
        inner.style.transform = 'translateX(' + (-scroll * step()) + 'px)';
        cards.forEach(function (c, i) {
            c.classList.toggle('feature-card--active', i === active);
        });
    }

    var timer = setInterval(function () { active = (active + 1) % cards.length; render(); }, 3000);
    function restart() { clearInterval(timer); timer = setInterval(function () { active = (active + 1) % cards.length; render(); }, 3000); }

    if (prev) prev.addEventListener('click', function () { active--; render(); restart(); });
    if (next) next.addEventListener('click', function () { active++; render(); restart(); });

    cards.forEach(function (c, i) {
        c.style.cursor = 'pointer';
        c.addEventListener('click', function () { active = i; render(); restart(); });
    });

    window.addEventListener('resize', render);

    render();
})();

(function () {
    var STEPS = [
        { n: '01', t: 'Свайпай',  d: 'Влево — пропуск, вправо — лайк',
          svg: '<img src="img/свайп.png" alt="">' },
        { n: '02', t: 'Мэтч',     d: 'Если симпатия взаимна, можно переходить в&nbsp;чат',
          svg: '<img src="img/метч.png" alt="">' },
        { n: '03', t: '48 часов', d: 'Общайтесь, чтобы&nbsp;понять, хотите&nbsp;ли обмен открытками',
          svg: '<img src="img/48%20часов.png" alt="">' },
        { n: '04', t: 'Обмен',    d: 'Если оба согласны, становится виден адрес для&nbsp;отправки',
          svg: '<img src="img/обмен.png" alt="">' },
        { n: '05', t: 'Трекер',   d: 'Добавьте открытку и&nbsp;следите за&nbsp;отправлением',
          svg: '<img src="img/трекер.png" alt="">' }
    ];

    var wheel = document.getElementById('wheel');
    var center = document.getElementById('wheelCenter');
    var dotsWrap = document.getElementById('wheelDots');
    if (!wheel) return;

    var active = 0;
    var R = 360;
    var CY = 420;

    var stepEls = STEPS.map(function (s, i) {
        var b = document.createElement('button');
        b.className = 'wstep';
        b.type = 'button';
        b.textContent = s.n;
        b.addEventListener('click', function () { go(i); restart(); });
        wheel.appendChild(b);
        return b;
    });

    var dotEls = STEPS.map(function () {
        var d = document.createElement('span');
        d.className = 'wd';
        dotsWrap.appendChild(d);
        return d;
    });

    function layout() {
        var cx = wheel.clientWidth / 2;
        stepEls.forEach(function (el, k) {
            var a = (((k - active) * 72 + 180) % 360 + 360) % 360 - 180;
            var rad = a * Math.PI / 180;
            el.style.left = (cx + R * Math.sin(rad)) + 'px';
            el.style.top = (CY - R * Math.cos(rad)) + 'px';
            var dist = Math.abs(a);
            el.classList.toggle('wstep--active', dist < 1);
            el.style.opacity = dist < 1 ? '1' : (dist < 100 ? '0.85' : '0.35');
            el.style.zIndex = dist < 1 ? '3' : '1';
        });
    }

    function render() {
        var s = STEPS[active];
        center.style.opacity = '0';
        setTimeout(function () {
            center.innerHTML =
                '<div class="wheel-center__icon">' + s.svg + '</div>' +
                '<div class="wheel-center__title">' + s.t + '</div>' +
                '<div class="wheel-center__desc">' + s.d + '</div>';
            center.style.opacity = '1';
        }, 200);
        dotEls.forEach(function (d, i) { d.classList.toggle('wd--active', i === active); });
    }

    function go(i) {
        active = ((i % STEPS.length) + STEPS.length) % STEPS.length;
        layout();
        render();
    }

    var timer = setInterval(function () { go(active + 1); }, 3200);
    function restart() {
        clearInterval(timer);
        timer = setInterval(function () { go(active + 1); }, 3200);
    }

    window.addEventListener('resize', layout);
    go(0);
})();

(function () {
    var N = 8;

    var slider = document.getElementById('exSlider');
    var track = document.getElementById('exTrack');
    var dotsWrap = document.getElementById('exDots');
    if (!slider || !track) return;

    var active = 0;
    var cards = [];
    var dots = [];

    for (var i = 0; i < N; i++) {
        var c = document.createElement('div');
        c.className = 'ex-card';
        c.innerHTML = '<img src="img/postcards/' + i + '.png" alt="Открытка ' + (i + 1) + '">';
        (function (idx) { c.addEventListener('click', function () { go(idx); restart(); }); })(i);
        track.appendChild(c);
        cards.push(c);

        var d = document.createElement('span');
        d.className = 'dot';
        (function (idx) { d.addEventListener('click', function () { go(idx); restart(); }); })(i);
        dotsWrap.appendChild(d);
        dots.push(d);
    }

    function layout() {
        var W = slider.clientWidth;
        cards.forEach(function (c, i) {
            var off = i - active;
            if (off > N / 2) off -= N;
            if (off < -N / 2) off += N;
            var a = Math.abs(off);

            if (a > 1) {

                c.style.opacity = '0';
                c.style.pointerEvents = 'none';
                c.style.zIndex = '0';
                c.style.transform = 'translate(-50%, -50%) scale(0.7)';
                c.classList.remove('ex-card--active');
                return;
            }

            var tx = off * (W * 0.27);
            var ry = -off * 42;
            var tz = a * -160;
            var sc = a === 0 ? 1 : 0.85;
            c.style.opacity = '1';
            c.style.pointerEvents = 'auto';
            c.style.zIndex = String(10 - a);
            c.style.transform = 'translate(-50%, -50%) translateX(' + tx + 'px) translateZ(' + tz + 'px) rotateY(' + ry + 'deg) scale(' + sc + ')';
            c.classList.toggle('ex-card--active', i === active);
        });
        dots.forEach(function (d, i) { d.classList.toggle('dot--active', i === active); });
    }

    function go(i) { active = ((i % N) + N) % N; layout(); }

    var timer = setInterval(function () { go(active + 1); }, 2800);
    function restart() { clearInterval(timer); timer = setInterval(function () { go(active + 1); }, 2800); }

    window.addEventListener('resize', layout);
    layout();
})();

(function () {
    var card = document.querySelector('.postcard');
    if (!card) return;

    window.addEventListener('mousemove', function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width;
        var py = (e.clientY - r.top) / r.height;

        if (px >= 0 && px <= 1 && py >= 0 && py <= 1) {
            var rx = (0.5 - py) * 14;
            var ry = (px - 0.5) * 16;
            card.style.transform = 'rotateX(' + rx + 'deg) rotateY(' + ry + 'deg)';
        } else {
            card.style.transform = 'rotateX(0deg) rotateY(0deg)';
        }
    });
})();

(function () {
    var card = document.getElementById('postcard');
    if (!card) return;

    card.addEventListener('click', function (e) {

        if (window.innerWidth <= 480) return;

        if (e.target.closest('.download-btn')) return;
        card.classList.toggle('is-flipped');
    });
})();

(function () {
    if (!('IntersectionObserver' in window)) return;

    var SELECTORS = [
        '.features .section-title',
        '.features__carousel',
        '.how .section-title',
        '.how .section-subtitle',
        '.wheel-viewport',
        '.wheel-dots',
        '.examples .section-title',
        '.slider',
        '.examples .dots',
        '.download-cta__box',
        '.faq .section-title',
        '.faq .section-subtitle',
        '.faq__item',
        '.back-top-wrap',
        '.footer__inner'
    ];

    var els = [];
    SELECTORS.forEach(function (sel) {
        document.querySelectorAll(sel).forEach(function (el) {
            el.classList.add('reveal');
            els.push(el);
        });
    });

    var obs = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
            if (e.isIntersecting) {
                e.target.classList.add('is-visible');
                obs.unobserve(e.target);
            }
        });
    }, { threshold: 0.1 });

    els.forEach(function (el) { obs.observe(el); });
})();
