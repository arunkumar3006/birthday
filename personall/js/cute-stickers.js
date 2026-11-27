/* Interactive cartoon stickers. Usage: <cute-sticker type="cat" size="140" say="hi!|boo!"></cute-sticker>
   Types: cat bear panda bunny heart star gift cake balloon
   Eyes follow your finger/cursor, they blink, squash & stretch on tap, talk in bubbles,
   can be dragged (spring back), and double-tap = spin + confetti. Each type has a special trick. */
(() => {
const O = '#3b2a7a', P = '#ff9bb3';
const f = (cx, cy, s = 1, gap = 14, my = 16) => {
  const eye = x => `<g class="eye" transform="translate(${x} ${cy}) scale(${s})"><g class="lid"><ellipse rx="9.5" ry="11" fill="#fff" stroke="${O}" stroke-width="3"/><g class="pupil"><circle r="5.8" fill="${O}"/><circle cx="-2" cy="-2.4" r="2.2" fill="#fff"/></g></g></g>`;
  const joy = x => `<path class="joyeye" d="M${x - 8 * s} ${cy + 3 * s} q${8 * s} ${-11 * s} ${16 * s} 0" stroke="${O}" stroke-width="3.6"/>`;
  const m = cy + my;
  return eye(cx - gap) + eye(cx + gap) + joy(cx - gap) + joy(cx + gap) +
    `<ellipse class="blush" cx="${cx - gap - 9}" cy="${cy + 10 * s}" rx="6" ry="3.8" fill="${P}"/><ellipse class="blush" cx="${cx + gap + 9}" cy="${cy + 10 * s}" rx="6" ry="3.8" fill="${P}"/>` +
    `<path class="m-smile" d="M${cx - 6} ${m} q6 7.5 12 0" stroke="${O}" stroke-width="3"/><ellipse class="m-open" cx="${cx}" cy="${m + 3}" rx="5.5" ry="6.5" fill="#c2304a" stroke="${O}" stroke-width="2.6"/>`;
};
const st = `stroke="${O}" stroke-width="4.5"`;
const T = {
  cat: { say: ['meow~', 'hehe!', 'pet me?', 'happy bday!'], idle: 'breathe',
    svg: `<path d="M22 54 L20 14 L48 34 Q60 31 72 34 L100 14 L98 54 Q106 68 96 86 Q86 106 60 106 Q34 106 24 86 Q14 68 22 54Z" fill="#fff6dc" ${st}/><path d="M28 28l2 14 10-7zM92 28l-2 14-10-7z" fill="#ffc6d6"/>` + f(60, 62) + `<path d="M18 74l-12-3M18 82l-12 3M102 74l12-3M102 82l12 3" stroke="${O}" stroke-width="3"/>` },
  bear: { say: ['grrr... cute!', 'hug time!', 'hiii', 'you rock!'], idle: 'breathe',
    svg: `<circle cx="27" cy="30" r="15" fill="#f0b27a" ${st}/><circle cx="93" cy="30" r="15" fill="#f0b27a" ${st}/><circle cx="60" cy="66" r="43" fill="#f0b27a" ${st}/><ellipse cx="60" cy="82" rx="17" ry="12" fill="#fff6dc" stroke="${O}" stroke-width="3"/><ellipse cx="60" cy="74" rx="5.5" ry="4" fill="${O}"/>` + f(60, 58, 1, 16, 24) },
  panda: { say: ['bamboo?', 'nom nom', 'hehe', 'party time!'], idle: 'breathe',
    svg: `<circle cx="27" cy="30" r="15" fill="${O}" ${st}/><circle cx="93" cy="30" r="15" fill="${O}" ${st}/><circle cx="60" cy="66" r="43" fill="#fff" ${st}/><ellipse cx="43" cy="60" rx="12" ry="14" fill="${O}" transform="rotate(20 43 60)"/><ellipse cx="77" cy="60" rx="12" ry="14" fill="${O}" transform="rotate(-20 77 60)"/><ellipse cx="60" cy="74" rx="5" ry="3.6" fill="${O}"/>` + f(60, 60, 1, 16, 21) },
  bunny: { say: ['hop hop!', 'boing!', 'carrot cake?', 'yay!'], idle: 'hop',
    svg: `<ellipse cx="42" cy="26" rx="11" ry="26" fill="#fff" ${st}/><ellipse cx="78" cy="26" rx="11" ry="26" fill="#fff" ${st}/><ellipse cx="42" cy="28" rx="5" ry="17" fill="#ffc6d6"/><ellipse cx="78" cy="28" rx="5" ry="17" fill="#ffc6d6"/><circle cx="60" cy="74" r="38" fill="#fff" ${st}/><path d="M56 72h8l-4 5z" fill="${P}" stroke="${O}" stroke-width="2.5"/>` + f(60, 66, 1, 15, 17) },
  heart: { say: ['i love you!', 'thump thump', 'aww', 'forever!'], idle: 'beat',
    svg: `<path d="M60 108 C10 72 8 34 34 24 C48 19 58 28 60 40 C62 28 72 19 86 24 C112 34 110 72 60 108Z" fill="#ee4863" ${st}/><path d="M30 40q3-9 13-10" stroke="#fff" stroke-width="5" opacity=".75"/>` + f(60, 56, .95, 14, 16) },
  star: { say: ['shine!', 'wish upon me', 'twinkle~', 'you\u2019re a star!'], idle: 'float',
    svg: `<path d="M60 8 L75 43 L113 46 L84 70 L93 107 L60 87 L27 107 L36 70 L7 46 L45 43Z" fill="#f7c948" ${st}/>` + f(60, 60, .9, 12, 15) },
  gift: { say: ['open me!', 'surprise!', 'for you!', 'ta-da!'], idle: 'wiggle',
    svg: `<rect x="20" y="52" width="80" height="54" rx="6" fill="#ee4863" ${st}/><g class="lidg"><rect x="13" y="34" width="94" height="20" rx="6" fill="#ff6a82" ${st}/><rect x="53" y="34" width="14" height="20" fill="#f7c948" stroke="${O}" stroke-width="3.5"/><path d="M60 34C42 6 20 20 38 32Z M60 34C78 6 100 20 82 32Z" fill="#f7c948" ${st}/></g>` + f(60, 80, .75, 14, 11) },
  cake: { say: ['make a wish!', 'yum!', 'blow me out', 'cake time!'], idle: 'float',
    svg: `<rect x="57" y="16" width="7" height="24" rx="2" fill="#ee4863" stroke="${O}" stroke-width="3.5"/><g class="flame"><path d="M60.5 3C53 12 55 18 60.5 18C66 18 68 12 60.5 3Z" fill="#f7c948" stroke="${O}" stroke-width="2.6"/></g><rect x="22" y="38" width="76" height="30" rx="9" fill="#fff6dc" ${st}/><path d="M22 52q8 13 14 0q8 13 14 0q8 13 14 0q8 13 14 0q8 13 16 0" fill="${P}" stroke="${O}" stroke-width="3.5"/><rect x="13" y="68" width="94" height="38" rx="9" fill="#b9a3f0" ${st}/>` + f(60, 85, .75, 15, 11) },
  balloon: { say: ['pop me!', 'wheee', 'up up!', 'float away~'], idle: 'float', pop: 1,
    svg: `<path d="M60 6C30 6 22 34 30 52C36 66 50 74 60 76C70 74 84 66 90 52C98 34 90 6 60 6Z" fill="#ff7aa2" ${st}/><path d="M53 77L60 86L67 77Z" fill="#ff7aa2" stroke="${O}" stroke-width="3"/><path d="M60 86q-11 10 0 18q11 8 0 16" stroke="${O}" stroke-width="3.5"/><path d="M38 22q-5 9-3 18" stroke="#fff" stroke-width="5.5" opacity=".7"/>` + f(60, 44, .95, 13, 16) }
};
const css = document.createElement('style');
css.textContent = `cute-sticker{display:inline-block;position:relative;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none;vertical-align:bottom}
cute-sticker:active{cursor:grabbing}cute-sticker:focus-visible{outline:3px dashed ${O};outline-offset:4px;border-radius:12px}
cute-sticker svg{display:block;width:100%;height:100%;overflow:visible;fill:none;stroke-linecap:round;stroke-linejoin:round;transform-origin:50% 100%;filter:drop-shadow(0 4px 0 rgba(59,42,122,.22))}
cute-sticker .idle{width:100%;height:100%;transform-origin:50% 100%}
cute-sticker .lid,cute-sticker .lidg,cute-sticker .flame{transform-box:fill-box;transform-origin:50% 100%}
cute-sticker .lid{transform-origin:50% 50%}
cute-sticker .joyeye,cute-sticker .m-open{display:none}cute-sticker .blush{opacity:.65;transition:opacity .2s}
cute-sticker.hover .blush{opacity:1}
cute-sticker.joy .eye{display:none}cute-sticker.joy .joyeye{display:block}
cute-sticker.open .m-smile{display:none}cute-sticker.open .m-open{display:block}
cute-sticker .bubble{position:absolute;left:50%;bottom:100%;translate:-50% -6px;white-space:nowrap;background:#fff;color:${O};border:3px solid ${O};border-radius:16px;padding:5px 12px;font:700 14px/1.2 system-ui,sans-serif;pointer-events:none;opacity:0;scale:.3;transform-origin:50% 100%;transition:opacity .15s,scale .25s cubic-bezier(.3,1.9,.5,1);z-index:5}
cute-sticker .bubble::after{content:"";position:absolute;left:50%;top:100%;translate:-50% -2px;border:7px solid transparent;border-top-color:${O}}
cute-sticker .bubble.on{opacity:1;scale:1}
.idle-breathe{animation:cs-breathe 3s ease-in-out infinite}.idle-hop{animation:cs-hop 2.4s ease-in-out infinite}
.idle-beat{animation:cs-beat 1.1s ease-in-out infinite}.idle-float{animation:cs-float 3.6s ease-in-out infinite}.idle-wiggle{animation:cs-wig 2.2s ease-in-out infinite}
@keyframes cs-breathe{50%{transform:scale(1.03,.97)}}@keyframes cs-hop{0%,70%,100%{transform:none}80%{transform:translateY(-16px)}90%{transform:translateY(0) scale(1.08,.92)}}
@keyframes cs-beat{0%,40%,100%{transform:scale(1)}15%{transform:scale(1.1)}28%{transform:scale(.97)}}
@keyframes cs-float{50%{transform:translateY(-12px) rotate(3deg)}}@keyframes cs-wig{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg)}}
.cs-bit{position:fixed;left:0;top:0;pointer-events:none;z-index:99999;font-size:22px}
@media (prefers-reduced-motion:reduce){.idle-breathe,.idle-hop,.idle-beat,.idle-float,.idle-wiggle{animation:none}}`;
document.head.appendChild(css);

const all = new Set();
const rnd = a => a[Math.floor(Math.random() * a.length)];
function burst(x, y, set = ['\u{1F49C}', '\u2728', '\u{1F380}', '\u2B50', '\u{1F496}'], n = 8, power = 90) {
  for (let i = 0; i < n; i++) {
    const b = document.createElement('span'); b.className = 'cs-bit'; b.textContent = rnd(set); document.body.appendChild(b);
    const a = Math.random() * Math.PI * 2, d = power * (.5 + Math.random() * .7), dx = Math.cos(a) * d, dy = Math.sin(a) * d - 40;
    b.animate([{ transform: `translate(${x}px,${y}px) scale(.2)`, opacity: 1 }, { transform: `translate(${x + dx}px,${y + dy}px) scale(1.2) rotate(${dx}deg)`, opacity: 1, offset: .6 }, { transform: `translate(${x + dx}px,${y + dy + 50}px) scale(.8)`, opacity: 0 }], { duration: 900 + Math.random() * 400, easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = () => b.remove();
  }
}
const squash = svg => svg.animate([{ transform: 'scale(1,1)' }, { transform: 'scale(1.28,.7)', offset: .2 }, { transform: 'scale(.82,1.25) translateY(-14px)', offset: .45 }, { transform: 'scale(1.1,.9)', offset: .7 }, { transform: 'scale(1,1)' }], { duration: 650, easing: 'ease-out' });

class CuteSticker extends HTMLElement {
  connectedCallback() {
    if (this._ready) return; this._ready = true;
    const type = this.getAttribute('type') || 'cat', d = T[type] || T.cat; this.d = d; this.type = type;
    const size = +this.getAttribute('size') || 120; this.style.width = this.style.height = size + 'px';
    this.lines = this.hasAttribute('say') ? this.getAttribute('say').split('|') : d.say;
    this.setAttribute('role', 'button'); this.tabIndex = 0; this.setAttribute('aria-label', type + ' sticker');
    this.innerHTML = `<div class="idle idle-${d.idle}"><svg viewBox="0 0 120 120" aria-hidden="true">${d.svg}</svg></div><div class="bubble"></div>`;
    this.svg = this.querySelector('svg'); this.bub = this.querySelector('.bubble'); this.pupils = [...this.querySelectorAll('.pupil')]; this.lids = [...this.querySelectorAll('.lid')];
    this.on = false; this.x = 0; this.y = 0; all.add(this);
    this.addEventListener('pointerenter', () => this.classList.add('hover'));
    this.addEventListener('pointerleave', () => this.classList.remove('hover'));
    this.addEventListener('pointerdown', e => this.down(e));
    this.addEventListener('pointermove', e => this.move(e));
    this.addEventListener('pointerup', e => this.up(e));
    this.addEventListener('dblclick', () => this.spin());
    this.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.poke(); } });
    this.blinkLoop();
  }
  disconnectedCallback() { all.delete(this); clearTimeout(this.bt); }
  blinkLoop() { this.bt = setTimeout(() => { this.lids.forEach(l => l.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(.08)' }, { transform: 'scaleY(1)' }], { duration: 170 })); this.blinkLoop(); }, 2200 + Math.random() * 3200); }
  look(px, py) { const r = this.getBoundingClientRect(), dx = px - (r.left + r.width / 2), dy = py - (r.top + r.height / 2), dist = Math.hypot(dx, dy) || 1, k = Math.min(1, dist / 160); this.pupils.forEach(p => p.style.transform = `translate(${dx / dist * 3.4 * k}px,${dy / dist * 3.4 * k}px)`); }
  say(t) { this.bub.textContent = t || rnd(this.lines); this.bub.classList.add('on'); clearTimeout(this.sayT); this.sayT = setTimeout(() => this.bub.classList.remove('on'), 1700); }
  mood(cls, ms) { this.classList.add(cls); setTimeout(() => this.classList.remove(cls), ms); }
  center() { const r = this.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 3]; }
  down(e) { this.drag = { sx: e.clientX, sy: e.clientY, ox: this.x, oy: this.y, moved: false }; this.setPointerCapture(e.pointerId); }
  move(e) { if (!this.drag) return; const dx = e.clientX - this.drag.sx, dy = e.clientY - this.drag.sy; if (Math.hypot(dx, dy) > 6) this.drag.moved = true; if (!this.drag.moved) return; this.x = this.drag.ox + dx; this.y = this.drag.oy + dy; this.style.translate = `${this.x}px ${this.y}px`; this.mood('open', 200); }
  up() { const d = this.drag; this.drag = null; if (!d) return; if (!d.moved) return this.poke();
    if (!this.hasAttribute('keep')) { const fx = this.x, fy = this.y; this.animate([{ translate: `${fx}px ${fy}px` }, { translate: '0px 0px' }], { duration: 650, easing: 'cubic-bezier(.3,1.8,.5,1)' }); this.x = this.y = 0; this.style.translate = '0px 0px'; }
    squash(this.svg); this.say(); }
  poke() {
    const [cx, cy] = this.center(); squash(this.svg); this.mood('joy', 700); this.mood('open', 500); this.say();
    const t = this.type;
    if (t === 'gift') { this.querySelector('.lidg').animate([{ transform: 'none' }, { transform: 'translateY(-30px) rotate(-22deg)', offset: .35 }, { transform: 'none' }], { duration: 900, easing: 'ease-out' }); burst(cx, cy, ['\u{1F381}', '\u{1F389}', '\u{1F49D}', '\u2728', '\u{1F36C}'], 12, 120); }
    else if (t === 'cake') { const fl = this.querySelector('.flame'); this.on = !this.on; fl.style.transition = 'opacity .2s,transform .2s'; fl.style.opacity = this.on ? 0 : 1; fl.style.transform = this.on ? 'scale(.2)' : 'none'; if (this.on) { burst(cx, cy - 20, ['\u{1F4A8}', '\u2728'], 5, 50); this.say('wish made!'); } else { burst(cx, cy, ['\u{1F525}', '\u2728'], 4, 40); this.say('relit!'); } }
    else if (this.d.pop) { burst(cx, cy, ['\u{1F389}', '\u{1F38A}', '\u2728', '\u{1F49C}'], 14, 130); this.svg.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.3)' }, { transform: 'scale(0)' }], { duration: 220, fill: 'forwards' }); setTimeout(() => this.svg.animate([{ transform: 'scale(0)' }, { transform: 'scale(1)' }], { duration: 700, easing: 'cubic-bezier(.3,1.9,.5,1)', fill: 'forwards' }).onfinish = e => e.target.cancel(), 1000); }
    else if (t === 'heart') { burst(cx, cy, ['\u{1F497}', '\u{1F496}', '\u{1F49C}', '\u2764\uFE0F'], 10, 100); }
    else burst(cx, cy);
  }
  spin() { const [cx, cy] = this.center(); this.svg.animate([{ transform: 'rotate(0) scale(1)' }, { transform: 'rotate(360deg) scale(1.3)', offset: .5 }, { transform: 'rotate(720deg) scale(1)' }], { duration: 900, easing: 'ease-in-out' }); this.mood('joy', 1000); this.say('wheee!!'); burst(cx, cy, undefined, 18, 160); }
}
customElements.define('cute-sticker', CuteSticker);
let raf; const track = e => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; all.forEach(s => s.look(e.clientX, e.clientY)); }); };
addEventListener('pointermove', track, { passive: true }); addEventListener('pointerdown', track, { passive: true });
window.CuteStickers = { burst };
})();
