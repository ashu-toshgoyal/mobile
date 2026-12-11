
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

import {
  isLMS,
  openLMS,
  checkLMS,
  returnToAmizone,
} from './LMSBot';

// ======================================================
// CONFIGURATION
// ======================================================

const SITE = 'https://s.amizone.net/';

const SOURCE = { uri: SITE };

const AUTH_TIMEOUT = 180000;

const FETCH_TIMEOUT = 300000;

// ======================================================
// URL VALIDATION
// ======================================================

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

// ======================================================
// AMIZONE BOT
// ======================================================

const AmizoneBot = forwardRef(function AmizoneBot({
  onStatus,
  onCourses,
  onDone,
  onError,
  onLMSDone,
  onLMSError,
}, ref) {

  // ====================================================
  // REFERENCES
  // ====================================================

  const web = useRef(null);

  const job = useRef(null);

  const timer = useRef(null);

  const sequence = useRef(0);

  const browserSequence = useRef(0);

  const sessionOwner = useRef(null);

  const browserMounted = useRef(false);

  const browserGeneration = useRef(0);

  const callbacks = useRef({});

  callbacks.current = {
    onStatus,
    onCourses,
    onDone,
    onError,
    onLMSDone,
    onLMSError,
  };

  // ====================================================
  // STATE
  // ====================================================

  const [generation, setGeneration] = useState(0);

  const [visible, setVisible] = useState(false);

  const [mounted, setMounted] = useState(false);

  // ====================================================
  // LOGGING
  // ====================================================

  function log(...args) {

    if (__DEV__) {
      console.log('[NOVA]', ...args);
    }

  }

  function status(message) {

    log(message);

    callbacks.current.onStatus?.(message);

  }

  // ====================================================
  // TIMEOUT MANAGEMENT
  // ====================================================

  function clearDeadline() {

    clearTimeout(timer.current);

    timer.current = null;

  }

  function deadline(ms, message) {

    clearDeadline();

    const token = job.current?.token;

    timer.current = setTimeout(() => {

      if (
        job.current &&
        job.current.token === token
      ) {

        finish('error', message);

      }

    }, ms);

  }

  // ====================================================
  // BROWSER MANAGEMENT
  // ====================================================

  function destroyBrowser() {

    sessionOwner.current = null;

    browserMounted.current = false;

    browserGeneration.current =
      ++browserSequence.current;

    setMounted(false);

    setVisible(false);

  }

  function createBrowser(show = false) {

    const nextGeneration =
      ++browserSequence.current;

    browserGeneration.current =
      nextGeneration;

    browserMounted.current = true;

    sessionOwner.current = null;

    setGeneration(nextGeneration);

    setVisible(show);

    setMounted(true);

  }

  // ====================================================
  // COMPLETE SYNCHRONIZATION
  // ====================================================

  function finish(type, result) {

    clearDeadline();

    const completedJob = job.current;

    job.current = null;

    setVisible(false);

    if (type === 'success') {

      // Preserve the authenticated browser.

      sessionOwner.current =
        completedJob?.creds?.id || null;

      log('Authenticated session retained');

      // Route LMS results separately.

      if (completedJob?.mode === 'lms') {

        callbacks.current.onLMSDone?.(result);

      } else {

        callbacks.current.onDone?.(result);

      }

      return;

    }

    // Destroy failed or cancelled browser instances.

    destroyBrowser();

    if (type === 'error') {

      if (completedJob?.mode === 'lms') {

        callbacks.current.onLMSError?.(result);

      } else {

        callbacks.current.onError?.(result);

      }

    }

  }

  // ====================================================
  // MANUAL VERIFICATION
  // ====================================================

  function waitForUser() {

    const j = job.current;

    if (!j) return;

    j.stage = 'verification';

    setVisible(true);

    status('Waiting for you to sign in…');

    deadline(
      AUTH_TIMEOUT,
      'Verification timed out. Please retry.'
    );

  }

  // ====================================================
  // COMPONENT CLEANUP
  // ====================================================

  useEffect(() => {

    return () => {

      clearTimeout(timer.current);

      job.current = null;

      sessionOwner.current = null;

      browserMounted.current = false;

    };

  }, []);

  // ====================================================
  // SYNCHRONIZATION ENTRY POINT
  // ====================================================

  useImperativeHandle(ref, () => ({

    start(creds, mode = 'sync') {

      if (job.current) return;

      if (!creds?.id || !creds?.password) {

        if (mode === 'lms') {

          callbacks.current.onLMSError?.(
            'Missing credentials'
          );

        } else {

          callbacks.current.onError?.(
            'Missing credentials'
          );

        }

        return;

      }

      const sameAccount =
        sessionOwner.current === creds.id;

      const canReuse =
        mode !== 'fresh' &&
        sameAccount &&
        browserMounted.current &&
        !!web.current;

      const accountChanged =
        sessionOwner.current !== null &&
        !sameAccount;

      const token = ++sequence.current;

      job.current = {

        token,

        creds,

        mode,

        fresh:
          mode === 'fresh' ||
          accountChanged,

        loginSeen: false,

        logoutStarted: false,

        authRecoveries: 0,

        browserRecoveries: 0,

        stage: 'connecting',

        lmsResult: null,

      };

      setVisible(false);

      deadline(
        AUTH_TIMEOUT,
        'Connection timed out. Please retry.'
      );

      if (canReuse) {

        log('Reusing authenticated browser');

        status(
          'Checking saved Amizone session…'
        );

        web.current.reload();

        return;

      }

      status('Connecting to Amizone…');

      createBrowser(false);

    },

    cancel() {

      finish('cancel');

    },

  }));

  // ====================================================
  // PAGE NAVIGATION
  // ====================================================

  function onLoadEnd(
    { nativeEvent },
    browserId
  ) {

    if (
      browserGeneration.current !== browserId
    ) {
      return;
    }

    const j = job.current;

    if (!j) return;

    if (nativeEvent.loading) return;

    const url = nativeEvent.url || '';

    // ==================================================
    // LMS PAGE NAVIGATION
    // ==================================================

    if (
      j.mode === 'lms' &&
      isLMS(url)
    ) {

      if (
        j.stage === 'lmsConnecting' ||
        j.stage === 'lmsChecking'
      ) {

        j.stage = 'lmsChecking';

        setVisible(false);

        status('Checking LMS session…');

        try {

          checkLMS(web, j.token);

        } catch {

          finish(
            'error',
            'Could not verify LMS authentication.'
          );

        }

      }

      return;

    }

    // ==================================================
    // EXTERNAL PAGE HANDLING
    // ==================================================

    if (!isAmizone(url)) {

      if (url !== 'about:blank') {

        if (
          j.mode === 'lms' &&
          [
            'lmsConnecting',
            'lmsChecking',
            'lmsReturning',
          ].includes(j.stage)
        ) {

          finish(
            'error',
            'Unexpected LMS authentication redirect.'
          );

          return;

        }

        waitForUser();

      }

      return;

    }

    // ==================================================
    // AUTHENTICATED AMIZONE HOMEPAGE
    // ==================================================

    if (isHome(url)) {

      // Complete the LMS job after returning
      // to the original Amizone homepage.

      if (
        j.mode === 'lms' &&
        j.stage === 'lmsReturning'
      ) {

        finish(
          'success',
          j.lmsResult
        );

        return;

      }

      // =================================================
      // ACCOUNT SWITCHING
      // =================================================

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

        sessionOwner.current = null;

        status('Switching account…');

        deadline(
          AUTH_TIMEOUT,
          'Account switching timed out.'
        );

        web.current?.injectJavaScript(
          logoutScript(j.token)
        );

        return;

      }

      // =================================================
      // LMS SYNCHRONIZATION
      // =================================================

      if (j.mode === 'lms') {

        if (
          j.stage === 'lmsConnecting' ||
          j.stage === 'lmsChecking'
        ) {
          return;
        }

        j.stage = 'lmsConnecting';

        setVisible(false);

        status('Connecting to LMS…');

deadline(
  FETCH_TIMEOUT,
  'LMS connection timed out.'
);

        try {

          openLMS(
            web,
            j.token
          );

        } catch {

          finish(
            'error',
            'Could not open LMS.'
          );

        }

        return;

      }

      // =================================================
      // ATTENDANCE SYNCHRONIZATION
      // =================================================

      if (j.stage === 'fetching') {
        return;
      }

      j.stage = 'fetching';

      setVisible(false);

      status('Fetching attendance…');

      deadline(
        FETCH_TIMEOUT,
        'Attendance fetching timed out.'
      );

      web.current?.injectJavaScript(

        scrapeScript(
          j.token,
          j.creds.id
        )

      );

      return;

    }

    // ==================================================
    // SESSION EXPIRED OR LOGIN REQUIRED
    // ==================================================

    sessionOwner.current = null;

    if (
      j.mode === 'lms' &&
      j.stage === 'lmsReturning'
    ) {

      finish(
        'error',
        'Amizone session expired after LMS connection.'
      );

      return;

    }

    web.current?.injectJavaScript(

      loginScript(
        j.creds.id,
        j.creds.password,
        j.token
      )

    );

  }

  // ====================================================
  // WEBVIEW MESSAGE HANDLER
  // ====================================================

  function onMessage(
    { nativeEvent },
    browserId
  ) {

    if (
      browserGeneration.current !== browserId
    ) {
      return;
    }

    const j = job.current;

    if (!j) return;

    // Validate message origin.

    const fromAmizone =
      isAmizone(nativeEvent.url);

    const fromLMS =
      j.mode === 'lms' &&
      isLMS(nativeEvent.url);

    if (!fromAmizone && !fromLMS) {
      return;
    }

    let m;

    try {

      m = JSON.parse(nativeEvent.data);

    } catch {

      return;

    }

    if (!m || typeof m !== 'object') {
      return;
    }

    // Reject messages from previous jobs.

    if (m.token !== j.token) {
      return;
    }

    // Only accept LMS-specific messages
    // while checking the LMS session.

    if (fromLMS) {

      if (j.stage !== 'lmsChecking') {
        return;
      }

      if (
        ![
          'lmsReady',
          'lmsError',
          'lmsStatus',
        ].includes(m.type)
      ) {
        return;
      }

    }

    log('Browser event:', m.type);

    switch (m.type) {

      // ================================================
      // LMS CONNECTION STATUS
      // ================================================

      case 'lmsStatus': {

        if (j.mode !== 'lms') {
          return;
        }

        status(
          typeof m.message === 'string'
            ? m.message
            : 'Connecting to LMS…'
        );

        break;

      }

      // ================================================
      // LMS AUTHENTICATION SUCCESS
      // ================================================

      case 'lmsReady': {

        if (
          j.mode !== 'lms' ||
          !fromLMS ||
          j.stage !== 'lmsChecking'
        ) {
          return;
        }

       j.lmsResult = {

  authenticated: true,

  title: m.title,

  path: m.path,

  courses: Array.isArray(m.courses)
    ? m.courses
    : [],

  assignments: Array.isArray(m.assignments)
    ? m.assignments
    : [],

  events: Array.isArray(m.events)
    ? m.events
    : [],

  calendarLoaded: m.calendarLoaded === true,

  partial: m.partial === true,

  errors: Array.isArray(m.errors)
    ? m.errors
    : [],

  stats: m.stats || {},

  syncedAt: Date.now(),

};

log(
  'LMS courses:',
  j.lmsResult.courses.length
);

log(
  'LMS assignments:',
  j.lmsResult.assignments.length
);

log(
  'LMS calendar events:',
  j.lmsResult.events.length
);

log(
  'LMS extraction partial:',
  j.lmsResult.partial
);

        j.stage = 'lmsReturning';

        status(
          'LMS connected successfully.'
        );

        deadline(
          AUTH_TIMEOUT,
          'Could not restore Amizone page.'
        );

        try {

          returnToAmizone(web);

        } catch {

          finish(
            'error',
            'Could not restore Amizone session.'
          );

        }

        break;

      }

      // ================================================
      // LMS AUTHENTICATION ERROR
      // ================================================

      case 'lmsError': {

        if (j.mode !== 'lms') {
          return;
        }

        finish(
          'error',
          m.message ||
          'LMS connection failed.'
        );

        break;

      }

      // ================================================
      // MANUAL VERIFICATION
      // ================================================

      case 'challenge': {

        waitForUser();

        break;

      }

      // ================================================
      // LOGIN READY
      // ================================================

      case 'loginReady': {

        j.loginSeen = true;

        status('Signing in…');

        break;

      }

      // ================================================
      // LOGIN SUBMITTED
      // ================================================

      case 'submitted': {

        j.stage = 'submitted';

        setVisible(true);

        status('Completing sign-in…');

        deadline(
          AUTH_TIMEOUT,
          'Sign-in did not complete.'
        );

        break;

      }

      // ================================================
      // GENERAL STATUS
      // ================================================

      case 'status': {

        if (
          typeof m.message === 'string'
        ) {

          status(m.message);

        }

        break;

      }

      // ================================================
      // PARTIAL ATTENDANCE DATA
      // ================================================

      case 'courses': {

        if (
          j.mode === 'lms' ||
          j.stage !== 'fetching'
        ) {
          return;
        }

        if (!Array.isArray(m.courses)) {
          return;
        }

        callbacks.current.onCourses?.(
          m.courses
        );

        status('Loading daily records…');

        break;

      }

      // ================================================
      // COMPLETED ATTENDANCE DATA
      // ================================================

      case 'done': {

        if (
          j.mode === 'lms' ||
          j.stage !== 'fetching'
        ) {
          return;
        }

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

          studentName:
            m.studentName || '',

        });

        break;

      }

      // ================================================
      // AUTHENTICATION RECOVERY
      // ================================================

      case 'auth': {

        sessionOwner.current = null;

        if (j.authRecoveries >= 1) {

          finish(
            'error',
            'Amizone session expired. Please retry.'
          );

          return;

        }

        j.authRecoveries++;

        j.stage = 'connecting';

        j.token = ++sequence.current;

        j.lmsResult = null;

        status(
          'Restoring Amizone session…'
        );

        deadline(
          AUTH_TIMEOUT,
          'Session recovery timed out.'
        );

        setVisible(true);

        web.current?.injectJavaScript(

          'window.location.href = ' +
          JSON.stringify(SITE) +
          '; true;'

        );

        break;

      }

      // ================================================
      // GENERAL ERROR
      // ================================================

      case 'error': {

        finish(
          'error',
          m.message ||
          'Synchronization failed.'
        );

        break;

      }

      default:
        break;

    }

  }

  // ====================================================
  // NATIVE WEBKIT RECOVERY
  // ====================================================

  function recoverBrowser(browserId) {

    if (
      browserGeneration.current !== browserId
    ) {
      return;
    }

    const j = job.current;

    log('Native browser process terminated');

    sessionOwner.current = null;

    // Browser terminated while idle.

    if (!j) {

      destroyBrowser();

      return;

    }

    // Only attempt automatic recovery once.

    if (j.browserRecoveries >= 1) {

      finish(
        'error',
        'Browser stopped responding. Please retry.'
      );

      return;

    }

    j.browserRecoveries++;

    j.token = ++sequence.current;

    j.stage = 'connecting';

    j.lmsResult = null;

    if (j.fresh) {

      j.loginSeen = false;

      j.logoutStarted = false;

    }

    clearDeadline();

    status('Recovering Amizone browser…');

    createBrowser(false);

    deadline(
      AUTH_TIMEOUT,
      'Browser recovery timed out.'
    );

  }

  // ====================================================
  // MANUAL PAGE RELOAD
  // ====================================================

  function reloadPage() {

    const j = job.current;

    if (!j) return;

    j.token = ++sequence.current;

    j.stage = 'connecting';

    j.lmsResult = null;

    if (j.fresh) {

      j.loginSeen = false;

      j.logoutStarted = false;

    }

    status('Reloading Amizone…');

    createBrowser(true);

    deadline(
      AUTH_TIMEOUT,
      'Could not reload Amizone.'
    );

  }

  // ====================================================
  // WEBVIEW INTERFACE
  // ====================================================

  if (!mounted) return null;

  return (

    <View

      pointerEvents={
        visible ? 'auto' : 'none'
      }

      style={[
        s.container,

        visible
          ? s.sheetWrap
          : s.hidden,
      ]}

    >

      {/* SIGN-IN HEADER */}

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
          Nova will remember the authenticated session.

        </Text>

        <View style={s.actions}>

          <Pressable onPress={reloadPage}>

            <Text style={s.actionText}>

              Reload

            </Text>

          </Pressable>

          <Pressable

            onPress={() =>

              finish(
                'error',
                'Sign-in cancelled.'
              )

            }

          >

            <Text style={s.cancelText}>

              Cancel

            </Text>

          </Pressable>

        </View>

      </View>

      {/* PERSISTENT WEBVIEW */}

      <WebView

        ref={web}

        key={`browser-${generation}`}

        source={SOURCE}

        onLoadStart={() => {

          log('Browser loading');

        }}

        onLoadEnd={event =>

          onLoadEnd(
            event,
            generation
          )

        }

        onMessage={event =>

          onMessage(
            event,
            generation
          )

        }

        onContentProcessDidTerminate={() =>

          recoverBrowser(generation)

        }

        onRenderProcessGone={() =>

          recoverBrowser(generation)

        }

        onError={({ nativeEvent }) => {

          if (
            browserGeneration.current !== generation
          ) {
            return;
          }

          // Ignore cancelled navigation errors.

          if (nativeEvent.code === -999) {
            return;
          }

          log(
            'Browser error:',
            nativeEvent.code
          );

          if (!job.current) {

            destroyBrowser();

            return;

          }

          finish(

            'error',

            job.current.mode === 'lms'
              ? 'Could not reach LMS.'
              : 'Could not reach Amizone.'

          );

        }}

        onHttpError={({ nativeEvent }) => {

          if (
            browserGeneration.current !== generation
          ) {
            return;
          }

          if (!job.current) return;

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

// ======================================================
// STYLES
// ======================================================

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
