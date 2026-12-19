export interface SearchOptions {
  regexp: boolean;
  caseSensitive: boolean;
}

export interface SearchPatternResult {
  pattern: RegExp | null;
  error: string | null;
}

export function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Compiles a global search pattern. Invalid regular expressions are reported, not thrown. */
export function compileSearchPattern(query: string, options: SearchOptions): SearchPatternResult {
  if (!query) return { pattern: null, error: null };
  const source = options.regexp ? query : escapeRegExp(query);
  const flags = `g${options.caseSensitive ? "" : "i"}`;
  try {
    return { pattern: new RegExp(source, flags), error: null };
  } catch {
    return { pattern: null, error: "Pola regex tidak valid." };
  }
}

export function countMatches(text: string, query: string, options: SearchOptions): number {
  const { pattern, error } = compileSearchPattern(query, options);
  if (!pattern || error) return 0;
  let count = 0;
  for (const _match of text.matchAll(pattern)) {
    count += 1;
  }
  return count;
}

/** Builds replacement text for one match, supporting $1..$9 for regex searches. */
export function replacementForMatch(
  matchText: string,
  query: string,
  replacement: string,
  options: SearchOptions,
): string {
  if (!options.regexp) return replacement;
  const source = options.regexp ? query : escapeRegExp(query);
  const flags = options.caseSensitive ? "" : "i";
  try {
    return matchText.replace(new RegExp(source, flags), replacement);
  } catch {
    return replacement;
  }
}

export function replaceAllText(
  text: string,
  query: string,
  replacement: string,
  options: SearchOptions,
): { text: string; count: number; error: string | null } {
  const { pattern, error } = compileSearchPattern(query, options);
  if (error) return { text, count: 0, error };
  if (!pattern) return { text, count: 0, error: null };
  const count = countMatches(text, query, options);
  const next = options.regexp
    ? text.replace(pattern, replacement)
    : text.replace(pattern, () => replacement);
  return { text: next, count, error: null };
}

export interface TextSegment {
  from: number;
  text: string;
}

export interface TextRange {
  from: number;
  to: number;
}

/** Finds matches inside editor text segments without crossing formatting boundaries. */
export function findTextMatches(
  segments: TextSegment[],
  query: string,
  options: SearchOptions,
): TextRange[] {
  const { pattern, error } = compileSearchPattern(query, options);
  if (!pattern || error) return [];
  const matches: TextRange[] = [];
  for (const segment of segments) {
    for (const match of segment.text.matchAll(pattern)) {
      const index = match.index ?? 0;
      matches.push({
        from: segment.from + index,
        to: segment.from + index + match[0].length,
      });
    }
  }
  return matches;
}
