export function homeForms(name, width) {
  return {
    name, width, start: 'index.html',
    setup() {
      // Keep even a broken submit handler from posting a real form.
      document.addEventListener('submit', event => event.preventDefault(), true);
      Object.defineProperty(navigator, 'clipboard', {
        value: {async writeText(value) { window.copiedAddress = value; }}
      });
    },
    steps: [{
      name: 'signup-and-contact',
      async run(api) {
        const {q, assert, rect} = api;
        const ids = [...document.querySelectorAll('main > section')].map(section => section.id);
        assert(ids.join() === 'home,writing,subscribe,contact,about', 'Wrong homepage order');
        const signup = q('#subscribe-form');
        const contact = q('#contact-form');
        const email = 'reader+test@example.org';
        const distance = selector => rect(selector).bottom - rect(selector + ' button[type=submit]').bottom;
        assert(Math.abs(distance('#subscribe') - distance('#contact')) < 1, 'Form bottom spacing differs');
        const requests = [];
        window.fetch = (url, options) => new Promise(resolve => {
          requests.push({url, options, resolve});
        });
        async function submit(form, payload, status = 200) {
          const before = rect('#about').top;
          const button = form.querySelector('button[type=submit]');
          form.requestSubmit();
          form.requestSubmit();
          assert(requests.length === 1 && button.disabled, 'Missing or duplicate request: ' + form.id);
          const request = requests.pop();
          assert(request.options.method === 'POST', 'Expected POST');
          assert(Math.abs(rect('#about').top - before) < 1, 'Layout moved while sending');
          request.resolve(Response.json(payload, {status}));
          await new Promise(resolve => setTimeout(resolve, 10));
          assert(!button.disabled && button.getClientRects().length, 'Submit button missing or disabled');
          assert(Math.abs(rect('#about').top - before) < 1, 'Layout moved after response');
          const result = form.querySelector('[role=status]');
          assert(result.textContent && result.scrollHeight <= result.clientHeight + 1, 'Missing or clipped feedback');
          return request;
        }

        const address = signup.elements.email_address;
        const result = q('#signup-result');
        address.value = email;
        const kit = await submit(signup, {status:'failed', errors:{messages:['Invalid address']}});
        assert(kit.url === 'https://app.kit.com/forms/10349678/subscriptions', 'Wrong Kit form');
        assert(kit.options.body.get('email_address') === email, 'Kit email missing');
        assert(result.dataset.state === 'error' && result.textContent === 'Invalid address', 'HTTP 200 rejection ignored');
        await submit(signup, {status:'quarantined', url:'https://kit.com.example.org/check'});
        assert(!result.querySelector('a'), 'Untrusted verification link');
        await submit(signup, {status:'quarantined', url:'https://app.kit.com/check'});
        const link = result.querySelector('a');
        assert(link?.target === '_blank' && link.relList.contains('noopener'), 'Unsafe verification link');
        await submit(signup, {status:'success'});
        assert(result.dataset.state === 'success' && result.textContent.includes('inbox'), 'Missing inbox prompt');
        assert(address.value === email && !address.readOnly, 'Signup field not preserved');
        address.dispatchEvent(new Event('input', {bubbles:true}));
        assert(!result.textContent, 'Stale signup feedback');

        contact.elements.namedItem('name').value = 'Test Reader';
        contact.elements.email.value = email;
        contact.elements.message.value = 'Test message';
        const web = await submit(contact, {success:false}, 429);
        const data = JSON.parse(web.options.body);
        assert(web.url === 'https://api.web3forms.com/submit' && data.email === email &&
          data.message === 'Test message' && !data.redirect, 'Incorrect contact request');
        assert(q('#contact-result').dataset.state === 'error' && contact.elements.message.value,
          'Failed message lost');
        await submit(contact, {success:true});
        assert(q('#contact-result').dataset.state === 'success' && !contact.elements.message.value,
          'Contact success did not reset form');
        const copy = q('#copy-email');
        assert(!copy.hidden && (api.style('.copy-tooltip').display === 'none' || innerWidth > 750),
          'Copy button or mobile tooltip visibility');
        copy.click();
        await Promise.resolve();
        assert(window.copiedAddress === 'poems@coffeetablepoetry.com' &&
          q('#direct-address').href === 'mailto:' + window.copiedAddress &&
          q('#copy-result').textContent === 'Copied', 'Incorrect clipboard feedback');
        await new Promise(resolve => setTimeout(resolve, 1000));
        assert(!q('#copy-result').textContent, 'Copy feedback did not clear');
      }
    }]
  };
}
