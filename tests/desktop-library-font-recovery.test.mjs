// noinspection JSUnusedGlobalSymbols
export default {
 name: 'desktop-library-font-recovery', width: 1200,
 network: [{match: 'dm-sans-normal-latin\\.woff2$', failures: 1}],
 setup() { return {loading: true, delay: 4200}; },
 steps: [{name: 'library-fonts', run(api) { api.expectFonts(); api.expectLayout(); }}]
};
