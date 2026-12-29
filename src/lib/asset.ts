/** The single-file preview keeps assets in memory under the same paths. */
export const asset = (path: string) => (globalThis as { __DEMEU_ASSETS?: Record<string, string> }).__DEMEU_ASSETS?.[path] ?? path
