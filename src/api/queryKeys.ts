/**
 * Centralised query keys. One array, one shape — so the list query, the detail
 * screen and the summary all read/write the *same* cache entry. This shared
 * key is the backbone of cross-tab state sync: a mutation that updates
 * `practices.all` is instantly visible anywhere that key is read.
 */
export const queryKeys = {
  practices: {
    all: ['practices'] as const,
  },
} as const;
