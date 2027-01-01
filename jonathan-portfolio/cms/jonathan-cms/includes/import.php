<?php
/**
 * SENSITIF: menulis konten. Memasukkan isi website (seed.json) ke WordPress, satu kali saja.
 * seed.json dibuat dari kode website dengan "npm run cms:seed" dan tidak diambil dari internet.
 */

defined( 'ABSPATH' ) || exit;

add_action(
	'admin_post_jcms_import',
	function () {
		if ( ! current_user_can( 'manage_options' ) ) {
			wp_die( 'Anda tidak punya izin untuk ini.', 403 );
		}
		check_admin_referer( 'jcms_import' );
		jcms_back( jcms_import() ? 'imported' : 'seed' );
	}
);

function jcms_import() {
	if ( get_option( 'jcms_imported' ) ) {
		return true;
	}
	$seed = json_decode( (string) file_get_contents( JCMS_DIR . 'seed.json' ), true ); // phpcs:ignore WordPress.WP.AlternativeFunctions -- file milik plugin ini.
	if ( ! is_array( $seed ) || empty( $seed['items'] ) ) {
		return false;
	}
	// Contoh bawaan WordPress dipindah ke Tong Sampah, kecuali kalau sudah pernah diedit.
	foreach ( array( 'post' => 'hello-world', 'page' => 'sample-page' ) as $type => $slug ) {
		$sample = get_page_by_path( $slug, OBJECT, $type );
		if ( $sample && $sample->post_modified_gmt === $sample->post_date_gmt ) {
			wp_trash_post( $sample->ID );
		}
	}
	foreach ( $seed['items'] as $item ) {
		if ( ! jcms_fields( $item['type'] ) || get_page_by_path( $item['slug'], OBJECT, $item['type'] ) ) {
			continue;
		}
		$id = wp_insert_post(
			wp_slash(
				array(
					'post_type'    => $item['type'],
					'post_status'  => 'publish',
					'post_name'    => $item['slug'],
					'post_title'   => $item['title'],
					'post_content' => isset( $item['content'] ) ? $item['content'] : '',
					'post_date'    => isset( $item['date'] ) ? $item['date'] : '',
					'menu_order'   => isset( $item['order'] ) ? (int) $item['order'] : 0,
				)
			)
		);
		if ( $id ) {
			jcms_save_fields( $id, $item['type'], $item['fields'] );
		}
	}
	if ( ! get_option( 'jcms_profile' ) ) {
		update_option( 'jcms_profile', jcms_clean_profile( $seed['profile'] ) );
	}
	update_option( 'jcms_imported', time(), false );
	return true;
}
