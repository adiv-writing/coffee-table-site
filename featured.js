// Set this to the folder name of the published poem to feature.
const featuredPoemSlug = 'fallen-angels';

for (const link of document.querySelectorAll('.site-nav [data-featured]')) {
  link.href = `poem.html?poem=${encodeURIComponent(featuredPoemSlug)}`;
}
