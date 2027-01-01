<?php
/**
 * Menu "Website": profil, koneksi ke website, dan tombol terbit.
 */

defined( 'ABSPATH' ) || exit;

function jcms_profile_fields() {
	return array(
		'name'      => array( 'Nama', 'text', '', 0 ),
		'role'      => array( 'Profesi', 'text', 'Contoh: SEO Specialist', 0 ),
		'city'      => array( 'Kota', 'text', '', 0 ),
		'country'   => array( 'Negara', 'text', '', 0 ),
		'since'     => array( 'Mulai bekerja di SEO', 'text', 'Contoh: November 2021', 0 ),
		'email'     => array( 'Email yang tampil di website', 'email', '', 0 ),
		'whatsapp'  => array( 'Nomor WhatsApp', 'digits', 'Dengan kode negara, tanpa tanda tambah. Contoh: 6281234567890', 0 ),
		'linkedin'  => array( 'Alamat LinkedIn', 'url', '', 0 ),
		'languages' => array( 'Bahasa', 'text', '', 0 ),
		'education' => array( 'Pendidikan', 'text', '', 0 ),
		'tools'     => array( 'Alat yang dipakai', 'lines', 'Satu baris satu alat.', 0 ),
	);
}

function jcms_site_url() {
	$options = get_option( 'jcms_connection' );
	return is_array( $options ) && ! empty( $options['site_url'] ) ? (string) $options['site_url'] : '';
}

/** Hanya alamat Deploy Hook Vercel yang diterima, jadi kolom ini tidak bisa dipakai menghubungi server lain. */
function jcms_valid_hook( $url ) {
	return 1 === preg_match( '#^https://api\.vercel\.com/v1/integrations/deploy/[A-Za-z0-9_\-]+/[A-Za-z0-9_\-]+$#', (string) $url );
}

function jcms_clean_profile( $input ) {
	$clean = array();
	$input = is_array( $input ) ? $input : array();
	foreach ( jcms_profile_fields() as $key => $field ) {
		$clean[ $key ] = jcms_clean( isset( $input[ $key ] ) ? $input[ $key ] : '', $field[1] );
	}
	return $clean;
}

function jcms_clean_connection( $input ) {
	$old   = get_option( 'jcms_connection' );
	$old   = is_array( $old ) ? $old : array();
	$input = is_array( $input ) ? $input : array();
	$hook  = isset( $old['deploy_hook'] ) ? $old['deploy_hook'] : '';
	if ( ! empty( $input['remove_hook'] ) ) {
		$hook = '';
	} elseif ( ! empty( $input['deploy_hook'] ) ) {
		$new = trim( (string) $input['deploy_hook'] );
		if ( jcms_valid_hook( $new ) ) {
			$hook = $new;
		} else {
			add_settings_error( 'jcms', 'jcms_hook', 'Deploy Hook tidak disimpan. Alamatnya harus diawali https://api.vercel.com/v1/integrations/deploy/.' );
		}
	}
	$site  = isset( $input['site_url'] ) ? esc_url_raw( trim( (string) $input['site_url'] ), array( 'https', 'http' ) ) : '';
	$parts = $site ? wp_parse_url( $site ) : array();
	$site  = ! empty( $parts['host'] ) ? $parts['scheme'] . '://' . $parts['host'] . ( isset( $parts['port'] ) ? ':' . (int) $parts['port'] : '' ) : '';
	return array( 'site_url' => $site, 'deploy_hook' => $hook );
}

add_action(
	'admin_init',
	function () {
		register_setting( 'jcms', 'jcms_profile', array( 'type' => 'array', 'sanitize_callback' => 'jcms_clean_profile', 'default' => array() ) );
		register_setting( 'jcms', 'jcms_connection', array( 'type' => 'array', 'sanitize_callback' => 'jcms_clean_connection', 'default' => array() ) );
	}
);

add_action(
	'admin_menu',
	function () {
		add_menu_page( 'Website', 'Website', 'manage_options', 'jcms', 'jcms_settings_page', 'dashicons-admin-site-alt3', 3 );
	}
);

/** Tombol yang menjalankan aksi lewat admin-post.php, lengkap dengan nonce. */
function jcms_action_button( $action, $label, $class ) {
	echo '<form method="post" action="' . esc_url( admin_url( 'admin-post.php' ) ) . '"><input type="hidden" name="action" value="' . esc_attr( $action ) . '" />';
	wp_nonce_field( $action );
	echo '<button class="button ' . esc_attr( $class ) . '">' . esc_html( $label ) . '</button></form>';
}

