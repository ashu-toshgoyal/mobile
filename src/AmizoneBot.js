
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';

import {
  StyleSheet,
  Text,
  View,
  Pressable,
} from 'react-native';

import { WebView } from 'react-native-webview';
import { C } from './theme';

import {
  loginScript,
  logoutScript,
  scrapeScript,
} from './scripts';

const SITE = 'https://s.amizone.net/';
const SOURCE = { uri: SITE };

const AUTH_TIMEOUT = 180000;
const FETCH_TIMEOUT = 300000;

function isAmizone(url) {
  return /^https:\/\/s\.amizone\.net(?:\/|$)/i.test(
    url || ''
  );
}

function isHome(url) {
  return /^https:\/\/s\.amizone\.net\/home(?:[/?#]|$)/i.test(
    url || ''
  );
}

const AmizoneBot = forwardRef(function AmizoneBot({
  onStatus,
  onCourses,
  onDone,
  onError,
}, ref) {

  const web = useRef(null);
  const job = useRef(null);
  const timer = useRef(null);
  const sequence = useRef(0);

  const callbacks = useRef({});

  callbacks.current = {
    onStatus,
    onCourses,
    onDone,
    onError,
  };

  const [generation, setGeneration] = useState(0);
  const [visible, setVisible] = useState(false);
  const [running, setRunning] = useState(false);

  function log(...args) {
    if (__DEV__) {
      console.log('[NOVA]', ...args);
    }
  }

  function status(message) {
    log(message);
    callbacks.current.onStatus?.(message);
  }

  function clearDeadline() {
    clearTimeout(timer.current);
    timer.current = null;
  }

  function finish(type, result) {
    clearDeadline();

    job.current = null;

    setVisible(false);
    setRunning(false);

    if (type === 'success') {
      callbacks.current.onDone?.(result);
    }

    if (type === 'error') {
      callbacks.current.onError?.(result);
    }
  }

  function deadline(ms, message) {
    clearDeadline();

    const token = job.current?.token;

    timer.current = setTimeout(() => {
      if (job.current?.token === token) {
        finish('error', message);
      }
    }, ms);
  }

  function waitForUser() {
    const j = job.current;

    if (!j) return;

    clearDeadline();

    j.stage = 'verification';

    setVisible(true);

    status('Waiting for you to sign in…');
  }

  useEffect(() => {
    return () => {
      clearTimeout(timer.current);
      job.current = null;
    };
  }, []);

  useImperativeHandle(ref, () => ({

    start(creds, mode = 'sync') {

      if (job.current) return;

      if (!creds?.id || !creds?.password) {
        callbacks.current.onError?.(
          'Missing credentials'
        );
        return;
      }

      const token = ++sequence.current;

      job.current = {
        token,
        creds,
        fresh: mode === 'fresh',
        loginSeen: false,
        logoutStarted: false,
        authRecoveries: 0,
        browserRecoveries: 0,
        stage: 'connecting',
      };

      setVisible(false);
      setGeneration(token);
      setRunning(true);

      status('Checking Amizone session…');

      deadline(
        AUTH_TIMEOUT,
        'Connection timed out. Please retry.'
      );
    },

    cancel() {
      finish('cancel');
    },

  }));

  // PAGE NAVIGATION

  function onLoadEnd({ nativeEvent }, token) {

    const j = job.current;
    const url = nativeEvent.url || '';

    if (!j || j.token !== token) return;

    if (nativeEvent.loading) return;

    if (!isAmizone(url)) {

      if (url !== 'about:blank') {
        waitForUser();
      }

      return;
    }

    // Authenticated homepage

    if (isHome(url)) {

      if (j.fresh && !j.loginSeen) {

        if (j.logoutStarted) {
          finish(
            'error',
            'Previous session is still active. Please retry.'
          );
          return;
        }

        j.logoutStarted = true;
        j.stage = 'logout';

        status('Switching account…');

        deadline(
          AUTH_TIMEOUT,
          'Account switching timed out.'
        );

        web.current?.injectJavaScript(
          logoutScript(token)
        );

        return;
      }

      if (j.stage === 'fetching') return;

      j.stage = 'fetching';

      setVisible(false);

      status('Fetching attendance…');

      deadline(
        FETCH_TIMEOUT,
        'Attendance fetching timed out.'
      );

      web.current?.injectJavaScript(
        scrapeScript(token, j.creds.id)
      );

      return;
    }

    // Login or verification page

    waitForUser();

    web.current?.injectJavaScript(
      loginScript(
        j.creds.id,
        j.creds.password,
        token
      )
    );
  }

  // WEBVIEW MESSAGE HANDLER

  function onMessage({ nativeEvent }, token) {

    const j = job.current;

    if (!j || j.token !== token) return;

    if (!isAmizone(nativeEvent.url)) return;

    let m;

    try {
      m = JSON.parse(nativeEvent.data);
    } catch {
      return;
    }

    if (m.token !== token) return;

    log('Browser event:', m.type);

    switch (m.type) {

      case 'challenge':

        waitForUser();

        break;

      case 'loginReady':

        j.loginSeen = true;

        waitForUser();

        break;

      case 'submitted':

        j.stage = 'submitted';

        // Keep the official page visible so
        // login errors can still be seen.

        setVisible(true);

        status('Completing sign-in…');

        deadline(
          AUTH_TIMEOUT,
          'Sign-in did not complete. Please retry.'
        );

        break;

      case 'status':

        if (typeof m.message === 'string') {
          status(m.message);
        }

        break;

      case 'courses':

        if (j.stage !== 'fetching') return;
        if (!Array.isArray(m.courses)) return;

        callbacks.current.onCourses?.(
          m.courses
        );

        status('Loading daily records…');

        break;

      case 'done':

        if (j.stage !== 'fetching') return;

        if (
          !Array.isArray(m.courses) ||
          !m.courses.length
        ) {
          finish(
            'error',
            'No valid attendance records received.'
          );
          return;
        }

        finish('success', {
          courses: m.courses,
          failed: m.failed,
          timetable: m.timetable,
          ttError: m.ttError,
          studentName: m.studentName || '',
        });

        break;

      case 'auth':

        if (j.authRecoveries >= 1) {

          finish(
            'error',
            'Amizone session expired. Please retry.'
          );

          return;
        }

        j.authRecoveries++;

        j.stage = 'connecting';

        setVisible(true);

        status('Amizone requires sign-in again…');

        deadline(
          AUTH_TIMEOUT,
          'Session recovery timed out.'
        );

        web.current?.injectJavaScript(
          'window.location.href = ' +
          JSON.stringify(SITE) +
          '; true;'
        );

        break;

      case 'error':

        finish(
          'error',
          m.message || 'Synchronization failed.'
        );

        break;
    }
  }

  // NATIVE WEBKIT RECOVERY

  function recoverBrowser(token) {

    const j = job.current;

    if (!j || j.token !== token) return;

    log('Native browser process terminated');

    if (j.browserRecoveries >= 1) {

      finish(
        'error',
        'Browser stopped responding. Please retry.'
      );

      return;
    }

    j.browserRecoveries++;

    clearDeadline();

    const nextToken = ++sequence.current;

    j.token = nextToken;
    j.stage = 'connecting';

    if (j.fresh) {
      j.loginSeen = false;
      j.logoutStarted = false;
    }

    status('Restoring browser session…');

    setGeneration(nextToken);

    deadline(
      AUTH_TIMEOUT,
      'Browser recovery timed out.'
    );
  }

  // MANUAL VERIFICATION RELOAD

  function reloadPage() {

    const j = job.current;

    if (!j) return;

    const nextToken = ++sequence.current;

    j.token = nextToken;
    j.stage = 'connecting';

    if (j.fresh) {
      j.loginSeen = false;
      j.logoutStarted = false;
    }

    setVisible(true);

    status('Reloading Amizone…');

    setGeneration(nextToken);

    deadline(
      AUTH_TIMEOUT,
      'Could not reload Amizone.'
    );
  }

  if (!running) return null;

  return (
    <View
      pointerEvents={visible ? 'auto' : 'none'}
      style={[
        s.container,
        visible ? s.sheetWrap : s.hidden,
      ]}
    >

      <View
        key="header"
        style={[
          s.sheetHead,
          !visible && s.headerHidden,
        ]}
      >

        <Text style={s.sheetTitle}>
          Amizone sign-in
        </Text>

        <Text style={s.sheetText}>
          Complete verification and tap Login.
          Nova will continue automatically.
        </Text>

        <View style={s.actions}>

          <Pressable onPress={reloadPage}>
            <Text style={s.actionText}>
              Reload
            </Text>
          </Pressable>

          <Pressable
            onPress={() =>
              finish('error', 'Sign-in cancelled.')
            }
          >
            <Text style={s.cancelText}>
              Cancel
            </Text>
          </Pressable>

        </View>

      </View>

      <WebView
        ref={web}
        key={`browser-${generation}`}
        source={SOURCE}

        onLoadStart={() => {
          log('Browser loading');
        }}

        onLoadEnd={event =>
          onLoadEnd(event, generation)
        }

        onMessage={event =>
          onMessage(event, generation)
        }

        onContentProcessDidTerminate={() =>
          recoverBrowser(generation)
        }

        onRenderProcessGone={() =>
          recoverBrowser(generation)
        }

        onError={({ nativeEvent }) => {

          if (
            job.current?.token !== generation
          ) return;

          if (nativeEvent.code === -999) return;

          log('Browser error:', nativeEvent.code);

          finish(
            'error',
            'Could not reach Amizone.'
          );
        }}

        onHttpError={({ nativeEvent }) => {

          if (
            job.current?.token !== generation
          ) return;

          if (nativeEvent.statusCode === 429) {

            finish(
              'error',
              'Too many requests. Try again later.'
            );
          }
        }}

        originWhitelist={[
          'https://*',
          'about:*',
          'blob:*',
        ]}

        javaScriptEnabled
        domStorageEnabled
        sharedCookiesEnabled
        thirdPartyCookiesEnabled

        cacheEnabled
        incognito={false}

        style={s.web}
      />

    </View>
  );
});

export default AmizoneBot;

const s = StyleSheet.create({

  container: {
    position: 'absolute',
    overflow: 'hidden',
  },

  hidden: {
    left: -2000,
    top: 0,
    width: 400,
    height: 800,
  },

  sheetWrap: {
    left: 12,
    right: 12,
    bottom: 24,
    top: 90,
    zIndex: 50,
    elevation: 20,
    backgroundColor: C.bg,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: C.line,
  },

  sheetHead: {
    padding: 16,
    gap: 6,
  },

  headerHidden: {
    display: 'none',
  },

  sheetTitle: {
    color: C.text,
    fontSize: 17,
    fontWeight: '700',
  },

  sheetText: {
    color: C.muted,
    fontSize: 12,
    lineHeight: 18,
  },

  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 10,
  },

  actionText: {
    color: '#FCA311',
    fontSize: 14,
    fontWeight: '600',
  },

  cancelText: {
    color: '#FF5A5F',
    fontSize: 14,
    fontWeight: '600',
  },

  web: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },

});
