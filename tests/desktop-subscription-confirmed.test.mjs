export default {
  name: 'desktop-subscription-confirmed',
  width: 1200,
  start: 'index.html?subscription=confirmed',
  setup() {
    // The test runner has already read the journey ID from the fragment.
    history.replaceState(null, '', '#subscribe');
  },
  steps: [{
    name: 'confirmation-link',
    run({q, rect, assert}) {
      assert(q('#subscription-confirmed').getClientRects().length &&
        !q('#subscribe-form').getClientRects().length, 'Expected confirmed view');
      assert(Math.abs(rect('#subscribe').top - rect('.site-header').bottom) < 1,
        'Subscription section missed the sticky header');
    }
  }]
};
