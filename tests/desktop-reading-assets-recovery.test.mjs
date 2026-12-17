// noinspection JSUnusedGlobalSymbols
export default {
 name: 'desktop-reading-assets-recovery', width: 1200, start: 'poem.html?poem=fallen-angels',
 network: [{match:'reading\\.css$',failures:1},{match:'reading\\.js$',failures:1},
 {match:'dm-sans-normal-latin\\.woff2$',failures:1}],
 setup(api, step) { return step === 0 ? {loading: true, delay: 5200} : {delay: 1800}; },
 steps: [{name:'reading-resources',run(api) { api.expectFeatured(); api.go('.reading-back'); }},
 {name:'return-to-library',run(api) { api.expectFonts(); api.expectLayout(); }}]
};
