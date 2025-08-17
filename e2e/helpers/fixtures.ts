import { test as base } from '@playwright/test';

export const test = base.extend({
  storageState: async (_args, use) => {
    await use(undefined);
  },
});
export const expect = test.expect;
