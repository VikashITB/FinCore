param([string]$DatabaseUrl = $env:DATABASE_URL)
if ([string]::IsNullOrWhiteSpace($DatabaseUrl)) { $DatabaseUrl='postgresql://fincore:fincore@localhost:5432/fincore' }
if (-not (Get-Command psql -ErrorAction SilentlyContinue)) { throw 'psql is required, or run docker compose up which applies the init scripts automatically.' }
Get-Content infra/postgres/001_initial.sql,infra/postgres/002_seed.sql,infra/postgres/003_financial_api.sql | & psql $DatabaseUrl

