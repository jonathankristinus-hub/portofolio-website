<?php
/**
 * Jenis konten dan kolom tambahannya.
 */

defined( 'ABSPATH' ) || exit;

/**
 * Kolom tambahan per jenis konten. Disimpan sebagai post meta dengan awalan _jcms_.
 * Bentuk: kunci => array( label, tipe, keterangan, panjang yang disarankan ).
 */
function jcms_fields( $type ) {
	$seo    = array(
		'seo_title'   => array( 'Judul untuk Google', 'text', 'Kosongkan untuk memakai judul biasa.', 60 ),
		'description' => array( 'Meta description', 'textarea', 'Kosongkan untuk memakai kutipan isi.', 155 ),
	);
	$fields = array(
		'post'        => $seo + array(
			'related_text'  => array( 'Kalimat penutup', 'text', 'Contoh: Punya ratusan title yang perlu dibereskan? Lihat', 0 ),
			'related_label' => array( 'Teks tautan penutup', 'text', 'Contoh: layanan Technical On-Page', 0 ),
			'related_href'  => array( 'Tujuan tautan penutup', 'link', 'Contoh: /services/technical-on-page/', 0 ),
		),
		'page'        => $seo,
		'jcms_client' => array(
			'short'      => array( 'Nama pendek', 'text', 'Dipakai di tombol dan breadcrumb. Contoh: SUN Education', 0 ),
			'url'        => array( 'Alamat website', 'url', 'Contoh: https://situsklien.com/', 0 ),
			'about'      => array( 'Penjelasan singkat', 'textarea', 'Satu kalimat tentang bisnisnya.', 0 ),
			'role'       => array( 'Peran Anda', 'text', 'Contoh: SEO Specialist Officer', 0 ),
			'period'     => array( 'Periode', 'text', 'Contoh: Oktober 2022 sampai September 2026', 0 ),
			'work'       => array( 'Pekerjaan', 'text', 'Contoh: Technical SEO, konten, link building', 0 ),
			'teaser'     => array( 'Ringkasan pekerjaan', 'textarea', 'Dua atau tiga kalimat. Tampil di beranda dan halaman Clients.', 0 ),
			'highlights' => array( 'Angka penting', 'lines', 'Satu baris satu angka, dipisah garis tegak. Contoh: 7 artikel | ditulis setiap bulan', 0 ),
		) + $seo,
		'jcms_faq'    => array(
			'answer' => array( 'Jawaban', 'textarea', 'Judul di atas adalah pertanyaannya.', 0 ),
		),
		'jcms_job'    => array(
			'role'   => array( 'Jabatan', 'text', 'Judul di atas adalah nama perusahaannya.', 0 ),
			'start'  => array( 'Mulai', 'month', '', 0 ),
			'end'    => array( 'Selesai', 'month', 'Kosongkan kalau masih berjalan.', 0 ),
			'points' => array( 'Pekerjaan', 'lines', 'Satu baris satu pekerjaan.', 0 ),
			'more'   => array( 'Tautan hasil kerja', 'link', 'Kalau diisi, tautan ini menggantikan daftar pekerjaan. Contoh: /clients/sun-education/', 0 ),
		),
	);
	return isset( $fields[ $type ] ) ? $fields[ $type ] : array();
}

/** Membersihkan satu isian sesuai tipenya. Nilai yang tidak sah menjadi kosong. */
function jcms_clean( $value, $type ) {
	$value = is_string( $value ) ? $value : '';
	switch ( $type ) {
		case 'textarea':
		case 'lines':
			return sanitize_textarea_field( $value );
		case 'url':
			return esc_url_raw( trim( $value ), array( 'https', 'http' ) );
		case 'link':
			// Alamat di dalam website (/clients/...) atau alamat https lengkap.
			$value = trim( $value );
			return preg_match( '#^/(?!/)[A-Za-z0-9/_\-.%]*(\#[A-Za-z0-9_\-]+)?$#', $value ) ? $value : esc_url_raw( $value, array( 'https', 'http' ) );
		case 'month':
			return preg_match( '/^\d{4}-(0[1-9]|1[0-2])$/', $value ) ? $value : '';
		case 'email':
			return sanitize_email( $value );
		case 'digits':
			return substr( preg_replace( '/\D+/', '', $value ), 0, 15 );
		default:
			return sanitize_text_field( $value );
	}
}

function jcms_meta( $post_id, $key ) {
	return (string) get_post_meta( $post_id, '_jcms_' . $key, true );
}

