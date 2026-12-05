import base from './playwright.config';
export default {
  ...base,
  use: { ...base.use, baseURL: 'http://localhost:4400' },
  webServer: { command: 'pnpm preview --port 4400 --ignore-lock', port: 4400, reuseExistingServer: false },
};
