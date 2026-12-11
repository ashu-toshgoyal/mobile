
export const LMS_ORIGIN =
  'https://alms06.amizone.net';

export const LMS_BASE = '/moodle_26odd';

// ======================================================
// AMIZONE TO LMS — SSO AUTHENTICATION
// ======================================================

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

    var form = Array.from(document.forms)
      .find(function(f) {

        var url = new URL(f.action, location.href);

        return (
          url.origin === ${JSON.stringify(LMS_ORIGIN)} &&
          url.pathname === ${JSON.stringify(
            LMS_BASE + '/submit.php'
          )} &&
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

// ======================================================
// LMS AUTHENTICATION AND EXTRACTION ENGINE
// ======================================================

export const lmsCheckScript = (token) => `
(function () {

  var ORIGIN = ${JSON.stringify(LMS_ORIGIN)};

  var BASE = ${JSON.stringify(LMS_BASE)};

  var TOKEN = ${JSON.stringify(token)};

  if (location.origin !== ORIGIN) {
    return;
  }

  if (!location.pathname.startsWith(BASE + '/')) {
    return;
  }

  function send(message) {

    message.token = TOKEN;

    window.ReactNativeWebView.postMessage(
      JSON.stringify(message)
    );

  }

  function status(message) {

    send({
      type: 'lmsStatus',
      message: message
    });

  }

  // ====================================================
  // SESSION VALIDATION
  // ====================================================

  if (
    document.querySelector('input[type="password"]') ||
    location.pathname.includes('/login/')
  ) {

    send({
      type: 'lmsError',
      message: 'LMS authentication required.'
    });

    return;
  }

  if (
    location.pathname !== BASE + '/my/courses.php'
  ) {

    status('Waiting for LMS dashboard…');

    return;
  }

  if (window.__novaLMS === TOKEN) {
    return;
  }

  window.__novaLMS = TOKEN;

  // ====================================================
  // HELPERS
  // ====================================================

  function text(element) {

    return String(
      element?.innerText ||
      element?.textContent ||
      ''
    ).trim();

  }

  function clean(value) {

    var doc = new DOMParser().parseFromString(
      String(value || ''),
      'text/html'
    );

    return String(
      doc.body.textContent || ''
    ).trim();

  }

  function sleep(ms) {

    return new Promise(function(resolve) {
      setTimeout(resolve, ms);
    });

  }

  function safeURL(value) {

    try {

      var url = new URL(value, ORIGIN);

      if (
        url.origin !== ORIGIN ||
        !url.pathname.startsWith(BASE + '/')
      ) {
        return null;
      }

      return url;

    } catch {

      return null;

    }

  }

  // ====================================================
  // AUTHENTICATED HTML REQUESTS
  // ====================================================

  async function getHTML(value) {

    var url = safeURL(value);

    if (!url) {
      throw new Error('Invalid LMS URL');
    }

    var controller = new AbortController();

    var timer = setTimeout(function() {
      controller.abort();
    }, 15000);

    try {

      var response = await fetch(url.href, {

        credentials: 'same-origin',

        cache: 'no-store',

        signal: controller.signal

      });

      if (!response.ok) {

        var error = new Error(
          'LMS HTTP ' + response.status
        );

        error.stop = [
          401, 403, 429
        ].includes(response.status);

        throw error;

      }

      if (!safeURL(response.url)) {

        var error = new Error(
          'Unexpected LMS redirect'
        );

        error.stop = true;

        throw error;

      }

      var html = await response.text();

      var doc = new DOMParser().parseFromString(
        html,
        'text/html'
      );

      if (
        doc.querySelector('input[type="password"]') ||
        response.url.includes('/login/')
      ) {

        var error = new Error(
          'LMS session expired'
        );

        error.stop = true;

        throw error;

      }

      return doc;

    } finally {

      clearTimeout(timer);

    }

  }

  // ====================================================
  // MOODLE NATIVE AJAX CLIENT
  // ====================================================

  function getAjaxModule() {

    return new Promise(function(resolve, reject) {

      var timer = setTimeout(function() {

        reject(
          new Error('Moodle AJAX module unavailable')
        );

      }, 15000);

      try {

        if (typeof window.require !== 'function') {

          clearTimeout(timer);

          reject(
            new Error('Moodle loader unavailable')
          );

          return;
        }

        window.require(

          ['core/ajax'],

          function(Ajax) {

            clearTimeout(timer);

            resolve(Ajax);

          },

          function() {

            clearTimeout(timer);

            reject(
              new Error('Could not load Moodle AJAX')
            );

          }

        );

      } catch (e) {

        clearTimeout(timer);

        reject(e);

      }

    });

  }

  async function callMoodle(method, args) {

    var Ajax = await getAjaxModule();

    return new Promise(function(resolve, reject) {

      var timer = setTimeout(function() {

        reject(
          new Error('Moodle request timed out')
        );

      }, 20000);

      try {

        Ajax.call([{

          methodname: method,

          args: args

        }])[0].then(

          function(data) {

            clearTimeout(timer);

            resolve(data);

          },

          function() {

            clearTimeout(timer);

            reject(
              new Error('Moodle request failed')
            );

          }

        );

      } catch (e) {

        clearTimeout(timer);

        reject(e);

      }

    });

  }

  // ====================================================
  // FETCH ENROLLED COURSES
  // ====================================================

  async function fetchCourses() {

    status('Fetching enrolled courses…');

    var data = await callMoodle(

      'core_course_get_enrolled_courses_by_timeline_classification',

      {

        offset: 0,

        limit: 0,

        classification: 'all',

        sort: 'shortname',

        customfieldname: '',

        customfieldvalue: '',

        requiredfields: [

          'id',

          'fullname',

          'shortname',

          'showcoursecategory',

          'showshortname',

          'visible',

          'enddate'

        ]

      }

    );

    if (!Array.isArray(data?.courses)) {

      throw new Error(
        'Invalid LMS courses response'
      );

    }

    var seen = new Set();

    return data.courses

      .filter(function(course) {

        if (
          !course.id ||
          course.visible === false ||
          course.hidden === true ||
          seen.has(course.id)
        ) {
          return false;
        }

        var url = safeURL(course.viewurl);

        if (!url) return false;

        seen.add(course.id);

        return true;

      })

      .map(function(course) {

        return {

          id: Number(course.id),

          name: clean(course.fullname),

          shortname: clean(course.shortname),

          url: safeURL(course.viewurl).href,

          progress: course.hasprogress
            ? Number(course.progress || 0)
            : null,

          category: clean(course.coursecategory),

          startDate: course.startdate
            ? course.startdate * 1000
            : null,

          endDate: course.enddate
            ? course.enddate * 1000
            : null

        };

      });

  }

  // ====================================================
  // DISCOVER ASSIGNMENTS IN EACH COURSE
  // ====================================================

  async function fetchCourseAssignments(course) {

    var doc = await getHTML(course.url);

    var found = new Map();

    Array.from(
      doc.querySelectorAll('a[href]')
    ).forEach(function(anchor) {

      var url = safeURL(
        anchor.getAttribute('href')
      );

      if (!url) return;

      if (
        url.pathname !==
        BASE + '/mod/assign/view.php'
      ) {
        return;
      }

      var id = url.searchParams.get('id');

      if (!id || !/^\\d+$/.test(id)) {
        return;
      }

      var name = text(anchor);

      var existing = found.get(id);

      if (existing && existing.name) {
        return;
      }

      found.set(id, {

        id: id,

        name: name,

        courseId: course.id,

        courseName: course.name,

        courseCode: course.shortname,

        url: ORIGIN + BASE +
          '/mod/assign/view.php?id=' +
          encodeURIComponent(id)

      });

    });

    return Array.from(found.values());

  }

  // ====================================================
  // ASSIGNMENT DATE EXTRACTION
  // ====================================================

  function extractDates(doc) {

    var dateText = Array.from(
      doc.querySelectorAll('.activity-dates')
    ).map(text).join('\\n');

    var opened = dateText.match(
      /Opened:\\s*(.*?)(?=\\s*Due:|$)/i
    );

    var due = dateText.match(
      /Due:\\s*([^\\n]+)/i
    );

    return {

      openedText: opened
        ? opened[1].trim()
        : '',

      dueText: due
        ? due[1].trim()
        : ''

    };

  }

  // ====================================================
  // ASSIGNMENT SUBMISSION STATUS
  // ====================================================

  function submissionInfo(doc) {

    var result = {};

    Array.from(
      doc.querySelectorAll('table tr')
    ).forEach(function(row) {

      var label = text(
        row.querySelector('th')
      ).toLowerCase();

      var value = text(
        row.querySelector('td')
      );

      if (label && value) {

        result[label] = value;

      }

    });

    return result;

  }

  function classifySubmission(value) {

    var status = String(
      value || ''
    ).toLowerCase();

    if (
      status.includes('submitted for grading') ||
      status === 'submitted'
    ) {
      return 'submitted';
    }

    if (status.includes('draft')) {
      return 'draft';
    }

    if (
      status.includes('not submitted') ||
      status.includes('no submission') ||
      status.includes('nothing submitted')
    ) {
      return 'pending';
    }

    return 'unknown';

  }

  // ====================================================
  // FETCH INDIVIDUAL ASSIGNMENT DETAILS
  // ====================================================

  async function fetchAssignment(assignment) {

    var doc = await getHTML(assignment.url);

    var info = submissionInfo(doc);

    var dates = extractDates(doc);

    var intro = doc.querySelector('#intro');

    var files = [];

    if (intro) {

      Array.from(
        intro.querySelectorAll('a[href]')
      ).forEach(function(anchor) {

        var url = safeURL(
          anchor.getAttribute('href')
        );

        if (
          !url ||
          !url.pathname.includes('/pluginfile.php')
        ) {
          return;
        }

        files.push({

          name: text(anchor) || 'Attachment',

          available: true

        });

      });

    }

    var submission =
      info['submission status'] || '';

    return {

      ...assignment,

      name:
        text(doc.querySelector('h1')) ||
        assignment.name ||
        'Assignment',

      description: text(intro),

      openedText: dates.openedText,

      dueText: dates.dueText,

      submissionStatus: submission,

      gradingStatus:
        info['grading status'] || '',

      timeRemaining:
        info['time remaining'] || '',

      lastModified:
        info['last modified'] || '',

      status: classifySubmission(submission),

      files: files,

      detailsLoaded: true

    };

  }

  // ====================================================
  // CALENDAR EVENTS
  // ====================================================

  async function fetchCalendar() {

    status('Fetching academic deadlines…');

    var now = Math.floor(Date.now() / 1000);

    var result = await callMoodle(

      'core_calendar_get_action_events_by_timesort',

      {

        limitnum: 100,

        timesortfrom: now - 30 * 86400,

        timesortto: now + 90 * 86400,

        limittononsuspendedevents: true

      }

    );

    if (!Array.isArray(result?.events)) {

      throw new Error(
        'Invalid LMS calendar response'
      );

    }

    return result.events.map(function(event) {

      return {

        id: event.id,

        name: clean(event.name),

        type: event.modulename || '',

        courseId: event.course?.id || null,

        courseName: clean(
          event.course?.fullname
        ),

        timeSort: event.timesort
          ? event.timesort * 1000
          : null,

        eventType: event.eventtype || '',

        actionable:
          event.action?.actionable === true

      };

    });

  }

  // ====================================================
  // MAIN EXTRACTION ENGINE
  // ====================================================

  async function run() {

    var courses = await fetchCourses();

    var assignments = [];

    var events = [];

    var errors = [];

    var seen = new Set();

    // Limit each initial sync to a manageable size.
    // Additional records can be loaded later.

    var selectedCourses = courses.slice(0, 30);

    var started = Date.now();

    // ==================================================
    // DISCOVER ASSIGNMENTS
    // ==================================================

    for (
      var i = 0;
      i < selectedCourses.length;
      i++
    ) {

      if (Date.now() - started > 90000) {

        errors.push(
          'Course discovery reached its time limit.'
        );

        break;

      }

      var course = selectedCourses[i];

      status(

        'Checking subjects ' +

        (i + 1) +

        '/' +

        selectedCourses.length +

        '…'

      );

      try {

        var list =
          await fetchCourseAssignments(course);

        list.forEach(function(assignment) {

          if (seen.has(assignment.id)) {
            return;
          }

          seen.add(assignment.id);

          assignments.push({

            ...assignment,

            status: 'unknown',

            detailsLoaded: false

          });

        });

      } catch (e) {

        if (e.stop) throw e;

        errors.push(
          'Could not load course ' + course.id
        );

      }

      await sleep(150);

    }

    // ==================================================
    // LOAD ASSIGNMENT DETAILS
    // ==================================================

    var limit = Math.min(
      assignments.length,
      40
    );

    var loaded = 0;

    for (var j = 0; j < limit; j++) {

      if (Date.now() - started > 120000) {

        errors.push(
          'Assignment details reached their time limit.'
        );

        break;

      }

      status(

        'Loading assignments ' +

        (j + 1) +

        '/' +

        limit +

        '…'

      );

      try {

        assignments[j] =
          await fetchAssignment(assignments[j]);

        loaded++;

      } catch (e) {

        if (e.stop) throw e;

        errors.push(
          'Could not load assignment ' +
          assignments[j].id
        );

      }

      await sleep(150);

    }

    // ==================================================
    // FETCH CALENDAR
    // ==================================================

    var calendarLoaded = false;

    try {

      events = await fetchCalendar();

      calendarLoaded = true;

    } catch {

      errors.push(
        'Calendar could not be loaded.'
      );

    }

    var partial =

      errors.length > 0 ||

      courses.length > selectedCourses.length ||

      loaded < assignments.length;

    // ==================================================
    // RETURN DATA TO REACT NATIVE
    // ==================================================

    send({

      type: 'lmsReady',

      authenticated: true,

      title: document.title,

      path: location.pathname,

      courses: courses,

      assignments: assignments,

      events: events,

      calendarLoaded: calendarLoaded,

      partial: partial,

      errors: errors,

      stats: {

        courses: courses.length,

        assignments: assignments.length,

        detailsLoaded: loaded,

        submitted: assignments.filter(function(a) {

          return a.status === 'submitted';

        }).length,

        pending: assignments.filter(function(a) {

          return a.status === 'pending';

        }).length,

        unknown: assignments.filter(function(a) {

          return a.status === 'unknown';

        }).length

      }

    });

  }

  // ====================================================
  // EXECUTE
  // ====================================================

  run()

    .catch(function(e) {

      send({

        type: 'lmsError',

        message:
          e.message || 'LMS extraction failed.'

      });

    })

    .finally(function() {

      if (window.__novaLMS === TOKEN) {

        window.__novaLMS = null;

      }

    });

})();
true;
`;
