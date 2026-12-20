<?php
define('ABSPATH', '/test/');
$GLOBALS['options'] = array('opicalc_reference_api_key' => 'test-key');
$GLOBALS['response'] = array('code' => 200, 'body' => '{"data":[{"name":"Amoxicillin","category":"Penicillins"}]}');
function add_action($hook, $callback) {}
function add_shortcode($tag, $callback) {}
function shortcode_atts($defaults, $values, $tag) { return array_merge($defaults, (array) $values); }
function sanitize_text_field($value) { return trim(strip_tags($value)); }
function get_option($name, $default) { return $GLOBALS['options'][$name] ?? $default; }
function add_query_arg($args, $url) { return $url . '?' . http_build_query($args); }
function wp_safe_remote_get($url, $args) { $GLOBALS['request'] = array($url, $args); return $GLOBALS['response']; }
function is_wp_error($value) { return false; }
function wp_remote_retrieve_response_code($response) { return $response['code']; }
function wp_remote_retrieve_body($response) { return $response['body']; }
function esc_html($value) { return htmlspecialchars($value, ENT_QUOTES, 'UTF-8'); }
require __DIR__ . '/opicalc-reference/opicalc-reference.php';
function check($condition, $message) { if (!$condition) { throw new Exception($message); } }
$out = opicalc_reference_shortcode(array('drug' => 'amoxicillin'));
check(str_contains($out, 'Amoxicillin') && str_contains($out, 'Penicillins'), 'Expected reference');
check(str_contains($GLOBALS['request'][0], 'q=amoxicillin'), 'Expected query');
check($GLOBALS['request'][1]['headers']['Authorization'] === 'Bearer test-key', 'Expected key');
check($GLOBALS['request'][1]['redirection'] === 0, 'No redirects');
$GLOBALS['response']['body'] = '{"data":[{"name":"<script>alert(1)</script>","category":"<img>"}]}';
check(!str_contains(opicalc_reference_shortcode(array('drug' => 'aspirin')), '<script>'), 'Expected escaped output');
$GLOBALS['response']['code'] = 403;
check(opicalc_reference_shortcode(array('drug' => 'aspirin')) === '', 'Expected empty on error');
unset($GLOBALS['options']['opicalc_reference_api_key'], $GLOBALS['request']);
check(opicalc_reference_shortcode(array('drug' => 'aspirin')) === '' && !isset($GLOBALS['request']), 'Missing key must not call API');
echo "Reference tests passed\n";