function jcms_register_types() {
	$common = array(
		'show_ui'         => true,
		'show_in_rest'    => false,
		'map_meta_cap'    => true,
		'capability_type' => 'page', // Hanya Editor dan Administrator.
		'has_archive'     => false,
	);
	$labels = function ( $name, $new ) {
		return array(
			'name'          => $name,
			'singular_name' => $name,
			'add_new'       => 'Tambah',
			'add_new_item'  => $new,
			'edit_item'     => 'Edit ' . $name,
			'new_item'      => $new,
			'all_items'     => 'Semua ' . $name,
			'search_items'  => 'Cari ' . $name,
			'not_found'     => 'Belum ada isinya.',
			'featured_image'        => 'Logo',
			'set_featured_image'    => 'Pilih logo',
			'remove_featured_image' => 'Hapus logo',
			'use_featured_image'    => 'Pakai sebagai logo',
		);
	};
	register_post_type(
		'jcms_client',
		$common + array(
			'labels'        => $labels( 'Klien', 'Tambah klien' ),
			'public'        => true,
			'rewrite'       => array( 'slug' => 'clients', 'with_front' => false ),
			'menu_icon'     => 'dashicons-groups',
			'menu_position' => 21,
			'supports'      => array( 'title', 'editor', 'thumbnail', 'page-attributes', 'revisions' ),
		)
	);
	register_post_type(
		'jcms_faq',
		$common + array(
			'labels'        => $labels( 'FAQ', 'Tambah pertanyaan' ),
			'public'        => false,
			'menu_icon'     => 'dashicons-editor-help',
			'menu_position' => 22,
			'supports'      => array( 'title', 'page-attributes' ),
		)
	);
	register_post_type(
		'jcms_job',
		$common + array(
			'labels'        => $labels( 'Pengalaman', 'Tambah pengalaman' ),
			'public'        => false,
			'menu_icon'     => 'dashicons-businessman',
			'menu_position' => 23,
			'supports'      => array( 'title' ),
		)
	);
}
add_action( 'init', 'jcms_register_types' );
add_action(
	'after_setup_theme',
	function () {
		add_theme_support( 'post-thumbnails' );
	},
	20
);

