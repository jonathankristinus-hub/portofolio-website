<?php
/**
 * SENSITIF: satu-satunya data yang terbuka untuk umum.
 * GET /?rest_route=/jonathan-cms/v1/site mengembalikan konten berstatus terbit, sama dengan yang tampil di website.
 * Draf, konten berpassword, akun pengguna, dan Deploy Hook tidak ikut.
 */

defined( 'ABSPATH' ) || exit;

add_action(
	'rest_api_init',
	function () {
		register_rest_route(
			'jonathan-cms/v1',
			'/site',
			array(
				'methods'             => 'GET',
				'callback'            => 'jcms_export',
				'permission_callback' => '__return_true',
			)
		);
	}
);

function jcms_published( $type, $orderby ) {
	return array_filter(
		get_posts(
			array(
				'post_type'        => $type,
				'post_status'      => 'publish',
				'numberposts'      => -1,
				'orderby'          => $orderby,
				'suppress_filters' => false,
			)
		),
		function ( $post ) {
			return '' === $post->post_password;
		}
	);
}

/** Judul dikirim sebagai teks biasa. Website yang meng-escape saat menampilkannya. */
function jcms_plain( $text ) {
	return trim( html_entity_decode( wp_strip_all_tags( $text ), ENT_QUOTES, 'UTF-8' ) );
}

function jcms_lines( $text ) {
	return array_values( array_filter( array_map( 'trim', explode( "\n", (string) $text ) ), 'strlen' ) );
}

function jcms_body( $post ) {
	$GLOBALS['post'] = $post; // phpcs:ignore WordPress.WP.GlobalVariablesOverride -- dibutuhkan the_content, dikembalikan oleh wp_reset_postdata().
	setup_postdata( $post );
	$html = apply_filters( 'the_content', $post->post_content );
	wp_reset_postdata();
	return wp_kses_post( $html );
}

function jcms_entry( $post ) {
	$description = jcms_meta( $post->ID, 'description' );
	$published   = get_the_date( 'Y-m-d', $post );
	$modified    = get_the_modified_date( 'Y-m-d', $post );
	return array(
		'slug'        => $post->post_name,
		'link'        => get_permalink( $post ),
		'title'       => jcms_plain( $post->post_title ),
		'seoTitle'    => jcms_meta( $post->ID, 'seo_title' ),
		'description' => $description ? $description : wp_trim_words( jcms_plain( strip_shortcodes( $post->post_excerpt ? $post->post_excerpt : $post->post_content ) ), 22 ),
		'published'   => $published,
		'updated'     => $modified > $published ? $modified : '',
		'html'        => jcms_body( $post ),
	);
}

function jcms_export() {
	$data = array(
		'version'  => 1,
		'ready'    => (bool) get_option( 'jcms_imported' ),
		'person'   => array(),
		'articles' => array(),
		'pages'    => array(),
		'clients'  => array(),
		'faq'      => array(),
		'jobs'     => array(),
	);

	foreach ( jcms_clean_profile( get_option( 'jcms_profile' ) ) as $key => $value ) {
		$data['person'][ $key ] = 'tools' === $key ? jcms_lines( $value ) : $value;
	}
	foreach ( jcms_published( 'post', 'date' ) as $post ) {
		$entry = jcms_entry( $post );
		foreach ( array( 'text', 'label', 'href' ) as $part ) {
			$entry['related'][ $part ] = jcms_meta( $post->ID, 'related_' . $part );
		}
		$data['articles'][] = $entry;
	}
	foreach ( jcms_published( 'page', 'menu_order title' ) as $post ) {
		if ( ! $post->post_parent ) {
			$data['pages'][] = jcms_entry( $post );
		}
	}
	foreach ( array_reverse( jcms_published( 'jcms_client', array( 'menu_order' => 'DESC', 'date' => 'DESC' ) ) ) as $post ) {
		$entry = jcms_entry( $post );
		foreach ( array( 'short', 'url', 'about', 'role', 'period', 'work', 'teaser' ) as $key ) {
			$entry[ $key ] = jcms_meta( $post->ID, $key );
		}
		// Meta description klien yang kosong diisi website dari penjelasan singkatnya.
		$entry['description'] = jcms_meta( $post->ID, 'description' );
		$entry['highlights']  = jcms_lines( jcms_meta( $post->ID, 'highlights' ) );
		$image                = wp_get_attachment_image_src( get_post_thumbnail_id( $post ), 'large' );
		$entry['logo']        = $image ? array( 'src' => $image[0], 'width' => $image[1], 'height' => $image[2] ) : null;
		$data['clients'][]    = $entry;
	}
	foreach ( array_reverse( jcms_published( 'jcms_faq', array( 'menu_order' => 'DESC', 'date' => 'DESC' ) ) ) as $post ) {
		$data['faq'][] = array( jcms_plain( $post->post_title ), jcms_meta( $post->ID, 'answer' ) );
	}
	foreach ( jcms_published( 'jcms_job', 'date' ) as $post ) {
		$data['jobs'][] = array(
			'company' => jcms_plain( $post->post_title ),
			'role'    => jcms_meta( $post->ID, 'role' ),
			'start'   => jcms_meta( $post->ID, 'start' ),
			'end'     => jcms_meta( $post->ID, 'end' ),
			'points'  => jcms_lines( jcms_meta( $post->ID, 'points' ) ),
			'more'    => jcms_meta( $post->ID, 'more' ),
		);
	}

	$response = rest_ensure_response( $data );
	$response->header( 'Cache-Control', 'no-store' );
	return $response;
}
