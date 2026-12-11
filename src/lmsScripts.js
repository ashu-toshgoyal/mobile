
export const LMS_ORIGIN = 'https://alms06.amizone.net';

export const LMS_BASE = '/moodle_26odd';

// ==========================================
// AMIZONE TO LMS — SSO HANDOFF
// ==========================================

export const lmsLoginScript = (token) => `
(function () {
  if (location.origin !== 'https://s.amizone.net') {
    return;
  }

  function send(message) {
    message.token = ${JSON.stringify(token)};
    window.ReactNativeWebView.postMessage(
      JSON.stringify(message)
    );
  }

  try {
    var forms = Array.from(document.forms);

    var form = forms.find(function (f) {
      var url = new URL(f.action, location.href);

      return (
        url.origin === ${JSON.stringify(LMS_ORIGIN)} &&
        url.pathname === ${JSON.stringify(LMS_BASE + '/submit.php')} &&
        f.method.toLowerCase() === 'post'
      );
    });

    if (!form) {
      send({
        type: 'lmsError',
        message: 'LMS login form not found.'
      });
      return;
    }

    send({
      type: 'lmsStatus',
      message: 'Connecting to LMS…'
    });

    form.target = '_self';

    HTMLFormElement.prototype.submit.call(form);

  } catch (e) {
    send({
      type: 'lmsError',
      message: 'Unable to open LMS.'
    });
  }
})();
true;
`;

// ==========================================
// LMS SESSION VALIDATION
// ==========================================

export const lmsCheckScript = (token) => `
(function () {

  if (location.origin !== ${JSON.stringify(LMS_ORIGIN)}) {
    return;
  }

  function send(message) {
    message.token = ${JSON.stringify(token)};
    window.ReactNativeWebView.postMessage(
      JSON.stringify(message)
    );
  }

  if (document.querySelector('input[type="password"]')) {
    send({
      type: 'lmsError',
      message: 'LMS authentication required.'
    });

    return;
  }

  if (
    location.pathname ===
    ${JSON.stringify(LMS_BASE + '/my/courses.php')}
  ) {
    send({
      type: 'lmsReady',
      title: document.title,
      path: location.pathname
    });
  } else {
    send({
      type: 'lmsStatus',
      message: 'Waiting for LMS dashboard…'
    });
  }

})();
true;
`;
