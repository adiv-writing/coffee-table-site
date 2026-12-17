export default {
  name: 'mobile-subscription-pending',
  width: 390,
  start: 'index.html?subscription=pending',
  setup() {
    history.replaceState(null, '', '#subscribe');
  },
  steps: [{
    name: 'pending-link',
    run({q, rect, assert}) {
      assert(q('#subscribe-form').getClientRects().length && q('#subscription-confirmed').hidden,
        'Pending link should keep the form visible');
      assert(q('#signup-result').textContent.includes('inbox'), 'Missing confirmation instructions');
      assert(Math.abs(rect('#subscribe').top - rect('.site-header').bottom) < 1,
        'Subscription section missed the mobile header');
    }
  }]
};