function jcms_settings_page() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}
	$profile  = get_option( 'jcms_profile' );
	$options  = get_option( 'jcms_connection' );
	$has_hook = is_array( $options ) && ! empty( $options['deploy_hook'] );
	$last     = get_option( 'jcms_last_deploy' );
	echo '<div class="wrap jcms"><h1>Website</h1>';
	settings_errors();
	jcms_flash();

	echo '<div class="jcms-status">';
	if ( ! get_option( 'jcms_imported' ) ) {
		echo '<p>' . esc_html( 'Langkah pertama: masukkan isi website yang sekarang ke WordPress, supaya bisa diedit dari sini. Contoh artikel dan halaman bawaan WordPress dipindah ke Tong Sampah.' ) . '</p>';
		jcms_action_button( 'jcms_import', 'Impor isi website', 'button-primary' );
	} elseif ( $has_hook ) {
		echo '<p>' . esc_html( 'Setiap kali Anda menerbitkan atau mengubah isi, website dibangun ulang sekitar satu menit kemudian.' ) . '</p>';
		jcms_action_button( 'jcms_deploy_now', 'Terbitkan ke website sekarang', 'button-primary' );
	} else {
		echo '<p>' . esc_html( 'Isi website sudah ada di sini. Supaya perubahan langsung tayang, isi Deploy Hook di bawah.' ) . '</p>';
	}
	if ( is_array( $last ) ) {
		echo '<p class="description">' . esc_html( 'Permintaan terakhir, ' . wp_date( 'j M Y H:i', $last['time'] ) . ': ' . $last['message'] ) . '</p>';
	}
	echo '</div>';

	echo '<form method="post" action="options.php">';
	settings_fields( 'jcms' );
	echo '<h2>Profil dan kontak</h2><p class="description">Kolom yang kosong memakai data bawaan website.</p>';
	foreach ( jcms_profile_fields() as $key => $field ) {
		jcms_field_html( 'jcms_profile[' . $key . ']', 'jcms-' . $key, $field, is_array( $profile ) && isset( $profile[ $key ] ) ? $profile[ $key ] : '' );
	}
	echo '<h2>Koneksi ke website</h2>';
	jcms_field_html( 'jcms_connection[site_url]', 'jcms-site-url', array( 'Alamat website', 'url', 'Contoh: https://jonathankristinus.com', 0 ), jcms_site_url() );
	// Nilai hook tidak pernah dicetak kembali ke halaman.
	jcms_field_html( 'jcms_connection[deploy_hook]', 'jcms-deploy-hook', array( 'Deploy Hook Vercel', 'password', $has_hook ? 'Sudah tersimpan. Isi lagi hanya kalau mau menggantinya.' : 'Di Vercel: Settings, Git, Deploy Hooks. Alamat ini rahasia.', 0 ), '' );
	if ( $has_hook ) {
		echo '<p><label><input type="checkbox" name="jcms_connection[remove_hook]" value="1" /> Hapus Deploy Hook</label></p>';
	}
	submit_button( 'Simpan' );
	echo '</form></div>';
}

/** Pesan sekali tampil setelah tombol ditekan. Isinya dipilih dari daftar tetap. */
function jcms_flash() {
	$messages = array(
		'imported' => array( 'success', 'Isi website sudah masuk ke WordPress.' ),
		'sent'     => array( 'success', 'Vercel sedang membangun website. Biasanya selesai dalam satu atau dua menit.' ),
		'failed'   => array( 'error', 'Vercel belum bisa dihubungi. Lihat keterangannya di bawah.' ),
		'seed'     => array( 'error', 'File isi awal tidak terbaca. Pasang ulang pluginnya.' ),
	);
	$key = isset( $_GET['jcms'] ) ? sanitize_key( wp_unslash( $_GET['jcms'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification -- hanya memilih pesan.
	if ( isset( $messages[ $key ] ) ) {
		echo '<div class="notice notice-' . esc_attr( $messages[ $key ][0] ) . '"><p>' . esc_html( $messages[ $key ][1] ) . '</p></div>';
	}
}

function jcms_back( $message ) {
	wp_safe_redirect( admin_url( 'admin.php?page=jcms&jcms=' . rawurlencode( $message ) ) );
	exit;
}
