import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { globalIgnores } from 'eslint/config';
import { FlatCompat } from '@eslint/eslintrc';
const __filename=fileURLToPath(import.meta.url); const __dirname=dirname(__filename); const compat=new FlatCompat({baseDirectory:__dirname});
const config=[globalIgnores(['.next/**','test-results/**','playwright-report/**']),...compat.extends('next/core-web-vitals')];
export default config;
