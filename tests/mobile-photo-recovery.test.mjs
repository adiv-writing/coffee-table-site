// noinspection JSUnusedGlobalSymbols
export default {
 name: 'mobile-photo-recovery', width: 390, start: 'poem.html?poem=fallen-angels',
 network: [{match:'recovered-draft\\.png$',failures:2}],
 setup(api) { api.recoverPhoto(); return {delay:6000}; },
 steps:[{name:'independent-photo-recovery',async run(api) {
   api.expectFeatured(); await api.expectRecoveredPhoto();
 }}]
};
