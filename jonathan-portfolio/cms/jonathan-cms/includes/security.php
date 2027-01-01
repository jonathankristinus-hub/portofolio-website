<?php
/**
 * SENSITIF: autentikasi dan akses. Tinjau file ini setiap kali diubah.
 */

defined( 'ABSPATH' ) || exit;

const JCMS_MAX_FAILS = 5;
const JCMS_LOCK_TIME = 15 * MINUTE_IN_SECONDS;

// File plugin dan tema tidak bisa diedit dari dashboard, jadi akun yang bocor tidak langsung berarti kode yang berubah.
if ( ! defined( 'DISALLOW_FILE_EDIT' ) ) {
	define( 'DISALLOW_FILE_EDIT', true );
}

/* ---------- Batas percobaan login ---------- */

/**
 * Kunci hitungan per alamat IP dan nama pengguna.
 * Hanya REMOTE_ADDR yang dipakai. Header seperti X-Forwarded-For bisa dipalsukan pengunjung.
 */
function jcms_login_key( $username ) {
	$ip = isset( $_SERVER['REMOTE_ADDR'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REMOTE_ADDR'] ) ) : '';
	return 'jcms_fail_' . md5( $ip . '|' . strtolower( trim( (string) $username ) ) );
}

function jcms_is_locked( $username ) {
	return (int) get_transient( jcms_login_key( $username ) ) >= JCMS_MAX_FAILS;
}

add_action(
	'wp_login_failed',
	function ( $username ) {
		if ( ! jcms_is_locked( $username ) ) {
			$key = jcms_login_key( $username );
			set_transient( $key, (int) get_transient( $key ) + 1, JCMS_LOCK_TIME );
		}
	}
);

add_action(
	'wp_login',
	function ( $username ) {
		delete_transient( jcms_login_key( $username ) );
	}
);

// Berjalan paling akhir: selama terkunci, password yang benar pun ditolak.
add_filter(
	'authenticate',
	function ( $user, $username ) {
		if ( '' !== (string) $username && jcms_is_locked( $username ) ) {
			return new WP_Error( 'jcms_locked', 'Terlalu banyak percobaan login. Coba lagi 15 menit lagi.' );
		}
		// Pesan disamakan supaya orang lain tidak bisa menebak nama pengguna atau email yang terdaftar.
		if ( is_wp_error( $user ) && array_intersect( $user->get_error_codes(), array( 'invalid_username', 'invalid_email', 'incorrect_password' ) ) ) {
			return new WP_Error( 'jcms_failed', 'Nama pengguna atau password salah.' );
		}
		return $user;
	},
	1000,
	2
);

/* ---------- Pintu masuk yang tidak dipakai ---------- */

if ( defined( 'XMLRPC_REQUEST' ) && XMLRPC_REQUEST ) {
	status_header( 403 );
	exit;
}
add_filter( 'wp_is_application_passwords_available', '__return_false' );
add_filter( 'pre_option_users_can_register', '__return_zero' );
add_filter( 'comments_open', '__return_false' );
add_filter( 'pings_open', '__return_false' );
remove_action( 'wp_head', 'rsd_link' );
remove_action( 'wp_head', 'wp_generator' );

add_action(
	'admin_menu',
	function () {
		remove_menu_page( 'edit-comments.php' );
	}
);
add_action(
	'admin_bar_menu',
	function ( $bar ) {
		$bar->remove_node( 'comments' );
	},
	999
);

/*
 * Permintaan keluar bawaan WordPress yang tidak diperlukan: ping ke rpc.pingomatic.com, pingback ke situs yang ditautkan,
 * dan foto profil dari Gravatar. Cek pembaruan ke wordpress.org tetap menyala karena dibutuhkan untuk keamanan.
 */
remove_action( 'do_pings', 'do_all_pings', 10 );
remove_action( 'publish_post', '_publish_post_hook', 5 );
add_filter( 'pre_option_ping_sites', '__return_empty_string' );
add_filter( 'pre_option_show_avatars', '__return_zero' );

// Daftar pengguna hanya untuk yang sudah login.
add_filter(
	'rest_endpoints',
	function ( $endpoints ) {
		if ( ! is_user_logged_in() ) {
			foreach ( array_keys( $endpoints ) as $route ) {
				if ( 0 === strpos( $route, '/wp/v2/users' ) ) {
					unset( $endpoints[ $route ] );
				}
			}
		}
		return $endpoints;
	}
);

// Unggahan dibatasi ke gambar biasa dan PDF. WordPress tetap mencocokkan isi file dengan ekstensinya.
add_filter(
	'upload_mimes',
	function () {
		return array(
			'jpg|jpeg' => 'image/jpeg',
			'png'      => 'image/png',
			'webp'     => 'image/webp',
			'avif'     => 'image/avif',
			'gif'      => 'image/gif',
			'pdf'      => 'application/pdf',
		);
	},
	1000
);

/**
 * Halaman publik WordPress tidak ditampilkan, karena website aslinya ada di Astro.
 * Pengunjung dialihkan ke website, sedangkan pengguna yang login masih bisa melihat pratinjau draf.
 * Prioritas 0 supaya ?author=1 dialihkan sebelum WordPress membocorkan nama pengguna di alamatnya.
 */
add_action(
	'template_redirect',
	function () {
		if ( is_user_logged_in() && current_user_can( 'edit_posts' ) ) {
			nocache_headers();
			header( 'X-Robots-Tag: noindex, nofollow' );
			return;
		}
		$site = jcms_site_url();
		if ( $site ) {
			// Tujuannya alamat yang disimpan admin, bukan masukan pengunjung.
			wp_redirect( $site . '/', 302, 'Jonathan CMS' ); // phpcs:ignore WordPress.Security.SafeRedirect
			exit;
		}
		wp_die( 'Halaman ini tidak tersedia.', 'Tidak tersedia', array( 'response' => 404 ) );
	},
	0
);

add_action(
	'admin_notices',
	function () {
		$host = (string) wp_parse_url( home_url(), PHP_URL_HOST );
		if ( current_user_can( 'manage_options' ) && ! is_ssl() && ! in_array( $host, array( 'localhost', '127.0.0.1' ), true ) ) {
			echo '<div class="notice notice-error"><p>' . esc_html( 'CMS ini dibuka tanpa HTTPS, jadi password bisa terbaca di jaringan. Pasang sertifikat SSL di hosting dulu.' ) . '</p></div>';
		}
	}
);

/* ---------- Tampilan halaman login ---------- */

add_action(
	'login_enqueue_scripts',
	function () {
		wp_enqueue_style( 'jcms-login', JCMS_URL . 'assets/login.css', array( 'login' ), JCMS_VERSION );
	}
);
add_filter(
	'login_headerurl',
	function () {
		return jcms_site_url() ? jcms_site_url() . '/' : home_url( '/' );
	}
);
add_filter(
	'login_headertext',
	function () {
		return 'Jonathan Kristinus';
	}
);
