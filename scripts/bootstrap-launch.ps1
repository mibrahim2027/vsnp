# Interactive one-time launch bootstrap for VSNP (Windows PowerShell 5.1).
# Connects the local repo to GitHub, sets Actions secrets via `gh`, and triggers the first deploy.
# Secrets are read masked via SecureString and piped straight to `gh secret set` (never echoed or saved).

$ErrorActionPreference = 'Stop'

function Require-Command([string]$Name, [string]$Hint) {
  if (-not (Get-Command $Name -ErrorAction SilentlyContinue)) {
    Write-Host "Missing required tool: $Name" -ForegroundColor Red
    Write-Host "Install hint: $Hint"
    exit 1
  }
}

function Read-PlainSecret([string]$Prompt) {
  $sec = Read-Host -Prompt $Prompt -AsSecureString
  if (-not $sec -or $sec.Length -eq 0) { return '' }
  $bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($sec)
  try {
    return [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr)
  } finally {
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)
  }
}

function Set-RepoSecret([string]$SecretName, [string]$Prompt, [string]$Repo) {
  $val = Read-PlainSecret $Prompt
  if ([string]::IsNullOrWhiteSpace($val)) {
    Write-Host "Skipped $SecretName" -ForegroundColor DarkGray
    return
  }
  $val | gh secret set $SecretName --repo $Repo
  if ($LASTEXITCODE -ne 0) {
    throw "Failed to set GitHub secret: $SecretName"
  }
  Write-Host "Set $SecretName" -ForegroundColor Green
}

Require-Command 'git' 'https://git-scm.com/download/win'
Require-Command 'gh' 'winget install --id GitHub.cli'

Write-Host 'Checking GitHub CLI authentication...'
gh auth status
if ($LASTEXITCODE -ne 0) {
  Write-Host 'Run "gh auth login" first, then re-run this script.' -ForegroundColor Yellow
  exit 1
}

$origin = git remote get-url origin 2>$null
if (-not $origin) {
  $repoSlug = Read-Host -Prompt 'Enter GitHub repo (owner/repo) to connect as origin'
  if ([string]::IsNullOrWhiteSpace($repoSlug)) {
    throw 'Repository owner/repo is required.'
  }
  $url = "https://github.com/$repoSlug.git"
  git remote add origin $url
  $origin = $url
  Write-Host "Added remote origin -> $origin" -ForegroundColor Green
} else {
  Write-Host "Using existing remote origin -> $origin"
}

if ($origin -match 'github\.com[:/]([^/]+/[^/.]+)(?:\.git)?$') {
  $repo = $Matches[1]
} else {
  $repo = Read-Host -Prompt 'Enter GitHub owner/repo for Actions secrets'
}

$branch = (git branch --show-current).Trim()
$pushAnswer = Read-Host -Prompt "Push branch '$branch' to origin now? (y/N)"
if ($pushAnswer -eq 'y' -or $pushAnswer -eq 'Y') {
  git push -u origin $branch
  if ($LASTEXITCODE -ne 0) {
    throw "git push failed."
  }
}

Write-Host ''
Write-Host 'Enter secrets (leave blank to skip; Cloudflare secrets are enough for preview-fixtures):'
Set-RepoSecret 'CLOUDFLARE_API_TOKEN' 'Cloudflare API Token (Pages:Edit)' $repo
Set-RepoSecret 'CLOUDFLARE_ACCOUNT_ID' 'Cloudflare Account ID' $repo
Set-RepoSecret 'SUPABASE_URL' 'Supabase Project URL (optional for preview)' $repo
Set-RepoSecret 'SUPABASE_SERVICE_ROLE_KEY' 'Supabase service_role key (optional for preview)' $repo
Set-RepoSecret 'VITE_SUPABASE_URL' 'Public VITE_SUPABASE_URL (optional for preview)' $repo
Set-RepoSecret 'VITE_SUPABASE_ANON_KEY' 'Public VITE_SUPABASE_ANON_KEY (optional for preview)' $repo

Write-Host ''
$projectName = Read-Host -Prompt 'Cloudflare Pages project name (default: vsnp)'
if ([string]::IsNullOrWhiteSpace($projectName)) { $projectName = 'vsnp' }

$deployMode = Read-Host -Prompt 'Trigger initial workflow? Enter "preview-fixtures", "production", or press Enter to skip'
if ($deployMode -eq 'preview-fixtures' -or $deployMode -eq 'production') {
  gh workflow run publish.yml --repo $repo -f mode=$deployMode -f project_name=$projectName
  if ($LASTEXITCODE -ne 0) {
    throw "Failed to trigger publish.yml"
  }
  Write-Host "Triggered publish.yml ($deployMode). Watch status at: https://github.com/$repo/actions" -ForegroundColor Green
} else {
  Write-Host "Done. Trigger anytime via: gh workflow run publish.yml --repo $repo -f mode=preview-fixtures" -ForegroundColor Green
}
