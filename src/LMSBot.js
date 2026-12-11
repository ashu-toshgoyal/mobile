
import {
  LMS_ORIGIN,
  LMS_BASE,
  lmsLoginScript,
  lmsCheckScript,
} from './lmsScripts';

export function isLMS(url) {
  try {
    const parsed = new URL(url);

    return (
      parsed.origin === LMS_ORIGIN &&
      parsed.pathname.startsWith(LMS_BASE + '/')
    );
  } catch {
    return false;
  }
}

export function openLMS(web, token) {
  if (!web?.current) {
    throw new Error('Browser is not available.');
  }

  web.current.injectJavaScript(
    lmsLoginScript(token)
  );
}

export function checkLMS(web, token) {
  if (!web?.current) {
    throw new Error('LMS browser is not available.');
  }

  web.current.injectJavaScript(
    lmsCheckScript(token)
  );
}

export function returnToAmizone(web) {
  web.current?.injectJavaScript(`
    window.location.replace(
      'https://s.amizone.net/Home'
    );
    true;
  `);
}
