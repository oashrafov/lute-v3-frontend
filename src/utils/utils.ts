import type { FocusEvent } from "react";

export function clamp(num: number, min: number, max: number) {
  return Math.min(Math.max(num, min), max);
}

export async function copyToClipboard(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return text;
  } catch (error) {
    console.error("Failed to copy: ", error);
    return false;
  }
}

export function addClassToElements(
  elements: HTMLElement[] | NodeListOf<HTMLElement>,
  className: string
) {
  elements.forEach((element) => element.classList.add(className));
}

export function removeAllContainingClassWithTimeout(
  className: string,
  removeAfter = 1000
) {
  setTimeout(() => removeAllContainingClass(className), removeAfter);
}

export function removeAllContainingClass(className: string) {
  document
    .querySelectorAll(`.${className}`)
    .forEach((element) => element.classList.remove(className));
}

export function convertSecsToDisplayString(secs: number) {
  const minutes = Math.floor(secs / 60);
  const seconds = (secs % 60).toFixed(1);
  const m = minutes < 10 ? `0${minutes}` : `${minutes}`;
  const s = secs % 60 < 10 ? `0${seconds}` : `${seconds}`;

  return `${m}:${s}`;
}

export function moveCursorToEnd(e: FocusEvent) {
  const input = e.target as HTMLInputElement | HTMLTextAreaElement;
  input.setSelectionRange(input.value.length, input.value.length);
}

export function throttle(fn: () => void, interval: number) {
  let lastTime = 0;

  return () => {
    const now = Date.now();

    if (now - lastTime >= interval) {
      lastTime = now;
      fn();
    }
  };
}
