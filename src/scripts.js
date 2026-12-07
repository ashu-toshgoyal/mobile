// Nova — Authentication, Attendance,
// Timetable and Student Profile

export const loginScript = (id, password, token) => `
(function () {
  if (window.__novaLogin === ${JSON.stringify(token)}) return;
  window.__novaLogin = ${JSON.stringify(token)};

  var send = function(m) {
    m.token = ${JSON.stringify(token)};
    window.ReactNativeWebView.postMessage(JSON.stringify(m));
  };

  var sleep = function(ms) {
    return new Promise(function(r) {
      setTimeout(r, ms);
    });
  };

  function visible(el) {
    return el && el.getClientRects().length > 0;
  }

  function setValue(el, value) {
    Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      'value'
    ).set.call(el, value);

    el.dispatchEvent(new Event('input', {bubbles:true}));
    el.dispatchEvent(new Event('change', {bubbles:true}));
  }

  (async function() {
    var user, pass, btn;
    var start = Date.now();
    var shown = false;

    while (Date.now() - start < 150000) {
      pass = Array.from(
        document.querySelectorAll('input[type=password]')
      ).find(visible);

      user = Array.from(
        document.querySelectorAll(
          "input[name='UserName'],input[name='username'],input[id*='serName' i],input[type=text]"
        )
      ).find(visible);

      if (user && pass) break;

      if (!shown && document.querySelector(
        '#challenge-form, .cf-turnstile, iframe[src*="challenges.cloudflare.com"]'
      )) {
        shown = true;
        send({type:'challenge'});
      }

      await sleep(300);
    }

    if (!user || !pass) {
      send({
        type:'error',
        message:'Login form did not appear'
      });
      return;
    }

    setValue(user, ${JSON.stringify(id)});
    setValue(pass, ${JSON.stringify(password)});

    var form = pass.closest('form') || document;

    start = Date.now();

    var readySince = 0;

    while (Date.now() - start < 150000) {

      var buttons = Array.from(
        form.querySelectorAll(
          'button,input[type=submit],input[type=button]'
        )
      ).filter(visible);

      btn = buttons.find(function(b) {
        return /login|sign in|log in/i.test(
          b.innerText || b.value || ''
        );
      }) || buttons.find(function(b) {
        return b.type === 'submit';
      });

      var response = document.querySelector(
        "input[name='cf-turnstile-response'], textarea[name='g-recaptcha-response'], textarea[name='h-captcha-response']"
      );

      var widget = document.querySelector(
        '.cf-turnstile, .g-recaptcha, .h-captcha, iframe[src*="challenges.cloudflare.com"], #challenge-form'
      );

      var blocked =
        (response && !response.value) ||
        (widget && !response);

      if (blocked && !shown) {
        shown = true;
        send({type:'challenge'});
      }

      if (
        !blocked &&
        btn &&
        !btn.disabled &&
        btn.getAttribute('aria-disabled') !== 'true'
      ) {
        if (!readySince) readySince = Date.now();

        if (Date.now() - readySince >= 1200) {
          send({type:'submitted'});
          btn.click();
          return;
        }
      } else {
        readySince = 0;
      }

      await sleep(250);
    }

    send({
      type:'error',
      message:'Sign-in form or required verification did not become ready'
    });

  })().catch(function(e) {
    send({
      type:'error',
      message:String(e)
    });
  });

})();
true;
`;


// ======================================================
// LOGOUT
// ======================================================

export const logoutScript = (token) => `
(function () {
  var send = function(m) {
    m.token = ${JSON.stringify(token)};
    window.ReactNativeWebView.postMessage(JSON.stringify(m));
  };

  var link = document.querySelector(
    'a[href*="ogout" i],a[href*="ogoff" i],a[href*="ignout" i]'
  );

  if (!link) {
    send({
      type:'error',
      message:'Could not log out the previous account'
    });
    return;
  }

  fetch(link.href, {
    credentials:'include'
  })
  .then(function(r) {
    if (!r.ok) {
      throw new Error('Logout failed (HTTP '+r.status+')');
    }

    location.href = '/';
  })
  .catch(function(e) {
    send({
      type:'error',
      message:String(e)
    });
  });

})();
true;
`;


// ======================================================
// SYNCHRONIZATION ENGINE
// ======================================================

