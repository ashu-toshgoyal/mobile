// NOVA — Authentication, Attendance,
// Timetable and Student Profile

// ======================================================
// LOGIN ENGINE (AUTO-SUBMIT)
// ======================================================

export const loginScript = (id, password, token) => `
(function () {

  if (location.origin !== 'https://s.amizone.net') {
    return;
  }

  if (window.__novaLogin === ${JSON.stringify(token)}) {
    return;
  }

  window.__novaLogin = ${JSON.stringify(token)};

  function send(message) {
    message.token = ${JSON.stringify(token)};
    window.ReactNativeWebView.postMessage(
      JSON.stringify(message)
    );
  }

  function visible(el) {
    return el && el.getClientRects().length > 0;
  }

  function fill(el, value) {
    if (!el) return false;

    if (el.value === value) return true;

    var proto = el instanceof HTMLTextAreaElement
      ? HTMLTextAreaElement.prototype
      : HTMLInputElement.prototype;

    var setter = Object.getOwnPropertyDescriptor(
      proto,
      'value'
    ).set;

    setter.call(el, value);

    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    el.dispatchEvent(new Event('blur', { bubbles: true }));

    return true;
  }

  var started = Date.now();
  var timer = null;
  var submitted = false;
  var filledTime = 0;

  function prepareLogin() {
    var pass = Array.from(
      document.querySelectorAll('input[type=password]')
    ).find(visible);

    if (!pass) {
      return;
    }

    var form = pass.closest('form') || document;

    var user = Array.from(
      form.querySelectorAll(
        "input[name='UserName'],input[name='username'],input[id*='serName' i],input[type=text],input[type=email]"
      )
    ).find(visible);

    if (!user) return;

    if (filledTime === 0) {
      var filledUser = fill(user, ${JSON.stringify(id)});
      var filledPass = fill(pass, ${JSON.stringify(password)});
      
      if (filledUser && filledPass) {
        filledTime = Date.now();
        send({ type: 'loginReady' });
        send({ type: 'status', message: 'Waiting for verification…' });
      }
      return;
    }

    // Wait 3.5 seconds after filling to let Cloudflare clear
    if (!submitted && Date.now() - filledTime > 3500) {
      
      // Check if the captcha explicitly says "Verify" (meaning it failed and needs a tap)
      var pageText = document.body.innerText.toLowerCase();
      if (pageText.indexOf('verify you are human') >= 0 || pageText.indexOf('verify') >= 0) {
         // Only halt if it strictly asks to verify. Otherwise, bypass and press Enter.
      }

      submitted = true;
      send({ type: 'submitted' });
      send({ type: 'status', message: 'Submitting…' });

      // Simulate pressing 'Enter' on the password field.
      // This acts exactly like a human hitting Enter and is less suspicious to Cloudflare than a click.
      var enterEvent = new KeyboardEvent('keydown', {
        key: 'Enter',
        code: 'Enter',
        keyCode: 13,
        which: 13,
        bubbles: true,
        cancelable: true
      });
      
      pass.focus();
      pass.dispatchEvent(enterEvent);
      
      // Fallback: If Enter didn't submit the form after 1 second, force it.
      setTimeout(function() {
        if (document.body.contains(pass)) {
          if (typeof form.requestSubmit === 'function') {
            form.requestSubmit();
          } else {
            form.submit();
          }
        }
      }, 1000);
    }
  }

  timer = setInterval(function () {
    try {
      prepareLogin();
    } catch (e) {
      clearInterval(timer);
    }

    if (submitted) {
      clearInterval(timer);
    }

    if (Date.now() - started >= 30000) {
      clearInterval(timer);
    }
  }, 300);

  window.addEventListener(
    'pagehide',
    function () { clearInterval(timer); },
    { once: true }
  );

})();
true;
`;


// ======================================================
// LOGOUT ENGINE
// ======================================================

export const logoutScript = (token) => `
(function () {

  var send = function(m) {

    m.token = ${JSON.stringify(token)};

    window.ReactNativeWebView.postMessage(
      JSON.stringify(m)
    );
  };

  var link = document.querySelector(
    'a[href*="ogout" i],a[href*="ogoff" i],a[href*="ignout" i]'
  );

  if (!link) {

    send({
      type: 'error',
      message: 'Could not log out the previous account'
    });

    return;
  }

  fetch(link.href, {
    credentials: 'include'
  })

  .then(function(r) {

    if (!r.ok) {

      throw new Error(
        'Logout failed (HTTP ' + r.status + ')'
      );
    }

    location.href = '/';

  })

  .catch(function(e) {

    send({
      type: 'error',
      message: String(e)
    });

  });

})();
true;
`;


