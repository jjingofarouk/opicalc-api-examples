# OpiCalc REST queries in Appsmith

Build a reference-search screen using Appsmith's REST datasource. This is a
setup recipe, and has not been imported as a forkable Appsmith application.

1. Create a REST API datasource with base URL
   `https://www.opicalc.com/api/v1`. Configure the `X-API-Key` header in the
   datasource with your OpiCalc key. Keep the key out of widgets, URLs and
   exported application files.
2. Add a text input named `DrugSearch` and a button named `SearchButton`.
   Create a GET query named `SearchDrugs` for `/drugs/search`. Add the query
   parameter `q` with value `{{DrugSearch.text}}`. Disable running on page load.
3. Set the button's onClick action to run `SearchDrugs`. Bind a table or JSON
   viewer to `{{SearchDrugs.data}}`, selecting the result array shown in the
   response. Use a synthetic reference term such as `amoxicillin`.
4. For guideline search, create a second GET query for `/guidelines` with
   `q` set to a non-identifying topic. Run it explicitly from a button.

API access and request limits depend on the plan. Keep patient identifiers out
of queries and review current clinical sources before using information in care.
The setup follows the [Appsmith REST datasource documentation](https://docs.appsmith.com/connect-data/reference)
and the [OpiCalc API reference](https://www.opicalc.com/developers/docs).
