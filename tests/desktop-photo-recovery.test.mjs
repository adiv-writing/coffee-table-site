// noinspection JSUnusedGlobalSymbols
export default {
 name: 'desktop-photo-recovery', width: 1200, start: 'poem.html?poem=fallen-angels',
 network: [{match:'recovered-draft\\.png$',failures:2}],
 setup(api) { api.recoverPhoto(); return {delay:6000}; },
 steps:[{name:'independent-photo-recovery',async run(api) {
   api.expectFeatured(); await api.expectRecoveredPhoto();
 }}]
};
