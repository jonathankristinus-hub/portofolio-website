<?php
/**
 * Plugin Name: Jonathan CMS
 * Description: Mengelola isi website Jonathan Kristinus: artikel, halaman, klien, FAQ, pengalaman, dan profil. Website Astro menarik isinya dari sini.
 * Version: 1.0.0
 * Requires at least: 6.8
 * Requires PHP: 7.4
 * License: GPL-2.0-or-later
 *
 * Plugin ini tidak memanggil eval, perintah sistem, atau kode dari luar. Satu-satunya permintaan keluar
 * adalah ke Deploy Hook Vercel yang Anda isi sendiri (includes/publish.php).
 */

defined( 'ABSPATH' ) || exit;

define( 'JCMS_DIR', plugin_dir_path( __FILE__ ) );
define( 'JCMS_URL', plugin_dir_url( __FILE__ ) );
define( 'JCMS_VERSION', '1.0.0' );

foreach ( array( 'security', 'content', 'settings', 'api', 'publish', 'import' ) as $jcms_part ) {
	require_once JCMS_DIR . 'includes/' . $jcms_part . '.php';
}

register_activation_hook(
	__FILE__,
	function () {
		jcms_register_types();
		// Alamat artikel disamakan dengan website. Hanya kalau server ini memang mendukung alamat tanpa ?p=.
		if ( get_option( 'permalink_structure' ) ) {
			global $wp_rewrite;
			$wp_rewrite->set_permalink_structure( '/articles/%postname%/' );
		}
		flush_rewrite_rules();
	}
);

register_deactivation_hook(
	__FILE__,
	function () {
		wp_clear_scheduled_hook( 'jcms_deploy' );
		flush_rewrite_rules();
	}
);
