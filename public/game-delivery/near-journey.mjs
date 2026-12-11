// This is only the landing-page sample. Never defer controls on the actual game table.
export function mountJourneyWhenNear(host, mount) {
  if (!host) return;
  if (!window.IntersectionObserver || location.hash === '#try') {
    mount();
    return;
  }
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'demo-loading';
  trigger.textContent = '한 차례 체험 불러오기';
  host.replaceChildren(trigger);
  let started = false;
  const observer = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) start();
  }, { rootMargin: '320px 0px' });
  function start() {
    if (started) return;
    started = true;
    const keepFocus = document.activeElement === trigger;
    observer.disconnect();
    mount();
    if (keepFocus) host.querySelector('[data-demo="roll"]')?.focus({ preventScroll: true });
  }
  trigger.addEventListener('click', start, { once: true });
  observer.observe(host);
}
