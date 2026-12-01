param([string]$DatabaseUrl = $env:DATABASE_URL)
if ([string]::IsNullOrWhiteSpace($DatabaseUrl)) { $DatabaseUrl='postgresql://fincore:fincore@localhost:5432/fincore' }
if (-not (Get-Command psql -ErrorAction SilentlyContinue)) { throw 'psql is required, or run docker compose up which applies the init scripts automatically.' }

$MigrationFiles = @(
    'infra/postgres/001_initial.sql',
    'infra/postgres/002_seed.sql',
    'infra/postgres/003_financial_api.sql',
    'infra/postgres/004_identity_integrations.sql'
)

foreach ($MigrationFile in $MigrationFiles) {
    if (-not (Test-Path $MigrationFile)) { throw "Migration file not found: $MigrationFile" }

    & psql $DatabaseUrl -v ON_ERROR_STOP=1 -f $MigrationFile
    if ($LASTEXITCODE -ne 0) { throw "Migration failed: $MigrationFile (psql exit code $LASTEXITCODE)" }
}

