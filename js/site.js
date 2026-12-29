{
  // Mobile menu
  const menu = document.querySelector('.menu');
  const toggle = open => {
    document.documentElement.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
  };
  menu.addEventListener('click', () => toggle(menu.getAttribute('aria-expanded') !== 'true'));
  addEventListener('keydown', e => { if (e.key === 'Escape') toggle(false); });

  // Lightbox: opens the largest version of an image, with previous and next
  const pics = [...document.querySelectorAll('.zoom img')];
  if (pics.length) {
    const box = document.createElement('dialog'), big = new Image();
    box.setAttribute('aria-label', 'Image viewer');
    let at = 0;
    const show = i => {
      at = (i + pics.length) % pics.length;
      big.src = pics[at].currentSrc || pics[at].src;   // already loaded, shown until the full one arrives
      big.alt = pics[at].alt;
      const full = new Image(), wanted = at;
      full.onload = () => { if (wanted === at) big.src = full.src; };
      full.src = pics[at].dataset.full;
      // Never drawn larger than the full file, whose width is in its name.
      const wide = +(/-(\d+)\.webp$/.exec(pics[at].dataset.full) || [])[1] || pics[at].naturalWidth;
      big.width = wide;
      big.height = Math.round(wide * pics[at].naturalHeight / pics[at].naturalWidth);
    };
    const button = (cls, label, sign, act) => {
      const b = Object.assign(document.createElement('button'), { type: 'button', className: cls, textContent: sign });
      b.setAttribute('aria-label', label);
      b.addEventListener('click', act);
      return b;
    };
    box.append(big, button('close', 'Close', '×', () => box.close()));
    if (pics.length > 1) box.append(
      button('prev', 'Previous image', '‹', () => show(at - 1)),
      button('next', 'Next image', '›', () => show(at + 1)));
    box.addEventListener('click', e => { if (e.target === box) box.close(); });
    box.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') show(at - 1);
      if (e.key === 'ArrowRight') show(at + 1);
    });
    document.body.append(box);
    pics.forEach((p, i) => p.closest('.zoom').addEventListener('click', () => { show(i); box.showModal(); }));
  }

  // Contact form: needs the address of a form service in data-endpoint
  const form = document.getElementById('contact');
  if (form) form.addEventListener('submit', async e => {
    e.preventDefault();
    const say = t => { form.querySelector('[role=status]').textContent = t; };
    if (!form.dataset.endpoint) return say('This form is not connected yet, so your message was not sent.');
    try {
      const r = await fetch(form.dataset.endpoint, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (!r.ok) throw new Error(r.status);
      form.reset();
      say('Thank you!');
    } catch { say('Your message was not sent. Please try again.'); }
  });
}
