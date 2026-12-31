<!doctype html>
<html lang="en"{{documentClass}}>
<head>
  <script>
    // Set this before the browser restores a previous visit or loads the page assets.
    if (!location.hash || location.hash === '#top') {
      history.scrollRestoration = 'manual';
      document.documentElement.style.scrollBehavior = 'auto';
    }
  </script>
  <script async src="https://www.googletagmanager.com/gtm.js?id=GTM-TMTL2DRT"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
  </script>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{{title}} | Poems By Coffee Table</title>
  <meta name="description" content="{{description}}">
  <link rel="icon" type="image/png" sizes="96x96" href="/favicon.png">
  <link rel="canonical" href="{{canonical}}">
{{loaderStyle}}
  <noscript>
    <link rel="stylesheet" href="styles.css?v=2">
    <link rel="stylesheet" href="{{style}}.css?v={{version}}">
  </noscript>
  <template id="page-assets">
    <link rel="stylesheet" href="styles.css?v=2">
    <link rel="stylesheet" href="{{style}}.css?v={{version}}">
    <script src="site-header.js"></script>
    <script src="library-context.js"></script>
    <script src="{{style}}.js?v={{version}}" data-entry></script>
  </template>
</head>
<body{{bodyClass}}>
{{loaderBoot}}
  <a class="skip-link" href="#main">Skip to content</a>
  <header class="site-header">
    <div class="shell header-inner">
      <a class="wordmark" href="index.html" aria-label="Coffee Table home">coffee<span class="mark-dot">&#183;</span>table</a>
      <button class="mobile-menu-toggle" type="button" aria-label="Open navigation menu" aria-controls="site-nav" aria-expanded="false"><span aria-hidden="true"></span></button>
      <nav class="site-nav" id="site-nav" aria-label="Main navigation">
        <a href="index.html">Home</a>
        <a href="poetry.html"{{current}}>Poetry</a>
        <a href="{{featured}}" data-featured>Featured</a>
        <a href="index.html#subscribe">Subscribe</a>
        <a href="index.html#contact">Contact</a>
        <a class="mobile-nav-only" href="index.html#about">About</a>
      </nav>
    </div>
  </header>
