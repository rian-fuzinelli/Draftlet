export interface TextStats {
  words: number;
  characters: number;
  readingMinutes: number;
}

/** Counts words the way a writer would: Markdown punctuation is not a word. */
export function textStats(source: string): TextStats {
  const plain = source
    .replace(/```[\s\S]*?```/g, (block) => block.replace(/```\w*/g, ' '))
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_~`|\-=+]+/g, ' ');
  const words = plain.match(/[\p{L}\p{N}][\p{L}\p{N}'’.-]*/gu)?.length ?? 0;
  return {
    words,
    characters: [...source].length,
    readingMinutes: Math.max(1, Math.round(words / 220)),
  };
}

export function plural(count: number, one: string, many = `${one}s`): string {
  return `${count.toLocaleString('en-US')} ${count === 1 ? one : many}`;
}
