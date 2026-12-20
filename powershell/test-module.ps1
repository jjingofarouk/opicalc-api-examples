$ErrorActionPreference = 'Stop'
$env:OPICALC_API_KEY = 'test-key'
function global:Invoke-RestMethod {
    param($Uri, $Headers, $Method, $TimeoutSec, $MaximumRedirection, $ErrorAction, $ContentType, $Body)
    $global:captured = @{ Uri = $Uri; Headers = $Headers; Method = $Method; Body = $Body; Redirect = $MaximumRedirection }
    return @{ ok = $true }
}
Import-Module (Join-Path $PSScriptRoot 'OpiCalcClinical/OpiCalcClinical.psd1') -Force
Test-ModuleManifest (Join-Path $PSScriptRoot 'OpiCalcClinical/OpiCalcClinical.psd1') | Out-Null
function Assert-True($Condition, $Message) { if (!$Condition) { throw $Message } }
Search-OpiCalcDrug -Query 'amoxicillin' | Out-Null
Assert-True ($global:captured.Uri -like '*/drugs/search?q=amoxicillin') 'Search URI'
Assert-True ($global:captured.Headers.Authorization -eq 'Bearer test-key') 'Authorization header'
Assert-True ($global:captured.Redirect -eq 0) 'Redirect policy'
Get-OpiCalcInteraction -Drug1 'warfarin' -Drug2 'aspirin' | Out-Null
Assert-True ($global:captured.Uri -like '*/drugs/interactions?*') 'Interaction URI'
Invoke-OpiCalcCalculation -Calculator 'egfr-ckd-epi-2021' -Inputs @{ age_years = 58 } | Out-Null
Assert-True ($global:captured.Method -eq 'Post') 'Calculation method'
Assert-True (($global:captured.Body | ConvertFrom-Json).calculator -eq 'egfr-ckd-epi-2021') 'Calculation body'
Write-Output 'PowerShell module tests passed'
