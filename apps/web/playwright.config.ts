import { defineConfig, devices } from '@playwright/test';
export default defineConfig({testDir:'./tests',use:{baseURL:'http://127.0.0.1:3100',trace:'retain-on-failure'},webServer:{command:'npm.cmd run dev -- -p 3100',url:'http://127.0.0.1:3100',reuseExistingServer:false,timeout:120000},projects:[{name:'chromium',use:{...devices['Desktop Chrome']}}]});
