/** The options, with the current value even if Anki doesn't have it. */
export function options(values: string[], current: string) {
  return current && !values.includes(current) ? [current, ...values] : values;
}