export const scrapeScript = (token, studentId) => `
(function () {

  if (window.__novaSync === ${JSON.stringify(token)}) return;

  window.__novaSync = ${JSON.stringify(token)};

  var send = function(m) {
    m.token = ${JSON.stringify(token)};
    window.ReactNativeWebView.postMessage(JSON.stringify(m));
  };


  // NETWORK HELPERS

  function text(el) {
    var walker = el.ownerDocument.createTreeWalker(el, 4);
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
        credentials:'include',
        cache:'no-store',
        headers:{
          'X-Requested-With':'XMLHttpRequest'
        },
        signal:ctl.signal
      });

      return {
        ok:r.ok,
        status:r.status,
        url:r.url,
        html:await r.text()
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

  function authPage(r) {
    var doc = new DOMParser().parseFromString(
      r.html, 'text/html'
    );

    return (
      r.status === 401 ||
      r.status === 403 ||
      !!doc.querySelector('#challenge-form') ||
      (
        !!doc.querySelector('input[type=password]') &&
        /forgot (username|password)|login student|sign in/i.test(
          doc.body ? doc.body.textContent : ''
        )
      )
    );
  }

  async function validated(url, parse, attempts) {
    var last;

    for (var i=0; i<attempts; i++) {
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
          var e = new Error('HTTP '+r.status);
          if (r.status === 429) e.stop = true;
          throw e;
        }

        var value = parse(r.html);

        if (value !== null) return value;

        throw new Error('Unexpected or empty response');

      } catch(e) {
        if (e.auth || e.stop) throw e;
        last = e;
      }

      if (i+1 < attempts) {
        await sleep(1000 * Math.pow(2,i));
      }
    }

    throw last;
  }


  // ATTENDANCE PARSER

  function rows(html) {
    var doc = new DOMParser().parseFromString(
      html, 'text/html'
    );

    return Array.from(
      doc.querySelectorAll('table tbody tr')
    ).map(function(tr) {

      var link = tr.querySelector('a[href]');

      return {
        cells:Array.from(
          tr.querySelectorAll('td')
        ).map(text),

        href:link ? link.getAttribute('href') : ''
      };
    });
  }

  function parseCourse(row) {
    var c = row.cells;

    if (
      c.length < 4 ||
      !c[0] ||
      ['course code','s.no','sno']
        .indexOf(c[0].toLowerCase()) >= 0
    ) return null;

    var attended = 0;
    var total = 0;
    var rest = c.slice(2);

    for (var i=0; i<rest.length; i++) {
      var n = rest[i].indexOf('/') >= 0
        ? rest[i].match(/\\d+/g)
        : null;

      if (n && n.length >= 2 && +n[1] > 0) {
        attended = +n[0];
        total = +n[1];
        break;
      }
    }

    if (!total) {
      var nums = rest.filter(function(t) {
        return /^\\d+$/.test(t);
      }).map(Number);

      if (nums.length >= 2 && nums[1] >= nums[0]) {
        attended = nums[0];
        total = nums[1];
      }
    }

    return {
      code:c[0],
      name:c[1],
      attended:attended,
      total:total,
      href:row.href,
      logs:[]
    };
  }

  function parseLog(row) {
    var c = row.cells;

    if (c.length < 3) return null;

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

    if (!present && !absent) return null;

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
      date:date,
      day:day,
      timings:time,
      present:present,
      absent:absent
    };
  }


  // TIMETABLE HELPERS

  function pad(n) {
    return String(n).padStart(2,'0');
  }

  function iso(d) {
    return d.getFullYear()+'-'+
      pad(d.getMonth()+1)+'-'+
      pad(d.getDate());
  }

  function stamp(value) {
    if (value == null || value === '') return null;

    var raw = String(value).trim();

    // Actual Amizone timestamp format:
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
        if (h<1 || h>12) return null;

        h = h%12 + (
          m[6].toUpperCase() === 'PM' ? 12 : 0
        );
      }

      if (
        mo<1 || mo>12 ||
        day<1 || day>31 ||
        h>23 || min>59
      ) return null;

      var check = new Date(y,mo-1,day,h,min);

      if (
        check.getFullYear() !== y ||
        check.getMonth() !== mo-1 ||
        check.getDate() !== day
      ) return null;

      return {
        date:y+'-'+pad(mo)+'-'+pad(day),
        time:pad(h)+':'+pad(min)
      };
    }

    var dotNet = raw.match(/Date\\((-?\\d+)/);

    var d = dotNet
      ? new Date(Number(dotNet[1]))
      : typeof value === 'number'
        ? new Date(
            Math.abs(value)<100000000000
              ? value*1000
              : value
          )
        : new Date(raw);

    return isNaN(d.getTime())
      ? null
      : {
          date:iso(d),
          time:pad(d.getHours())+':'+pad(d.getMinutes())
        };
  }

  function cleanText(value) {
    var doc = new DOMParser().parseFromString(
      String(value == null ? '' : value),
      'text/html'
    );

    return (doc.body.textContent || '')
      .replace(/\\s+/g,' ')
      .trim();
  }

  function parseCalendarResponse(html) {
    try {
      var data = JSON.parse(html);

      for (var i=0; i<4; i++) {

        if (Array.isArray(data)) return data;

        if (typeof data === 'string') {
          data = JSON.parse(data);
          continue;
        }

        if (!data || typeof data !== 'object') {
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

      return Array.isArray(data) ? data : null;

    } catch(e) {
      return null;
    }
  }

  function parseEvent(event) {
    if (!event || typeof event !== 'object') {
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

    if (!start) return null;

    var course = {
      id:event.id || '',
      date:start.date,
      start:start.time,
      end:end ? end.time : '',

      code:cleanText(
        event.CourseCode ||
        event.courseCode ||
        event.SubjectCode ||
        ''
      ),

      title:cleanText(
        event.title ||
        event.Title ||
        event.CourseName ||
        event.SubjectName ||
        ''
      ),

      faculty:cleanText(
        event.FacultyName ||
        event.facultyName ||
        event.faculty ||
        ''
      ),

      room:cleanText(
        event.RoomNo ||
        event.RoomName ||
        event.room ||
        event.Location ||
        ''
      ),

      color:String(
        event.AttndColor ||
        event.color ||
        ''
      ),

      type:String(event.sType || '')
    };

    return course.title || course.code
      ? course
      : null;
  }

  async function timetable() {
    var from = new Date();
    var to = new Date();

    from.setDate(from.getDate()-7);
    to.setDate(to.getDate()+8);

    try {
      var list = await validated(
        '/Calendar/home/GetDiaryEvents' +
        '?start='+encodeURIComponent(iso(from)) +
        '&end='+encodeURIComponent(iso(to)) +
        '&_='+Date.now(),
        parseCalendarResponse,
        2
      );

      var classes = [];
      var seen = new Set();
      var skipped = 0;

      list.forEach(function(event) {

        if (
          event &&
          event.sType &&
          String(event.sType).toUpperCase() !== 'C'
        ) return;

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

      if (skipped) {
        return {
          error:'Calendar returned '+list.length+
            ' events; '+skipped+
            ' classes could not be parsed'
        };
      }

      classes.sort(function(a,b) {
        return (a.date+' '+a.start).localeCompare(
          b.date+' '+b.start
        );
      });

      return {classes:classes};

    } catch(e) {
      return {
        error:'Timetable: '+String(e.message || e)
      };
    }
  }


  // ====================================================
  // REAL STUDENT NAME EXTRACTION
  // ====================================================

  function extractStudentName() {

    var id = String(
      ${JSON.stringify(studentId || '')}
    ).trim().toUpperCase();

    function normalize(value) {
      return String(value || '')
        .replace(/\\s+/g,' ')
        .trim();
    }

    function nameOf(value) {
      var v = normalize(value);

      var m = v.match(
        /^(?:Mr|Ms|Mrs|Miss)\\.?\\s+([^0-9<>]+?)(?:\\s+[A-Z]\\d{8,}.*)?$/i
      );

      var name = m ? m[1].trim() : '';

      return (
        name.length >= 2 &&
        name.length <= 100 &&
        !/[.…]$/.test(name)
      ) ? name : '';
    }

    if (!id) return '';

    var nodes = document.querySelectorAll(
      'span,small,a,div,strong,li'
    );

    for (var i=0; i<nodes.length; i++) {

      var label = normalize(nodes[i].textContent);

      if (label.toUpperCase() !== id) continue;

      var parent = nodes[i];

      for (
        var level=0;
        parent && level<5;
        level++, parent=parent.parentElement
      ) {

        var full = normalize(parent.textContent);

        if (full.length > 220) break;

        var children = parent.querySelectorAll(
          '[title],[aria-label],span,strong,a,small'
        );

        for (var j=0; j<children.length; j++) {

          var el = children[j];

          var name =
            nameOf(el.getAttribute('title')) ||
            nameOf(el.getAttribute('aria-label')) ||
            nameOf(el.textContent);

          if (name) return name;
        }

        var pos = full.toUpperCase().indexOf(id);

        if (pos > 0) {
          var name = nameOf(full.slice(0,pos));

          if (name) return name;
        }
      }
    }

    return '';
  }


  // MAIN SYNCHRONIZATION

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
      var attempt=0;
      attempt<3 && !courses.length;
      attempt++
    ) {

      for (
        var i=0;
        i<urls.length && !courses.length;
        i++
      ) {

        try {
          courses = await validated(
            urls[i],

            function(html) {
              var parsed = rows(html)
                .map(parseCourse)
                .filter(Boolean);

              return parsed.length ? parsed : null;
            },

            1
          );

        } catch(e) {
          if (e.auth || e.stop) throw e;
          last = e;
        }
      }

      if (!courses.length && attempt<2) {

        send({
          type:'status',
          message:'Waiting for attendance to become available…'
        });

        await sleep(1500*Math.pow(2,attempt));
      }
    }

    if (!courses.length) {
      throw new Error(
        'No valid courses found: '+String(last)
      );
    }

    send({
      type:'courses',
      courses:courses
    });

    var ttPromise = timetable().catch(function(e) {
      return {error:String(e)};
    });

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

          if (url.origin !== location.origin) {
            continue;
          }

          course.logs = await validated(
            url.href,

            function(html) {
              var logs = rows(html)
                .map(parseLog)
                .filter(Boolean);

              return logs.length ? logs : null;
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

    await Promise.all([
      worker(),
      worker()
    ]);

    var failed = courses.filter(function(c) {
      return !c.logsLoaded;
    }).length;

    courses.forEach(function(c) {
      delete c.href;
    });

    var tt = await ttPromise;

    send({
      type:'done',
      courses:courses,
      failed:failed,
      timetable:tt.classes || [],
      ttError:tt.error || '',
      studentName:studentName
    });
  }

  run()
    .catch(function(e) {

      send({
        type:e.auth ? 'auth' : 'error',
        message:String(e)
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