@{
    RootModule = 'OpiCalcClinical.psm1'
    ModuleVersion = '1.0.0'
    GUID = 'b9844590-cd5b-489d-8a97-e9dc302754d3'
    Author = 'OpiCalc'
    Description = 'PowerShell tools for the OpiCalc clinical reference API.'
    PowerShellVersion = '7.2'
    FunctionsToExport = @('Search-OpiCalcDrug','Get-OpiCalcDrug','Get-OpiCalcInteraction','Search-OpiCalcGuideline','Invoke-OpiCalcCalculation')
    CmdletsToExport = @()
    VariablesToExport = @()
    AliasesToExport = @()
    PrivateData = @{
        PSData = @{
            Tags = @('OpiCalc','Healthcare','Clinical','Drug','API')
            LicenseUri = 'https://opensource.org/license/mit/'
            ProjectUri = 'https://github.com/jjingofarouk/opicalc-api-examples/tree/main/powershell'
        }
    }
}
