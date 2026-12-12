import type { Stage } from './scene';
import { FACTS } from './facts';

const css = `
  #pane {
    position: fixed;
    left: 16px;
    top: 64px;
    bottom: 16px;
    width: 340px;
    max-width: calc(100vw - 32px);
    z-index: 20;
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 16px 18px;
    box-sizing: border-box;
    border-radius: 14px;
    background: rgba(10, 26, 18, 0.82);
    color: #f2ead6;
    font: 400 0.9rem/1.5 system-ui, sans-serif;
    backdrop-filter: blur(6px);
  }
  #pane h1 {
    margin: 0;
    font-size: 1.05rem;
    font-weight: 700;
    color: #e2ab2f;
  }
  #pane .sub {
    margin: 0 0 4px;
    font-size: 0.75rem;
    color: #9fb6a8;
  }
  #pane .count {
    font-size: 0.75rem;
    color: #9fb6a8;
    letter-spacing: 0.06em;
  }
  #pane .title {
    font-size: 1rem;
    font-weight: 700;
    color: #f6ecd6;
  }
  #pane .text {
    flex: 1 1 auto;
    overflow-y: auto;
    font-size: 0.88rem;
  }
  #pane .src {
    font-size: 0.72rem;
    color: #9fb6a8;
  }
  #pane .src a {
    color: #cdd8cf;
  }
  #pane .row {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  #pane button {
    flex: none;
    padding: 8px 14px;
    border: 0;
    border-radius: 8px;
    background: #e2ab2f;
    color: #1c1a17;
    font: 700 0.85rem system-ui, sans-serif;
    cursor: pointer;
  }
  #pane button.ghost {
    background: #24463a;
    color: #f2ead6;
  }
  #pane .dots {
    display: flex;
    gap: 6px;
    margin-left: auto;
  }
  #pane .dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: #3c5a4c;
    cursor: pointer;
  }
  #pane .dot.on {
    background: #e2ab2f;
  }
  @media (max-width: 760px) {
    #pane {
      left: 8px;
      right: 8px;
      top: auto;
      bottom: 8px;
      width: auto;
      max-height: 46vh;
    }
  }
`;

export function buildUI(stage: Stage): void {
  const style = document.createElement('style');
  style.textContent = css;
  document.head.append(style);

  const pane = document.createElement('aside');
  pane.id = 'pane';

  const h1 = document.createElement('h1');
  h1.textContent = 'The Washington Monument';
  const sub = document.createElement('p');
  sub.className = 'sub';
  sub.textContent = 'Ten true facts — each one flies you to the part it is about.';
  const count = document.createElement('div');
  count.className = 'count';
  const title = document.createElement('div');
  title.className = 'title';
  const text = document.createElement('div');
  text.className = 'text';
  const src = document.createElement('div');
  src.className = 'src';

  const row = document.createElement('div');
  row.className = 'row';
  const prev = document.createElement('button');
  prev.className = 'ghost';
  prev.textContent = '← Prev';
  const next = document.createElement('button');
  next.textContent = 'Next →';
  const dots = document.createElement('div');
  dots.className = 'dots';
  row.append(prev, next, dots);

  pane.append(h1, sub, count, title, text, src, row);
  document.body.append(pane);

  const dotEls: HTMLElement[] = FACTS.map((_, i) => {
    const d = document.createElement('div');
    d.className = 'dot';
    d.addEventListener('click', () => show(i));
    dots.append(d);
    return d;
  });

  let index = 0;
  function show(i: number, move = true): void {
    index = ((i % FACTS.length) + FACTS.length) % FACTS.length;
    const fact = FACTS[index] as (typeof FACTS)[number];
    count.textContent = `${index + 1} / ${FACTS.length} · ${fact.part}`;
    title.textContent = fact.title;
    text.textContent = fact.text;
    src.replaceChildren();
    for (const s of fact.sources) {
      const a = document.createElement('a');
      a.href = s.url;
      a.target = '_blank';
      a.rel = 'noopener';
      a.textContent = s.publisher;
      src.append(a, document.createTextNode(' · '));
    }
    if (src.lastChild) src.removeChild(src.lastChild);
    dotEls.forEach((d, j) => d.classList.toggle('on', j === index));
    stage.setTransform(fact.transform);
    if (move) stage.flyTo(fact.view);
  }

  prev.addEventListener('click', () => show(index - 1));
  next.addEventListener('click', () => show(index + 1));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') show(index + 1);
    if (e.key === 'ArrowLeft') show(index - 1);
  });

  // Open on the full monument; the camera only flies once the reader moves through facts.
  show(0, false);
}