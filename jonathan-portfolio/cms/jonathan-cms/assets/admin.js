// Penghitung karakter untuk judul dan meta description.
document.querySelectorAll('[data-jcms-max]').forEach((field) => {
	const max = Number(field.dataset.jcmsMax);
	const count = document.createElement('p');
	count.className = 'jcms-count';
	const draw = () => {
		const length = [...field.value.trim()].length;
		count.textContent = `${length} dari ${max} karakter yang disarankan`;
		count.classList.toggle('over', length > max);
	};
	field.after(count);
	field.addEventListener('input', draw);
	draw();
});
