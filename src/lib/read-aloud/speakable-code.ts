const SYMBOLS: Record<string, string> = {
  '.': ' dot ',
  '/': ' slash ',
  '\\': ' backslash ',
  _: ' underscore ',
  '-': ' dash ',
  '=': ' equals ',
  ':': ' colon ',
  '@': ' at ',
  '~': ' tilde ',
  '|': ' pipe ',
  '>': ' greater than ',
  '<': ' less than ',
  '*': ' star ',
  '#': ' hash ',
  $: ' dollar ',
  '&': ' and ',
  '+': ' plus ',
};

/**
 * How to say a piece of inline code. Words are kept; symbols that a voice
 * would skip or mangle are spelt out, and nothing in it can end a sentence.
 */
export function speakableCode(code: string): string {
  // A hyphen inside a word (`hello-world`) is read naturally as a pause.
  const spelt = code.replace(/[./\\_=:@~|<>*#$&+]|(?<![A-Za-z0-9])-|-(?![A-Za-z0-9])/g, (c) => SYMBOLS[c] ?? c);
  return spelt.replace(/\s+/g, ' ').trim();
}
