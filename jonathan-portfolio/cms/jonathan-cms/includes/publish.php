<?php
/**
 * SENSITIF: permintaan keluar.
 * Setelah konten berubah, plugin meminta Vercel membangun ulang website lewat Deploy Hook yang diisi admin.
 * Tidak ada data konten, pengguna, atau statistik yang ikut dikirim.
 */

defined( 'ABSPATH' ) || exit;

/** Dijadwalkan satu menit kemudian, jadi beberapa perubahan berturut-turut cukup satu kali build. */
function jcms_schedule_deploy() {
	$options = get_option( 'jcms_connection' );
	if ( is_array( $options ) && ! empty( $options['deploy_hook'] ) && get_option( 'jcms_imported' ) && ! wp_next_scheduled( 'jcms_deploy' ) ) {
		wp_schedule_single_event( time() + MINUTE_IN_SECONDS, 'jcms_deploy' );
	}
}

add_action(
	'transition_post_status',
	function ( $new, $old, $post ) {
		if ( jcms_fields( $post->post_type ) && ( 'publish' === $new || 'publish' === $old ) ) {
			jcms_schedule_deploy();
		}
	},
	10,
	3
);
add_action( 'update_option_jcms_profile', 'jcms_schedule_deploy' );
add_action( 'jcms_deploy', 'jcms_deploy' );

function jcms_deploy() {
	$options = get_option( 'jcms_connection' );
	$hook    = is_array( $options ) && isset( $options['deploy_hook'] ) ? $options['deploy_hook'] : '';
	if ( ! jcms_valid_hook( $hook ) ) {
		return false;
	}
	$response = wp_safe_remote_post( $hook, array( 'timeout' => 10, 'redirection' => 0, 'user-agent' => 'Jonathan-CMS', 'body' => '' ) );
	$code     = wp_remote_retrieve_response_code( $response );
	$ok       = $code >= 200 && $code < 300;
	if ( $ok ) {
		$message = 'diterima Vercel.';
	} elseif ( is_wp_error( $response ) ) {
		$message = 'gagal, Vercel tidak bisa dihubungi.';
	} else {
		$message = 'ditolak Vercel dengan kode ' . (int) $code . '. Periksa Deploy Hook-nya.';
	}
	update_option( 'jcms_last_deploy', array( 'time' => time(), 'message' => $message ), false );
	return $ok;
}

add_action(
	'admin_post_jcms_deploy_now',
	function () {
		if ( ! current_user_can( 'manage_options' ) ) {
			wp_die( 'Anda tidak punya izin untuk ini.', 403 );
		}
		check_admin_referer( 'jcms_deploy_now' );
		wp_clear_scheduled_hook( 'jcms_deploy' );
		jcms_back( jcms_deploy() ? 'sent' : 'failed' );
	}
);

foreach ( array( 'post_link', 'post_type_link' ) as $jcms_filter ) {
	add_filter( $jcms_filter, 'jcms_public_link', 10, 2 );
}
add_filter( 'page_link', 'jcms_public_link', 10, 2 );
