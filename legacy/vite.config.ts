import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	// Cache the engine separately from the project's scene and shaders.
	build: {
		rolldownOptions: {
			output: {
				codeSplitting: {
					groups: [
						{ name: 'three-core', test: /three[\\/]build[\\/]three\.core\.js$/ },
						{ name: 'three-webgl', test: /three[\\/]build[\\/]three\.module\.js$/ }
					]
				}
			}
		}
	},
	plugins: [
		sveltekit({
			files: { assets: '../static' },
			adapter: adapter({
				pages: 'build',
				assets: 'build',
				fallback: '404.html',
				precompress: false,
				strict: true
			}),
			prerender: {
				entries: ['*']
			},
			paths: {
				base: '/Sabil-s-Portofolio',
				// CSS custom properties containing asset URLs must also resolve before hydration.
				relative: false
			},
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			}
		})
	]
});
