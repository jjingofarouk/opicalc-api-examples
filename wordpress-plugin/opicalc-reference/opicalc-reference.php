<?php
/**
 * Plugin Name: OpiCalc Drug Reference
 * Description: Display a drug reference search result using the OpiCalc API.
 * Version: 1.0.0
 * Author: OpiCalc
 * Author URI: https://www.opicalc.com/developers
 * License: GPL-2.0-or-later
 * License URI: https://www.gnu.org/licenses/gpl-2.0.html
 */

if (!defined('ABSPATH')) {
    exit;
}

function opicalc_reference_register_settings() {
    register_setting('opicalc_reference', 'opicalc_reference_api_key', array(
        'type' => 'string',
        'sanitize_callback' => 'sanitize_text_field',
        'show_in_rest' => false,
    ));
}
add_action('admin_init', 'opicalc_reference_register_settings');

function opicalc_reference_add_menu() {
    add_options_page('OpiCalc Drug Reference', 'OpiCalc Reference', 'manage_options',
        'opicalc-reference', 'opicalc_reference_settings_page');
}
add_action('admin_menu', 'opicalc_reference_add_menu');

function opicalc_reference_settings_page() {
    if (!current_user_can('manage_options')) {
        return;
    }
    ?>
    <div class="wrap">
      <h1>OpiCalc Drug Reference</h1>
      <p>Configure an API key for requests to the hosted OpiCalc service.</p>
      <form method="post" action="options.php">
        <?php settings_fields('opicalc_reference'); ?>
        <label for="opicalc_reference_api_key">API key</label>
        <input type="password" id="opicalc_reference_api_key" name="opicalc_reference_api_key"
          value="<?php echo esc_attr(get_option('opicalc_reference_api_key', '')); ?>" autocomplete="new-password">
        <?php submit_button(); ?>
      </form>
      <p>Usage and access depend on your OpiCalc plan. See
        <a href="https://www.opicalc.com/developers/data-handling">API data handling</a>.</p>
    </div>
    <?php
}

// The shortcode accepts a site-author-supplied term, never a visitor query.
function opicalc_reference_shortcode($attributes) {
    $attributes = shortcode_atts(array('drug' => ''), $attributes, 'opicalc_reference');
    $drug = trim(sanitize_text_field($attributes['drug']));
    $key = get_option('opicalc_reference_api_key', '');
    if (!$key || strlen($drug) < 2 || strlen($drug) > 100) {
        return '';
    }
    $url = add_query_arg(array('q' => $drug, 'limit' => 1), 'https://www.opicalc.com/api/v1/drugs/search');
    $response = wp_safe_remote_get($url, array(
        'timeout' => 8,
        'redirection' => 0,
        'headers' => array('Authorization' => 'Bearer ' . $key, 'Accept' => 'application/json'),
    ));
    if (is_wp_error($response) || 200 !== wp_remote_retrieve_response_code($response)) {
        return '';
    }
    $body = json_decode(wp_remote_retrieve_body($response), true);
    if (empty($body['data'][0]['name']) || !is_string($body['data'][0]['name'])) {
        return '';
    }
    $result = $body['data'][0];
    $category = isset($result['category']) && is_string($result['category']) ? $result['category'] : '';
    return '<span class="opicalc-reference">' . esc_html($result['name']) .
        ($category ? ' <span class="opicalc-reference-category">(' . esc_html($category) . ')</span>' : '') .
        '</span>';
}
add_shortcode('opicalc_reference', 'opicalc_reference_shortcode');
