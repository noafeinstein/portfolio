// Circle-skirt pattern, drafted from waist, length and fullness (all in cm).
// The piece is shown on folded fabric, so its angle is half of the skirt's.
const skirt = (waist, length, full) => {
  const r = waist / (2 * Math.PI * full);
  return { r, R: r + length, angle: Math.PI * full, hem: 2 * Math.PI * full * (r + length) };
};
{
  const $ = id => document.getElementById(id), svg = $('pattern');
  let full = 1;
  const draw = () => {
    const waist = +$('waist').value, length = +$('length').value;
    const { r, R, angle, hem } = skirt(waist, length, full);
    const W = svg.clientWidth, H = svg.clientHeight, a = angle / 2;
    const top = Math.max(0, (r - 1) * Math.cos(a)) - 2;       // highest point of the piece
    const halfW = (R + 2) * Math.sin(a) + 2;
    const k = Math.min((W - 24) / (2 * halfW), (H - 28) / (R + 2 - top));
    const cx = W / 2, cy = (H - k * (R + 2 + top)) / 2;
    const at = (rad, t) => `${(cx + k * rad * Math.sin(t)).toFixed(1)} ${(cy + k * rad * Math.cos(t)).toFixed(1)}`;
    // Ring sector; `s` is the seam allowance beyond the right-hand edge.
    const piece = (r1, r2, s) => {
      const e1 = a + Math.asin(s / r1), e2 = a + Math.asin(s / r2);
      const big = e => (a + e > Math.PI ? 1 : 0);
      return `M${at(r1, -a)}L${at(r2, -a)}A${k * r2} ${k * r2} 0 ${big(e2)} 0 ${at(r2, e2)}` +
             `L${at(r1, e1)}A${k * r1} ${k * r1} 0 ${big(e1)} 1 ${at(r1, -a)}Z`;
    };
    let grid = '';
    for (let x = cx % (10 * k); x < W; x += 10 * k) grid += `M${x} 0V${H}`;
    for (let y = ((cy % (10 * k)) + 10 * k) % (10 * k); y < H; y += 10 * k) grid += `M0 ${y}H${W}`;
    const cut = piece(r - 1, R + 2, 1);
    // No stitching along the fold: drop the first edge and leave the path open.
    const sew = piece(r, R, 0).replace(/^M[^L]*L/, 'M').replace('Z', '');
    const g1 = cy + k * (r + length * .2), g2 = cy + k * (r + length * .8);
    const deg = t => 90 - t * 180 / Math.PI;
    // Edge label: centred on the edge, set just inside the piece.
    const edge = (t, word) => {
      const [x, y] = at(r + length / 2, t).split(' ');
      const rot = t < 0 ? deg(t) - 180 : deg(t);
      return `<text transform="translate(${x} ${y}) rotate(${rot})" y="${t < 0 || t > 0 ? 22 : 0}">${word}</text>`;
    };
    svg.innerHTML = `<path class="grid" d="${grid}"/><path class="shade" transform="translate(-7 9)" d="${cut}"/>` +
      `<path class="cut" d="${cut}"/><path class="sew" d="${sew}"/>` +
      `<path class="grain" d="M${cx} ${g1}V${g2}M${cx - 6} ${g1 + 11}L${cx} ${g1}L${cx + 6} ${g1 + 11}M${cx - 6} ${g2 - 11}L${cx} ${g2}L${cx + 6} ${g2 - 11}"/>` +
      edge(-a, 'קיפול הבד') + edge(a, 'תפר');
    $('waist-out').textContent = `${waist} ס״מ`;
    $('length-out').textContent = `${length} ס״מ`;
    $('result').textContent = `רדיוס המותניים ${r.toFixed(1)} ס״מ, היקף המכפלת ${(hem / 100).toFixed(2)} מ׳. כל משבצת היא 10 ס״מ.`;
  };
  for (const id of ['waist', 'length']) $(id).addEventListener('input', draw);
  for (const b of document.querySelectorAll('[data-full]')) b.addEventListener('click', () => {
    full = +b.dataset.full;
    for (const x of document.querySelectorAll('[data-full]')) x.setAttribute('aria-pressed', String(x === b));
    draw();
  });
  const patternResize = new ResizeObserver(draw);
  patternResize.observe(svg);
}
