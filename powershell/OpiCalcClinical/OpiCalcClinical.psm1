Set-StrictMode -Version Latest

function Invoke-OpiCalcRequest {
    param([string]$Path, [hashtable]$Query = @{}, [hashtable]$Body)
    if ([string]::IsNullOrWhiteSpace($env:OPICALC_API_KEY)) {
        throw 'Set OPICALC_API_KEY in the server environment.'
    }
    $uri = 'https://www.opicalc.com/api/v1' + $Path
    if ($Query.Count -gt 0) {
        $parts = foreach ($item in $Query.GetEnumerator()) {
            [uri]::EscapeDataString([string]$item.Key) + '=' + [uri]::EscapeDataString([string]$item.Value)
        }
        $uri += '?' + ($parts -join '&')
    }
    $request = @{
        Uri = $uri
        Headers = @{ Authorization = 'Bearer ' + $env:OPICALC_API_KEY; Accept = 'application/json' }
        Method = 'Get'
        TimeoutSec = 20
        MaximumRedirection = 0
        ErrorAction = 'Stop'
    }
    if ($PSBoundParameters.ContainsKey('Body')) {
        $request.Method = 'Post'
        $request.ContentType = 'application/json'
        $request.Body = $Body | ConvertTo-Json -Depth 12 -Compress
    }
    Invoke-RestMethod @request
}

function Search-OpiCalcDrug {
    [CmdletBinding()]
    param([Parameter(Mandatory)][ValidateLength(2,100)][string]$Query)
    Invoke-OpiCalcRequest -Path '/drugs/search' -Query @{ q = $Query }
}

function Get-OpiCalcDrug {
    [CmdletBinding()]
    param([Parameter(Mandatory)][ValidatePattern('^[a-z0-9-]+$')][string]$Slug)
    Invoke-OpiCalcRequest -Path ('/drugs/' + $Slug)
}

function Get-OpiCalcInteraction {
    [CmdletBinding()]
    param(
        [Parameter(Mandatory)][ValidateLength(1,100)][string]$Drug1,
        [Parameter(Mandatory)][ValidateLength(1,100)][string]$Drug2
    )
    # A missing interaction record does not establish safety.
    Invoke-OpiCalcRequest -Path '/drugs/interactions' -Query @{ drug1 = $Drug1; drug2 = $Drug2 }
}

function Search-OpiCalcGuideline {
    [CmdletBinding()]
    param([Parameter(Mandatory)][ValidateLength(2,100)][string]$Query)
    Invoke-OpiCalcRequest -Path '/guidelines' -Query @{ q = $Query }
}

function Invoke-OpiCalcCalculation {
    [CmdletBinding()]
    param(
        [Parameter(Mandatory)][ValidatePattern('^[a-z0-9-]+$')][string]$Calculator,
        [Parameter(Mandatory)][hashtable]$Inputs
    )
    Invoke-OpiCalcRequest -Path '/calculators/compute' -Body @{ calculator = $Calculator; inputs = $Inputs }
}

Export-ModuleMember -Function Search-OpiCalcDrug,Get-OpiCalcDrug,Get-OpiCalcInteraction,Search-OpiCalcGuideline,Invoke-OpiCalcCalculation
