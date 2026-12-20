=== OpiCalc Drug Reference ===
Tags: medical, drug reference, api
Requires at least: 6.4
Tested up to: 7.2
Requires PHP: 8.0
Stable tag: 1.0.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Display a drug name and category from the OpiCalc API using a site-authored shortcode.

== Description ==

This plugin connects a WordPress site to the hosted OpiCalc API. It requires an OpiCalc API key. Requests to the drug search endpoint send the shortcode's drug name and the key to OpiCalc. API quotas and charges may apply. No visitor-entered search form is provided.

Service information: https://www.opicalc.com/developers
API data handling: https://www.opicalc.com/developers/data-handling
Privacy policy: https://www.opicalc.com/privacy
Service terms: https://www.opicalc.com/terms

Review your data handling obligations and ensure your API plan permits the intended display. The output is a reference lookup, not a clinical recommendation.

== Installation ==

1. Install the plugin folder under wp-content/plugins/ or upload its ZIP.
2. Activate OpiCalc Drug Reference.
3. Open Settings > OpiCalc Reference and enter your API key.
4. Add [opicalc_reference drug="amoxicillin"] to a page or post.

Each uncached page render containing the shortcode makes an API request. Use your existing page caching only where permitted by your API agreement. Failed requests and missing results render no output.

== Frequently Asked Questions ==

= Where is the API key stored? =

In the WordPress options database. Only administrators with manage_options can change it in the settings page. Protect database backups and restrict access to trusted plugins.

== Changelog ==

= 1.0.0 =
* Initial release.
