{
  // Builds elements with textContent, so content is never parsed as HTML.
  const el = (tag, props = {}, ...kids) => {
    const n = Object.assign(document.createElement(tag), props);
    n.append(...kids.filter(Boolean));
    return n;
  };
  const $ = id => document.getElementById(id);

  if ($('works')) {
    const card = w => el('a', { href: `work.html?w=${encodeURIComponent(w.id)}` },
      el('img', { src: w.cover, alt: w.alt || '', loading: 'lazy' }),
      el('h3', { textContent: w.title }),
      el('p', { textContent: [w.field, w.year].filter(Boolean).join(', ') }));
    const show = field => $('works').replaceChildren(
      ...WORKS.filter(w => !field || w.field === field).map(card));

    if (WORKS.length) {
      show('');
      const fields = [...new Set(WORKS.map(w => w.field).filter(Boolean))];
      if (fields.length > 1) for (const f of ['', ...fields]) {
        const b = el('button', { type: 'button', textContent: f || 'הכול' });
        b.setAttribute('aria-pressed', String(!f));
        b.addEventListener('click', () => {
          for (const x of $('filters').children) x.setAttribute('aria-pressed', String(x === b));
          show(f);
        });
        $('filters').append(b);
      }
    } else {
      $('works').className = '';
      $('works').append(el('div', { className: 'empty' },
        el('h3', { textContent: 'העבודות בדרך' }),
        el('p', { textContent: 'כאן יוצגו העבודות, כל אחת עם תמונות, חומרים וסיפור קצר.' })));
    }

    if (SITE.bio) $('bio').textContent = SITE.bio; else $('bio').remove();
    if (SITE.contact.length) {
      $('contact-list').append(...SITE.contact.map(c =>
        el('li', {}, el('a', { href: c.url, textContent: c.label }))));
      $('contact-empty').remove();
    } else $('contact-list').remove();
  }

  if ($('work')) {
    const w = WORKS.find(x => x.id === new URLSearchParams(location.search).get('w'));
    if (!w) $('work').append(el('h1', { textContent: 'העבודה לא נמצאה' }));
    else {
      document.title = `${w.title} | Noa Feinstein`;
      const pics = [{ src: w.cover, alt: w.alt }, ...(w.images || [])];
      $('work').append(
        el('h1', { textContent: w.title }),
        el('p', { className: 'meta', textContent: [w.field, w.year, w.materials].filter(Boolean).join(', ') }),
        w.text && el('p', { className: 'text', textContent: w.text }),
        w.link && el('p', { className: 'text' }, el('a', { href: w.link, textContent: 'לצפייה בעבודה' })),
        el('div', { className: 'gallery' }, ...pics.map(p => el('figure', {},
          el('img', { src: p.src, alt: p.alt || '' }),
          p.caption && el('figcaption', { textContent: p.caption })))));
    }
  }
}
