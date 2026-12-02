let driver;

export function setScrollDriver(instance) {
  driver = instance;
}

export function scrollToPosition(target, onComplete) {
  if (driver) {
    driver.scrollTo(target, { onComplete });
    return;
  }

  if (typeof target === "number") window.scrollTo({ top: target, behavior: "instant" });
  else target.scrollIntoView({ behavior: "instant" });
  onComplete?.();
}

export function focusScrollTarget(target) {
  if (!target.hasAttribute("tabindex")) target.tabIndex = -1;
  target.focus({ preventScroll: true });
}
