// noinspection JSUnusedGlobalSymbols
export default {
 name: 'desktop-reading-manual-retry', width: 1200, start: 'poem.html?poem=fallen-angels',
 setup(api, step) {
   if (step === 0) { api.failReadingEntry(4); return {loading:true, retry:true, delay:13500}; }
   return {delay:1800};
 },
 steps: [{name:'retry-poem',run(api) { api.expectFeatured(); api.go('.reading-back'); }},
 {name:'return-to-library',run(api) { api.expectLayout(); }}]
};
