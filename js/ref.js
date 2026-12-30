// 3안·4안 공용. 원본 사이트에서 잰 움직임 값을 따름
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  // 메뉴: 링크를 누르면 닫기
  $$('.menu a').forEach(a => a.addEventListener('click', () => a.closest('details').open = false));

  // 3안 상단바: 내리면 숨고 올리면 다시 나옴
  const hh = $('header.top[data-hide]');
  if (hh) {
    let last = scrollY;
    addEventListener('scroll', () => {
      hh.classList.toggle('hide', scrollY > last && scrollY > 64 && !$('.menu[open]'));
      last = scrollY;
    }, { passive: true });
  }

  // 등장 효과. 움직이는 요소가 아니라 부모를 감시해야 아래로 밀린 상태에서도 잡힘
  if (!calm && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('js');
    const watch = (els, replay, margin) => {
      const io = new IntersectionObserver(es => es.forEach(e => {
        const kids = e.target._kids;
        if (e.isIntersecting) { kids.forEach(k => k.classList.add('in')); if (!replay) io.unobserve(e.target); }
        else if (replay && e.boundingClientRect.top > 0) kids.forEach(k => k.classList.remove('in'));
      }), { rootMargin: margin });
      els.forEach(el => { const p = el.parentElement; (p['_kids'] ||= []).push(el); io.observe(p); });
    };
    watch($$('.fiu, .rise'), false, '0px 0px -12% 0px'); // 셀파: 한 번만
    watch($$('.aos'), true, '0px 0px -120px 0px');       // 설화수(AOS): 다시 올라가면 반복
  }

  const swipe = (el, go) => {
    let x = null;
    el.addEventListener('pointerdown', e => x = e.clientX);
    el.addEventListener('pointerup', e => { if (x !== null && Math.abs(e.clientX - x) > 40) go(e.clientX < x ? 1 : -1); x = null; });
    el.addEventListener('pointercancel', () => x = null);
  };

  // [data-fade]: 사진/글이 겹치며 바뀜. .dots 버튼, .prev/.next, data-auto(ms)
  $$('[data-fade]').forEach(box => {
    const groups = $$('[data-group]', box).map(g => [...g.children]);
    const dots = $$('.dots button', box);
    const n = groups[0].length;
    let i = 0, timer;
    const show = k => {
      i = (k + n) % n;
      groups.forEach(g => g.forEach((el, j) => el.classList.toggle('on', j === i)));
      dots.forEach((d, j) => d.setAttribute('aria-current', j === i));
    };
    const play = () => { clearInterval(timer); if (box.dataset.auto && !calm) timer = setInterval(() => show(i + 1), +box.dataset.auto); };
    const go = k => { show(k); play(); };
    dots.forEach((d, j) => d.addEventListener('click', () => go(j)));
    $('.prev', box)?.addEventListener('click', () => go(i - 1));
    $('.next', box)?.addEventListener('click', () => go(i + 1));
    swipe(box, d => go(i + d));
    show(0); play();
  });

  // [data-carousel]: 가운데 한 장, 양옆이 살짝 보이는 무한 넘김
  $$('[data-carousel]').forEach(wrap => {
    const track = $('.track', wrap);
    const real = [...track.children];
    const n = real.length;
    const clone = li => { const c = li.cloneNode(true); c.classList.add('clone'); c.setAttribute('aria-hidden', 'true'); return c; };
    track.prepend(...real.map(clone));
    track.append(...real.map(clone));
    let i = 0;
    const move = anim => {
      const step = real[1].offsetLeft - real[0].offsetLeft;
      track.style.transition = anim && !calm ? 'transform .3s ease' : 'none';
      track.style.transform = `translateX(${-(i + n) * step}px)`;
      const cur = (i % n + n) % n;
      $('.now', wrap).textContent = cur + 1;
      $('.bar i', wrap).style.transform = `scaleX(${(cur + 1) / n})`;
    };
    const go = d => {
      if (i <= -n || i >= n) { i = (i % n + n) % n; move(false); track.offsetWidth; }
      i += d; move(true);
    };
    track.addEventListener('transitionend', () => { if (i < 0 || i >= n) { i = (i + n) % n; move(false); } });
    $('.prev', wrap).addEventListener('click', () => go(-1));
    $('.next', wrap).addEventListener('click', () => go(1));
    swipe(track, go);
    addEventListener('resize', () => move(false));
    move(false);
  });

  // [data-tilt]: 카드가 마우스를 따라 기울고 그림자·글이 따로 움직임
  if (!calm && matchMedia('(hover: hover)').matches) $$('[data-tilt]').forEach(card => {
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      card.style.transform = `perspective(1000px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) scale(1.05)`;
      $('div', card).style.transform = `translate(${x * 10}px, ${y * 10}px)`;
    });
    card.addEventListener('pointerleave', () => { card.style.transform = ''; $('div', card).style.transform = ''; });
  });
})();
