# OpiCalcClinical PowerShell module

Import the module from its folder with PowerShell 7.2 or later. Set `OPICALC_API_KEY` in the server environment before making requests. Access depends on the API plan.

```powershell
Import-Module ./OpiCalcClinical/OpiCalcClinical.psd1
Search-OpiCalcDrug -Query 'amoxicillin'
Get-OpiCalcInteraction -Drug1 'warfarin' -Drug2 'aspirin'
Search-OpiCalcGuideline -Query 'hypertension'
```

Use synthetic, non-identifying inputs. A missing interaction record does not establish safety. Review clinical outputs independently.

Run mocked tests with `pwsh -NoProfile -File ./test-module.ps1`. The module is MIT licensed under the repository license. Publishing to PowerShell Gallery requires a publisher account and API key.

[Developer documentation](https://www.opicalc.com/developers/docs?utm_source=github&utm_medium=developer_referral&utm_campaign=powershell) · [Contact](mailto:hello@opicalc.com)