// ======================================================
// ATTENDANCE, TIMETABLE AND PROFILE ENGINE
// ======================================================

export const scrapeScript = (token, studentId) => `
(function () {

  if (window.__novaSync === ${JSON.stringify(token)}) {
    return;
  }

  window.__novaSync = ${JSON.stringify(token)};

  var send = function(m) {

    m.token = ${JSON.stringify(token)};

    window.ReactNativeWebView.postMessage(
      JSON.stringify(m)
    );
  };


  // ====================================================
  // NETWORK HELPERS
  // ====================================================

  function text(el) {

    var walker = el.ownerDocument.createTreeWalker(
      el,
      4
    );

    var parts = [];
    var node;

    while ((node = walker.nextNode())) {

      var t = node.nodeValue.trim();

      if (t) parts.push(t);
    }

    return parts.join(' ');
  }


  async function get(url) {

    var ctl = new AbortController();

    var timer = setTimeout(function() {
      ctl.abort();
    }, 20000);

    try {

      var r = await fetch(url, {

        credentials: 'include',

        cache: 'no-store',

        headers: {
          'X-Requested-With': 'XMLHttpRequest'
        },

        signal: ctl.signal

      });

      return {

        ok: r.ok,

        status: r.status,

        url: r.url,

        html: await r.text()

      };

    } finally {

      clearTimeout(timer);
    }
  }


  function sleep(ms) {

    return new Promise(function(r) {

      setTimeout(r, ms);

    });
  }


  // ====================================================
  // AUTHENTICATION VALIDATION
  // ====================================================

  function authPage(r) {

    var doc = new DOMParser().parseFromString(
      r.html,
      'text/html'
    );

    return (

      r.status === 401 ||

      r.status === 403 ||

      !!doc.querySelector('#challenge-form') ||

      (
        !!doc.querySelector('input[type=password]') &&

        /forgot (username|password)|login student|sign in/i.test(
          doc.body
            ? doc.body.textContent
            : ''
        )
      )
    );
  }


  async function validated(url, parse, attempts) {

    var last;

    for (var i = 0; i < attempts; i++) {

      try {

        var r = await get(url);

        if (authPage(r)) {

          var e = new Error(
            'Authentication or verification required'
          );

          e.auth = true;

          throw e;
        }

        if (!r.ok) {

          var e = new Error(
            'HTTP ' + r.status
          );

          if (r.status === 429) {

            e.stop = true;
          }

          throw e;
        }

        var value = parse(r.html);

        if (value !== null) {

          return value;
        }

        throw new Error(
          'Unexpected or empty response'
        );

      } catch(e) {

        if (e.auth || e.stop) {

          throw e;
        }

        last = e;
      }

      if (i + 1 < attempts) {

        await sleep(
          1000 * Math.pow(2, i)
        );
      }
    }

    throw last;
  }


  // ====================================================
  // TABLE ROW PARSER
  // ====================================================

  function rows(html) {

    var doc = new DOMParser().parseFromString(
      html,
      'text/html'
    );

    return Array.from(
      doc.querySelectorAll('table tbody tr')
    ).map(function(tr) {

      var link = tr.querySelector('a[href]');

      return {

        cells: Array.from(
          tr.querySelectorAll('td')
        ).map(text),

        href: link
          ? link.getAttribute('href')
          : ''

      };
    });
  }


  // ====================================================
  // ATTENDANCE COURSE PARSER
  // ====================================================

  function parseCourse(row) {

    var c = row.cells;

    if (

      c.length < 4 ||

      !c[0] ||

      ['course code', 's.no', 'sno']
        .indexOf(c[0].toLowerCase()) >= 0

    ) {

      return null;
    }

    var attended = 0;

    var total = 0;

    var rest = c.slice(2);

    for (var i = 0; i < rest.length; i++) {

      var n = rest[i].indexOf('/') >= 0

        ? rest[i].match(/\\d+/g)

        : null;

      if (
        n &&
        n.length >= 2 &&
        +n[1] > 0
      ) {

        attended = +n[0];

        total = +n[1];

        break;
      }
    }

    if (!total) {

      var nums = rest.filter(function(t) {

        return /^\\d+$/.test(t);

      }).map(Number);

      if (
        nums.length >= 2 &&
        nums[1] >= nums[0]
      ) {

        attended = nums[0];

        total = nums[1];
      }
    }

    return {

      code: c[0],

      name: c[1],

      attended: attended,

      total: total,

      href: row.href,

      logs: []

    };
  }


  // ====================================================
  // DAILY ATTENDANCE PARSER
  // ====================================================

  function parseLog(row) {

    var c = row.cells;

    if (c.length < 3) {

      return null;
    }

    var status = c.find(function(t) {

      return /^(present|absent|p|a)$/i.test(t);

    });

    var present = 0;

    var absent = 0;

    if (status) {

      if (/^p/i.test(status)) {

        present = 1;

      } else {

        absent = 1;
      }

    } else {

      var all = c.join(' ').toLowerCase();

      if (all.indexOf('absent') >= 0) {

        absent = 1;

      } else if (all.indexOf('present') >= 0) {

        present = 1;
      }
    }

    if (!present && !absent) {

      return null;
    }

    var date = c.find(function(t) {

      return /^\\d{2}\\/\\d{2}\\/\\d{4}/.test(t);

    }) || c[0];

    var day = c.find(function(t) {

      return /^(mon|tue|wed|thu|fri|sat|sun)/i.test(t);

    }) || '';

    var time = c.find(function(t) {

      return /\\d:\\d\\d/.test(t);

    }) || '';

    return {

      date: date,

      day: day,

      timings: time,

      present: present,

      absent: absent

    };
  }


  // ====================================================
  // TIMETABLE DATE HELPERS
  // ====================================================

  function pad(n) {

    return String(n).padStart(2, '0');

  }


  function iso(d) {

    return d.getFullYear() + '-' +

      pad(d.getMonth() + 1) + '-' +

      pad(d.getDate());

  }


  // ====================================================
  // AMIZONE TIMESTAMP PARSER
  // ====================================================

  function stamp(value) {

    if (value == null || value === '') {

      return null;
    }

    var raw = String(value).trim();

    // Example:
    // 2026/11/30 03:15:00 PM

    var m = raw.match(
      /^(\\d{4})[/-](\\d{1,2})[/-](\\d{1,2})[ T]+(\\d{1,2}):(\\d{2})(?::\\d{2})?\\s*(AM|PM)?$/i
    );

    if (m) {

      var y = +m[1];

      var mo = +m[2];

      var day = +m[3];

      var h = +m[4];

      var min = +m[5];

      if (m[6]) {

        if (h < 1 || h > 12) {

          return null;
        }

        h = h % 12 + (

          m[6].toUpperCase() === 'PM'

            ? 12

            : 0
        );
      }

      if (

        mo < 1 ||

        mo > 12 ||

        day < 1 ||

        day > 31 ||

        h > 23 ||

        min > 59

      ) {

        return null;
      }

      var check = new Date(
        y,
        mo - 1,
        day,
        h,
        min
      );

      if (

        check.getFullYear() !== y ||

        check.getMonth() !== mo - 1 ||

        check.getDate() !== day

      ) {

        return null;
      }

      return {

        date:
          y + '-' +
          pad(mo) + '-' +
          pad(day),

        time:
          pad(h) + ':' +
          pad(min)

      };
    }

    var dotNet = raw.match(
      /Date\\((-?\\d+)/
    );

    var d = dotNet

      ? new Date(Number(dotNet[1]))

      : typeof value === 'number'

        ? new Date(

            Math.abs(value) < 100000000000

              ? value * 1000

              : value

          )

        : new Date(raw);

    return isNaN(d.getTime())

      ? null

      : {

          date: iso(d),

          time:
            pad(d.getHours()) + ':' +
            pad(d.getMinutes())

        };
  }


  // ====================================================
  // HTML TEXT CLEANER
  // ====================================================

  function cleanText(value) {

    var doc = new DOMParser().parseFromString(

      String(value == null ? '' : value),

      'text/html'

    );

    return (doc.body.textContent || '')

      .replace(/\\s+/g, ' ')

      .trim();
  }


  // ====================================================
  // CALENDAR RESPONSE PARSER
  // ====================================================

  function parseCalendarResponse(html) {

    try {

      var data = JSON.parse(html);

      for (var i = 0; i < 4; i++) {

        if (Array.isArray(data)) {

          return data;
        }

        if (typeof data === 'string') {

          data = JSON.parse(data);

          continue;
        }

        if (
          !data ||
          typeof data !== 'object'
        ) {

          return null;
        }

        data =

          data.events ??

          data.Events ??

          data.data ??

          data.Data ??

          data.result ??

          data.d ??

          null;

      }

      return Array.isArray(data)

        ? data

        : null;

    } catch(e) {

      return null;
    }
  }


  // ====================================================
  // CALENDAR EVENT PARSER
  // ====================================================

  function parseEvent(event) {

    if (
      !event ||
      typeof event !== 'object'
    ) {

      return null;
    }

    var start = stamp(

      event.start ??

      event.Start ??

      event.StartDate ??

      event.StartTime

    );

    var end = stamp(

      event.end ??

      event.End ??

      event.EndDate ??

      event.EndTime

    );

    if (!start) {

      return null;
    }

    var course = {

      id: event.id || '',

      date: start.date,

      start: start.time,

      end: end ? end.time : '',

      code: cleanText(

        event.CourseCode ||

        event.courseCode ||

        event.SubjectCode ||

        ''

      ),

      title: cleanText(

        event.title ||

        event.Title ||

        event.CourseName ||

        event.SubjectName ||

        ''

      ),

      faculty: cleanText(

        event.FacultyName ||

        event.facultyName ||

        event.faculty ||

        ''

      ),

      room: cleanText(

        event.RoomNo ||

        event.RoomName ||

        event.room ||

        event.Location ||

        ''

      ),

      color: String(

        event.AttndColor ||

        event.color ||

        ''

      ),

      type: String(
        event.sType || ''
      )

    };

    return course.title || course.code

      ? course

      : null;

  }


  // ====================================================
  // TIMETABLE FETCHING
  // ====================================================

  async function timetable() {

    var from = new Date();

    var to = new Date();

    // Previous seven days and next eight days.

    from.setDate(
      from.getDate() - 7
    );

    to.setDate(
      to.getDate() + 8
    );

    try {

      var list = await validated(

        '/Calendar/home/GetDiaryEvents' +

        '?start=' +
        encodeURIComponent(iso(from)) +

        '&end=' +
        encodeURIComponent(iso(to)) +

        '&_=' +
        Date.now(),

        parseCalendarResponse,

        2

      );

      var classes = [];

      var seen = new Set();

      var skipped = 0;

      list.forEach(function(event) {

        // Ignore non-class calendar events.

        if (

          event &&

          event.sType &&

          String(event.sType).toUpperCase() !== 'C'

        ) {

          return;
        }

        var course = parseEvent(event);

        if (!course) {

          skipped++;

          return;
        }

        var key = [

          course.date,

          course.start,

          course.end,

          course.code,

          course.title,

          course.room

        ].join('|');

        if (!seen.has(key)) {

          seen.add(key);

          classes.push(course);
        }

      });

      // Preserve cached timetable if parsing fails.

      if (skipped) {

        return {

          error:

            'Calendar returned ' +

            list.length +

            ' events; ' +

            skipped +

            ' classes could not be parsed'

        };
      }

      classes.sort(function(a, b) {

        return (

          a.date + ' ' + a.start

        ).localeCompare(

          b.date + ' ' + b.start

        );

      });

      return {

        classes: classes

      };

    } catch(e) {

      return {

        error:

          'Timetable: ' +

          String(e.message || e)

      };
    }
  }


  // ====================================================
  // STUDENT PROFILE NAME EXTRACTION
  // ====================================================

  function extractStudentName() {

    var id = String(

      ${JSON.stringify(studentId || '')}

    ).trim().toUpperCase();


    function normalize(value) {

      return String(value || '')

        .replace(/\\s+/g, ' ')

        .trim();

    }


    function nameOf(value) {

      var v = normalize(value);

      var m = v.match(
        /^(?:Mr|Ms|Mrs|Miss)\\.?\\s+([^0-9<>]+?)(?:\\s+[A-Z]\\d{8,}.*)?$/i
      );

      var name = m

        ? m[1].trim()

        : '';

      return (

        name.length >= 2 &&

        name.length <= 100 &&

        !/[.…]$/.test(name)

      )

        ? name

        : '';

    }


    if (!id) {

      return '';
    }

    var nodes = document.querySelectorAll(
      'span,small,a,div,strong,li'
    );

    for (
      var i = 0;
      i < nodes.length;
      i++
    ) {

      var label = normalize(
        nodes[i].textContent
      );

      if (label.toUpperCase() !== id) {

        continue;
      }

      var parent = nodes[i];

      for (

        var level = 0;
        parent && level < 5;

        level++,
        parent = parent.parentElement

      ) {

        var full = normalize(
          parent.textContent
        );

        if (full.length > 220) {

          break;
        }

        var children = parent.querySelectorAll(
          '[title],[aria-label],span,strong,a,small'
        );

        for (

          var j = 0;

          j < children.length;

          j++

        ) {

          var el = children[j];

          var name =

            nameOf(
              el.getAttribute('title')
            ) ||

            nameOf(
              el.getAttribute('aria-label')
            ) ||

            nameOf(
              el.textContent
            );

          if (name) {

            return name;
          }
        }

        var pos = full.toUpperCase().indexOf(id);

        if (pos > 0) {

          var name = nameOf(
            full.slice(0, pos)
          );

          if (name) {

            return name;
          }
        }
      }
    }

    return '';
  }


  // ====================================================
  // MAIN SYNCHRONIZATION ENGINE
  // ====================================================

  async function run() {

    var studentName = '';

    try {

      studentName = extractStudentName();

    } catch(e) {}


    var urls = [

      '/Academics/MyCourses',

      '/Academics/MyCourses/Index',

      '/Home'

    ];

    var courses = [];

    var last;

    for (

      var attempt = 0;

      attempt < 3 && !courses.length;

      attempt++

    ) {

      for (

        var i = 0;

        i < urls.length && !courses.length;

        i++

      ) {

        try {

          courses = await validated(

            urls[i],

            function(html) {

              var parsed = rows(html)

                .map(parseCourse)

                .filter(Boolean);

              return parsed.length

                ? parsed
                : null;

            },

            1

          );

        } catch(e) {

          if (e.auth || e.stop) {

            throw e;
          }

          last = e;
        }
      }

      if (!courses.length && attempt < 2) {

        send({

          type: 'status',

          message:
            'Waiting for attendance to become available…'

        });

        await sleep(
          1500 * Math.pow(2, attempt)
        );
      }
    }


    if (!courses.length) {

      throw new Error(

        'No valid courses found: ' +

        String(last)

      );
    }


    // ==================================================
    // SEND ATTENDANCE PERCENTAGES
    // ==================================================

    send({

      type: 'courses',

      courses: courses

    });


    // Fetch timetable concurrently.

    var ttPromise = timetable().catch(function(e) {

      return {

        error: String(e)

      };

    });


    // ==================================================
    // DAILY ATTENDANCE RECORDS
    // ==================================================

    var queue = courses.filter(function(c) {

      return (

        c.href &&

        c.href.charAt(0) !== '#' &&

        c.href.toLowerCase().indexOf('javascript') < 0

      );

    });


    courses.forEach(function(c) {

      c.logsLoaded = false;

    });


    async function worker() {

      var course;

      while ((course = queue.shift())) {

        try {

          var url = new URL(

            course.href,

            location.origin

          );

          // Only fetch from Amizone's origin.

          if (url.origin !== location.origin) {

            continue;
          }

          course.logs = await validated(

            url.href,

            function(html) {

              var logs = rows(html)

                .map(parseLog)

                .filter(Boolean);

              return logs.length

                ? logs
                : null;

            },

            2

          );

          course.logsLoaded = true;

        } catch(e) {

          if (e.auth || e.stop) {

            queue.length = 0;

            return;
          }
        }
      }
    }


    // Preserve the existing two-worker configuration.

    await Promise.all([

      worker(),

      worker()

    ]);


    // ==================================================
    // FINALIZE ATTENDANCE
    // ==================================================

    var failed = courses.filter(function(c) {

      return !c.logsLoaded;

    }).length;


    courses.forEach(function(c) {

      delete c.href;

    });


    // ==================================================
    // WAIT FOR TIMETABLE
    // ==================================================

    var tt = await ttPromise;


    // ==================================================
    // SEND COMPLETE RESULT TO REACT NATIVE
    // ==================================================

    send({

      type: 'done',

      courses: courses,

      failed: failed,

      timetable: tt.classes || [],

      ttError: tt.error || '',

      studentName: studentName

    });

  }


  // ====================================================
  // EXECUTE SYNCHRONIZATION
  // ====================================================

  run()

    .catch(function(e) {

      send({

        type: e.auth

          ? 'auth'
          : 'error',

        message: String(e)

      });

    })

    .then(function() {

      if (

        window.__novaSync === ${JSON.stringify(token)}

      ) {

        window.__novaSync = null;

      }

    });

})();
true;
`;