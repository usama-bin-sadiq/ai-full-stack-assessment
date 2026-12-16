export const Credits = {
  INITIAL_CREDITS: 50,
  COST_LYRICS: 5,
  COST_PROMPT: 2,
} as const;

export type CreditCost = typeof Credits[keyof typeof Credits];
