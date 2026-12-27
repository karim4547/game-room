/** For comparing what people type: ignores case, spaces, accents, punctuation and a final s. */
export function plain(text: string) {
  const bare = text.normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')
  return bare.length > 3 && bare.endsWith('s') ? bare.slice(0, -1) : bare
}

export const sameWord = (a: string, b: string) => plain(a) !== '' && plain(a) === plain(b)