/** SENSITIF: query database. Klien dan FAQ baru otomatis ditaruh di urutan terakhir. */
add_filter(
	'wp_insert_post_data',
	function ( $data ) {
		if ( 'auto-draft' === $data['post_status'] && in_array( $data['post_type'], array( 'jcms_client', 'jcms_faq' ), true ) ) {
			global $wpdb;
			$last               = $wpdb->get_var( $wpdb->prepare( "SELECT MAX(menu_order) FROM {$wpdb->posts} WHERE post_type = %s AND post_status NOT IN ('auto-draft', 'trash')", $data['post_type'] ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
			$data['menu_order'] = (int) $last + 1;
		}
		return $data;
	}
);

add_filter(
	'enter_title_here',
	function ( $text, $post ) {
		$titles = array(
			'jcms_client' => 'Nama klien',
			'jcms_faq'    => 'Tulis pertanyaannya',
			'jcms_job'    => 'Nama perusahaan',
		);
		return isset( $titles[ $post->post_type ] ) ? $titles[ $post->post_type ] : $text;
	},
	10,
	2
);

/** Satu baris isian. Dipakai kotak meta dan halaman pengaturan. */
function jcms_field_html( $name, $id, $field, $value ) {
	list( $label, $type, $help, $max ) = $field;
	$describe = $help ? ' aria-describedby="' . esc_attr( $id ) . '-help"' : '';
	$limit    = $max ? ' data-jcms-max="' . esc_attr( $max ) . '"' : '';
	echo '<div class="jcms-field"><label for="' . esc_attr( $id ) . '">' . esc_html( $label ) . '</label>';
	if ( in_array( $type, array( 'textarea', 'lines' ), true ) ) {
		// $describe dan $limit disusun di atas dari nilai yang sudah di-escape.
		echo '<textarea rows="4" id="' . esc_attr( $id ) . '" name="' . esc_attr( $name ) . '"' . $describe . $limit . '>' . esc_textarea( $value ) . '</textarea>'; // phpcs:ignore WordPress.Security.EscapeOutput
	} else {
		$types = array( 'month' => 'month', 'email' => 'email', 'url' => 'url', 'password' => 'password' );
		$input = isset( $types[ $type ] ) ? $types[ $type ] : 'text';
		echo '<input type="' . esc_attr( $input ) . '" id="' . esc_attr( $id ) . '" name="' . esc_attr( $name ) . '" value="' . esc_attr( $value ) . '" autocomplete="off"' . $describe . $limit . ' />'; // phpcs:ignore WordPress.Security.EscapeOutput
	}
	if ( $help ) {
		echo '<p class="description" id="' . esc_attr( $id ) . '-help">' . esc_html( $help ) . '</p>';
	}
	echo '</div>';
}

add_action(
	'add_meta_boxes',
	function ( $type ) {
		if ( jcms_fields( $type ) ) {
			$titles = array( 'post' => 'SEO dan penutup artikel', 'page' => 'SEO' );
			add_meta_box( 'jcms-fields', isset( $titles[ $type ] ) ? $titles[ $type ] : 'Isi', 'jcms_meta_box', $type, isset( $titles[ $type ] ) ? 'side' : 'jcms_top', 'high' );
		}
	}
);

// Artikel dan halaman: panel kanan editor. Jenis lain: tepat di bawah judul, sebelum editor.
add_action(
	'edit_form_after_title',
	function ( $post ) {
		do_meta_boxes( get_current_screen(), 'jcms_top', $post );
		if ( 'jcms_client' === $post->post_type ) {
			echo '<h2>' . esc_html( 'Cerita lengkap (boleh kosong)' ) . '</h2>';
		}
	}
);

function jcms_meta_box( $post ) {
	wp_nonce_field( 'jcms_save_' . $post->ID, 'jcms_nonce' );
	foreach ( jcms_fields( $post->post_type ) as $key => $field ) {
		jcms_field_html( 'jcms[' . $key . ']', 'jcms-' . str_replace( '_', '-', $key ), $field, jcms_meta( $post->ID, $key ) );
	}
}

/** SENSITIF: menyimpan isian dari form. Nonce dan hak akses diperiksa sebelum data disentuh. */
add_action(
	'save_post',
	function ( $post_id, $post ) {
		if ( ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) || wp_is_post_revision( $post_id ) ) {
			return;
		}
		$nonce = isset( $_POST['jcms_nonce'] ) ? sanitize_text_field( wp_unslash( $_POST['jcms_nonce'] ) ) : '';
		if ( ! wp_verify_nonce( $nonce, 'jcms_save_' . $post_id ) || ! current_user_can( 'edit_post', $post_id ) ) {
			return;
		}
		$input = isset( $_POST['jcms'] ) && is_array( $_POST['jcms'] ) ? wp_unslash( $_POST['jcms'] ) : array(); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput -- dibersihkan per kolom oleh jcms_clean().
		jcms_save_fields( $post_id, $post->post_type, $input );
	},
	10,
	2
);

function jcms_save_fields( $post_id, $type, $input ) {
	foreach ( jcms_fields( $type ) as $key => $field ) {
		if ( ! array_key_exists( $key, $input ) ) {
			continue;
		}
		$value = jcms_clean( $input[ $key ], $field[1] );
		if ( '' === $value ) {
			delete_post_meta( $post_id, '_jcms_' . $key );
		} else {
			update_post_meta( $post_id, '_jcms_' . $key, wp_slash( $value ) );
		}
	}
}

add_action(
	'admin_enqueue_scripts',
	function ( $hook ) {
		$screen = get_current_screen();
		$ours   = $screen && 'post' === $screen->base && jcms_fields( $screen->post_type );
		if ( $ours || 'toplevel_page_jcms' === $hook ) {
			wp_enqueue_style( 'jcms-admin', JCMS_URL . 'assets/admin.css', array(), JCMS_VERSION );
			wp_enqueue_script( 'jcms-admin', JCMS_URL . 'assets/admin.js', array(), JCMS_VERSION, true );
		}
	}
);

/** Tombol "Lihat" di dashboard mengarah ke website, bukan ke WordPress. */
function jcms_public_link( $link, $post ) {
	$post = get_post( $post );
	$site = jcms_site_url();
	if ( ! $site || ! $post || 'publish' !== $post->post_status ) {
		return $link;
	}
	$folders = array( 'post' => '/articles/', 'page' => '/', 'jcms_client' => '/clients/' );
	return isset( $folders[ $post->post_type ] ) ? $site . $folders[ $post->post_type ] . $post->post_name . '/' : $link;
}
