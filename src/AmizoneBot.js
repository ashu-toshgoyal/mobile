import { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { C } from './theme';
import { loginScript, logoutScript, scrapeScript } from './scripts';

const SITE = 'https://s.amizone.net/';
const TOTAL_TIMEOUT = 150000;

/**
 * Hidden browser that signs in to Amizone and reads attendance, like login.py + fetch_attandance.py.
 * It is invisible unless Amizone needs the person (for example a Cloudflare tap).
 */
const AmizoneBot = forwardRef(function AmizoneBot({ onStatus, onCourses, onDone, onError }, ref) {
  const web = useRef(null);
  const job = useRef(null);
  const timer = useRef(null);
  const [visible, setVisible] = useState(false);

  const finish = (fn, arg) => {
    clearTimeout(timer.current);
    job.current = null;
    setVisible(false);
    fn(arg);
  };

  useImperativeHandle(ref, () => ({
    // mode "fresh" logs out any previous account first, so IDs never get mixed up
    start(creds, mode = 'sync') {
      clearTimeout(timer.current);
      job.current = { creds, mode, loggedOut: mode !== 'fresh', submitted: false, scraping: false };
      timer.current = setTimeout(() => finish(onError, 'Amizone took too long. Try again.'), TOTAL_TIMEOUT);
      onStatus('Connecting…');
      web.current?.injectJavaScript(`window.location.href=${JSON.stringify(SITE)};true;`);
    },
    cancel() {
      clearTimeout(timer.current);
      job.current = null;
      setVisible(false);
    },
  }));

  const onLoadEnd = ({ nativeEvent }) => {
    const j = job.current;
    const url = nativeEvent.url || '';
    if (!j || !url.startsWith(SITE)) return;
    const onHome = url.slice(SITE.length).toLowerCase().startsWith('home');

    if (onHome) {
      setVisible(false);
      if (!j.loggedOut) {
        j.loggedOut = true;
        onStatus('Switching account…');
        web.current?.injectJavaScript(logoutScript);
      } else if (!j.scraping) {
        j.scraping = true;
        onStatus('Fetching attendance…');
        web.current?.injectJavaScript(scrapeScript);
      }
      return;
    }

    // A login page
    if (j.submitted) {
      // The form came back after we pressed LOGIN: wrong details, or Amizone wants something
      finish(onError, 'Amizone did not accept the sign-in. Check your ID and password.');
      return;
    }
    onStatus('Signing in…');
    web.current?.injectJavaScript(loginScript(j.creds.id, j.creds.password));
  };

  const onMessage = ({ nativeEvent }) => {
    if (!(nativeEvent.url || '').startsWith(SITE)) return; // ignore every other site
    let m;
    try {
      m = JSON.parse(nativeEvent.data);
    } catch {
      return;
    }
    const j = job.current;
    if (!j) return;
    if (m.type === 'challenge') {
      setVisible(true);
      onStatus('One quick check from Amizone');
    } else if (m.type === 'submitted') {
      j.submitted = true;
      setVisible(false);
      onStatus('Signing in…');
    } else if (m.type === 'courses') {
      onCourses(m.courses);
      onStatus('Loading daily records…');
    } else if (m.type === 'done') {
      finish(onDone, { courses: m.courses, failed: m.failed });
    } else if (m.type === 'error') {
      finish(onError, m.message);
    }
  };

  return (
    <View pointerEvents={visible ? 'auto' : 'none'} style={visible ? s.sheetWrap : s.hidden}>
      {visible && (
        <View style={s.sheetHead}>
          <Text style={s.sheetTitle}>One quick check from Amizone</Text>
          <Text style={s.sheetText}>Complete it and Nova will carry on by itself.</Text>
        </View>
      )}
      <WebView
        ref={web}
        source={{ uri: SITE }}
        onLoadEnd={onLoadEnd}
        onMessage={onMessage}
        onError={() => job.current && finish(onError, 'Could not reach Amizone. Check your internet.')}
        originWhitelist={['https://*', 'about:*', 'blob:*']}
        javaScriptEnabled
        domStorageEnabled
        sharedCookiesEnabled
        thirdPartyCookiesEnabled
        style={visible ? s.webVisible : s.webHidden}
      />
    </View>
  );
});

export default AmizoneBot;

const s = StyleSheet.create({
  hidden: { position: 'absolute', left: 0, top: 0, width: 360, height: 640, opacity: 0.01, zIndex: -1 },
  sheetWrap: {
    position: 'absolute', left: 12, right: 12, bottom: 24, top: 90, zIndex: 50,
    backgroundColor: C.bg, borderRadius: 24, borderWidth: 1, borderColor: C.line, overflow: 'hidden',
  },
  sheetHead: { padding: 16, gap: 4 },
  sheetTitle: { color: C.text, fontSize: 17, fontWeight: '700' },
  sheetText: { color: C.muted },
  webVisible: { flex: 1, backgroundColor: '#fff' },
  webHidden: { flex: 1 },
});