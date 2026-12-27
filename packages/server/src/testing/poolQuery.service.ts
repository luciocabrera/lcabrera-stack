import type { Pool } from 'pg';
import type { Mock } from 'vite-plus/test';

import { vi } from 'vite-plus/test';

import { getPool } from '../db/get-pool.util.ts';

export const answerWithNoRows = (query: Mock) => {
  query.mockReset().mockResolvedValue({ rows: [] });
  vi.mocked(getPool).mockReturnValue({ query } as unknown as Pool);
};
