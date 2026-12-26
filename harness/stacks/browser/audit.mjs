// Runs inside the page. Measures the text as it was drawn, and lists what a careful viewer would object to.
export function audit() {
  const findings = [];
  const seen = (element) => element.checkVisibility({ visibilityProperty: true, opacityProperty: true });
  const name = (element) => {
    const text = (element.getAttribute('aria-label') ?? element.textContent).trim().replace(/\s+/g, ' ');
    return `"${text}"${element.id ? ` (#${element.id})` : ''}`;
  };
  const add = (rule, detail) => findings.push({ rule, detail });
  const overlap = (a, b) =>
    Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1;

  const texts = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const element = walker.currentNode.parentElement;
    if (!walker.currentNode.textContent.trim() || !seen(element)) continue;
    const range = document.createRange();
    range.selectNodeContents(walker.currentNode);
    // The box includes the empty space a font keeps above and below its letters. Trim it off.
    const { left, right, top, bottom, height } = range.getBoundingClientRect();
    texts.push({ element, box: { left, right, top: top + height * 0.15, bottom: bottom - height * 0.15 } });
  }
  const buttons = [...document.querySelectorAll('button')].filter(seen).map((element) => ({ element, box: element.getBoundingClientRect() }));

  for (const { element, box } of [...texts, ...buttons]) {
    if (box.left < 0 || box.top < 0 || box.right > innerWidth || box.bottom > innerHeight) {
      add('off screen', `${name(element)} runs past the edge of the screen`);
    }
  }
  for (const { element, box } of texts) {
    const size = parseFloat(getComputedStyle(element).fontSize);
    if (size < 14) add('too small', `${name(element)} is ${size}px; 14px is the smallest allowed`);
    const button = element.closest('button');
    if (button) {
      const inside = button.getBoundingClientRect();
      if (box.left < inside.left || box.right > inside.right || box.top < inside.top || box.bottom > inside.bottom) {
        add('overflow', `${name(element)} spills out of its button`);
      }
    }
  }
  for (const { element, box } of buttons) {
    if (box.width < 44 || box.height < 44) add('hard to tap', `${name(element)} is ${Math.round(box.width)} x ${Math.round(box.height)}; 44 x 44 is the smallest allowed`);
  }
  texts.forEach((text, i) => {
    for (const other of texts.slice(i + 1)) {
      if (overlap(text.box, other.box)) add('overlap', `${name(text.element)} and ${name(other.element)} overlap`);
    }
    for (const button of buttons) {
      if (!button.element.contains(text.element) && overlap(text.box, button.box)) {
        add('overlap', `${name(text.element)} and the ${name(button.element)} button overlap`);
      }
    }
  });
  return findings;
}
