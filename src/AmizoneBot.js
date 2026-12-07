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

const AmizoneBot = forwardRef(
  function AmizoneBot({
    onStatus,
    onCourses,
    onDone,
    onError,
  }, ref) {

    const web = useRef(null);
    const job = useRef(null);
    const timer = useRef(null);
    const sequence = useRef(0);

    const [generation, setGeneration] = useState(0);
    const [visible, setVisible] = useState(false);

    function finish(fn, arg) {
      clearTimeout(timer.current);

      job.current = null;

      setVisible(false);

      setGeneration(++sequence.current);

      fn(arg);
    }

    function deadline(ms, message) {

      clearTimeout(timer.current);

      const token = job.current?.token;

      timer.current = setTimeout(() => {

        if (job.current?.token === token) {
          finish(onError, message);
        }

      }, ms);
    }

    useEffect(() => () => {
      clearTimeout(timer.current);
      job.current = null;
    }, []);

    useImperativeHandle(ref, () => ({

      start(creds, mode = 'sync') {

        if (!creds?.id || !creds?.password) {
          onError('Missing credentials');
          return;
        }

        clearTimeout(timer.current);

        const token = ++sequence.current;

        job.current = {
          token,
          creds,
          fresh: mode === 'fresh',
          logoutStarted: false,
          loginSeen: false,
          authRecoveries: 0,
          stage: 'connecting',
        };

        setVisible(false);

        onStatus('Connecting…');

        deadline(
          AUTH_TIMEOUT,
          'Sign-in timed out. Try again.'
        );

        setGeneration(token);
      },

      cancel() {
        finish(() => {}, null);
      },

    }));


    // HANDLE PAGE LOADING

    function onLoadEnd({ nativeEvent }, token) {

      const j = job.current;
      const url = nativeEvent.url || '';

      if (
        !j ||
        j.token !== token ||
        !url.startsWith(SITE)
      ) return;

      const home = /^home(?:[/?#]|$)/i.test(
        url.slice(SITE.length)
      );

      if (home) {

        if (j.fresh && !j.loginSeen) {

          if (!j.logoutStarted) {

            j.logoutStarted = true;

            onStatus('Switching account…');

            web.current?.injectJavaScript(
              logoutScript(token)
            );

          } else {

            finish(
              onError,
              'Previous session is still active. Please retry sign-in.'
            );
          }

          return;
        }

        if (j.stage === 'fetching') return;

        j.stage = 'fetching';

        setVisible(false);

        onStatus('Fetching attendance…');

        deadline(
          FETCH_TIMEOUT,
          'Attendance fetching timed out. Try again.'
        );

        // Pass student ID for profile extraction.

        web.current?.injectJavaScript(
          scrapeScript(token, j.creds.id)
        );

        return;
      }

      if (j.stage === 'submitted') {
        onStatus('Finishing sign-in…');
      }

      j.loginSeen = true;
      j.stage = 'login';

      onStatus('Signing in…');

      web.current?.injectJavaScript(
        loginScript(
          j.creds.id,
          j.creds.password,
          token
        )
      );
    }


    // HANDLE WEBVIEW MESSAGES

    function onMessage({ nativeEvent }, token) {

      const j = job.current;

      if (
        !j ||
        j.token !== token ||
        !(nativeEvent.url || '').startsWith(SITE)
      ) return;

      let m;

      try {
        m = JSON.parse(nativeEvent.data);
      } catch {
        return;
      }

      if (m.token !== token) return;

      if (m.type === 'challenge') {

        setVisible(true);

        onStatus('Complete sign-in or verification');

      } else if (m.type === 'submitted') {

        j.stage = 'submitted';

        setVisible(false);

        onStatus('Signing in…');

      } else if (m.type === 'status') {

        onStatus(m.message);

      } else if (m.type === 'courses') {

        onCourses(m.courses);

        onStatus('Loading daily records…');

      } else if (m.type === 'done') {

        finish(onDone, {
          courses: m.courses,
          failed: m.failed,
          timetable: m.timetable,
          ttError: m.ttError,

          // Student profile information
          studentName: m.studentName || '',
        });

      } else if (m.type === 'auth') {

        if (j.authRecoveries++ >= 1) {

          finish(
            onError,
            'Session could not be verified. Please sign in again.'
          );

          return;
        }

        j.stage = 'login';

        setVisible(false);

        onStatus('Refreshing session…');

        deadline(
          AUTH_TIMEOUT,
          'Sign-in timed out. Try again.'
        );

        web.current?.injectJavaScript(
          `window.location.href=${JSON.stringify(SITE)};true;`
        );

      } else if (m.type === 'error') {

        finish(onError, m.message);

      }
    }


    // WEBVIEW

    return (
      <View
        pointerEvents={visible ? 'auto' : 'none'}
        style={visible ? s.sheetWrap : s.hidden}
      >

        {visible && (
          <View style={s.sheetHead}>

            <Text style={s.sheetTitle}>
              One quick check from Amizone
            </Text>

            <Text style={s.sheetText}>
              Complete the required verification.
              Nova will continue automatically.
            </Text>

          </View>
        )}

        {job.current && (
          <WebView
            ref={web}
            key={generation}
            source={SOURCE}

            onLoadEnd={(event) =>
              onLoadEnd(event, generation)
            }

            onMessage={(event) =>
              onMessage(event, generation)
            }

            onError={() => {
              if (job.current?.token === generation) {
                finish(
                  onError,
                  'Could not reach Amizone. Check your internet.'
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

            style={
              visible
                ? s.webVisible
                : s.webHidden
            }
          />
        )}

      </View>
    );
  }
);

export default AmizoneBot;

const s = StyleSheet.create({

  hidden: {
    position: 'absolute',
    left: -2000,
    top: 0,
    width: 400,
    height: 800,
  },

  sheetWrap: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 24,
    top: 90,
    zIndex: 50,
    backgroundColor: C.bg,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: C.line,
    overflow: 'hidden',
  },

  sheetHead: {
    padding: 16,
    gap: 4,
  },

  sheetTitle: {
    color: C.text,
    fontSize: 17,
    fontWeight: '700',
  },

  sheetText: {
    color: C.muted,
  },

  webVisible: {
    flex: 1,
    backgroundColor: '#fff',
  },

  webHidden: {
    flex: 1,
  },

});