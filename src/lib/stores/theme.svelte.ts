function createThemeStore() {
	let dark = $state(true);

	function init() {
		const saved = localStorage.getItem('i18n_theme');
		if (saved !== null) {
			dark = saved === 'dark';
		} else {
			dark = window.matchMedia('(prefers-color-scheme: dark)').matches;
		}
		apply();
	}

	function toggle() {
		dark = !dark;
		localStorage.setItem('i18n_theme', dark ? 'dark' : 'light');
		apply();
	}

	function apply() {
		document.documentElement.classList.toggle('dark', dark);
	}

	return {
		get dark() { return dark; },
		init,
		toggle
	};
}

export const theme = createThemeStore();
