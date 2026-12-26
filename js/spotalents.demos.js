/* Spotalents product demos for the website.
   Each demo is a short loop of a real dashboard moment, built from the design system's own parts:
   the chat thread, step lines, the recommendation card, Needs you rows, seats, scores and status chips,
   with the pack's pixel icons, badges, avatars and the Nimo guide. Copy follows the system's events.
   A demo plays only while on screen and shows its last step when motion is reduced.
   Markup: <div data-demo="recommend"></div>. Steps are declared on the elements:
     data-at="2"            shown from step 2 (revealed through a dither, never a soft fade)
     data-only="1,2"        shown only on those steps
     data-hot="3"           gets class "hot" from step 3 (a pressed button)
     data-txt='[...]'       text per step (last value holds)
     data-count='[...]'     a number per step; it moves once to the new value
     data-w='[...]'         width in % per step
     data-bits='[...]'      0-100 per step, lights 10 squares
     data-set='["attr",[...]]'  attribute value per step
     data-anchor            in a chat thread, the newest shown anchor scrolls to the top
   Visitors can play with a demo: data-go="k" jumps to step k, data-switch="name" opens another demo in place
   (the logo tile brings the first one back), data-toggle opens a row, data-act="x" calls the demo's own act(),
   and the composer replays from the start. Any of these pauses the loop for a while. */
(function () {
  'use strict';
  var mq = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  var RM = !!(mq && mq.matches);

  // ---------------------------------------------------------------- parts
  function J(v) { return "'" + JSON.stringify(v).replace(/'/g, '&#39;') + "'"; }
  function ic(n, s) { return '<spot-icon name="' + n + '" size="' + (s || 16) + '"></spot-icon>'; }
  function av(p, s) { return '<spot-avatar person="' + p + '" scale="' + (s || 2) + '"></spot-avatar>'; }
  function badge(n, s) { return '<spot-badge name="' + n + '" scale="' + (s || 1) + '"></spot-badge>'; }
  var STAR = '<svg viewBox="0 0 800 800" aria-hidden="true"><path fill="#fff" fill-rule="evenodd" transform="translate(0 20)" d="M400 118C400 252.8 505.7 362 636 362C505.7 362 400 457.8 400 576C400 457.8 294.3 362 164 362C294.3 362 400 252.8 400 118ZM400 288C400 384.1 478.8 462 576 462C478.8 462 400 542.6 400 642C400 542.6 321.2 462 224 462C321.2 462 400 384.1 400 288Z"/></svg>';
  function tile() { return '<span class="sx-tile">' + STAR + '</span>'; }
  function bits(steps) { var o = ''; for (var i = 0; i < 10; i++) o += '<u></u>'; return '<span class="sx-bits" data-bits=' + J(steps) + '>' + o + '</span>'; }
  function top(extra) {
    return '<header class="sx-top"><span class="sx-back" data-back>' + tile() + '</span><b>Palmtree Studio</b><span class="sx-top-r">' + (extra || '') +
      '<span class="sx-ico">' + ic('clock', 20) + '</span>' + av('alex-palmtree', 1) + '</span></header>';
  }
  function composer(typed) {
    return '<div class="sx-composer"><span class="sx-ph"' + (typed ? ' data-txt=' + J(typed) : '') + '>' + (typed ? typed[0] : 'Ask, answer, or type /') + '</span>' +
      '<span class="sx-tools">' + ic('plus', 20) + ic('grid', 20) + '<i></i>' + ic('mic', 20) + '<span class="sx-send">' + ic('up', 20) + '</span></span></div>';
  }
  function ask(t, at) { return '<p class="sx-ask sx-grow" data-at="' + at + '" data-anchor>' + t + '</p>'; }
  function say(t, at) { return '<p class="sx-say sx-grow" data-at="' + at + '">' + t + '</p>'; }
  function range(a, b) { var o = []; for (var i = a; i <= b; i++) o.push(i); return o.join(','); }
  // A step line: a loader while it runs, a blue check once done.
  function step(t, run, done) {
    var load = done > run ? '<spot-loader name="dots" scale="2" data-only="' + range(run, done - 1) + '"></spot-loader>' : '';
    return '<p class="sx-step sx-grow" data-at="' + run + '"><span class="sx-swap">' + load +
      '<span data-at="' + done + '">' + ic('check', 20) + '</span></span><span>' + t + '</span></p>';
  }
  function chip(t, at) { return '<span class="sx-chip"' + (at != null ? ' data-at="' + at + '"' : '') + '>' + ic('check', 16) + t + '</span>'; }
  function status(kind, icon, t, at) { return '<span class="sx-status sx-s-' + kind + '"' + (at != null ? ' data-at="' + at + '"' : '') + '>' + ic(icon, 16) + t + '</span>'; }
  function app(body, cls, extraTop) { return '<div class="sx-app ' + (cls || '') + '">' + top(extraTop) + body + '</div>'; }
  function thread(inner, foot) { return '<div class="sx-thread"><div class="sx-flow">' + inner + '</div></div>' + (foot || ''); }

  var D = {};

  /* Home: what you see when you open Spotalents. The Needs you list empties as you approve. */
  D.home = {
    n: 6, dt: 1300, hold: 3200, label: 'The Spotalents home screen: ask for anything, and the two things that need you are listed below',
    html: function () {
      return app(
        '<div class="sx-home"><h3 class="sx-hi">What are you building, Alex?</h3>' +
        composer(['Ask for anything, or type /', 'Ask for anything, or type /', 'Hire a senior', 'Hire a senior React engineer', 'Hire a senior React engineer', 'Ask for anything, or type /']) +
        '<div class="sx-chips"><span data-switch="recommend">Hire someone</span><span data-switch="role">Show my roles</span><span data-switch="onboard">Who is joining my team</span><span data-switch="approve">What needs me</span></div>' +
        '<section class="sx-card sx-needs"><header><b>Needs you</b><span class="sx-count">2</span></header>' +
        '<div class="sx-row sx-r1">' + av('nour-adel', 2) + '<span class="sx-row-t"><b>Send the offer to Nour Adel: $62 an hour, 6 months</b><small>Senior React engineer</small></span>' +
        '<span class="sx-row-end"><span class="sx-pend sx-btnrow">' + status('review', 'flag', 'Waiting for you') + '<span class="sx-btn sx-quiet" data-act="a1">Approve</span></span>' +
        '<span class="sx-done">' + status('approved', 'check', 'Offer sent') + '</span></span></div>' +
        '<div class="sx-row sx-r2">' + av('omar-mansour', 2) + '<span class="sx-row-t"><b>Approve 38.5 hours from Omar Mansour</b><small>Online shop, week of 14 Dec</small></span>' +
        '<span class="sx-row-end"><span class="sx-pend sx-btnrow">' + status('review', 'flag', 'Waiting for you') + '<span class="sx-btn sx-quiet" data-hot="4" data-act="a2">Approve</span></span>' +
        '<span class="sx-done">' + status('approved', 'check', 'Approved') + '</span></span></div></section></div>' +
        '<spot-crew who="nimo" move="idle" scale="3" class="sx-guide"></spot-crew>', 'sx-sky');
    },
    // Row 2 is approved by the loop at step 5; a visitor can approve either row at any time.
    act: function (root, a) { root.classList.add('u-' + a); },
    after: function (root, k) {
      var r2 = k >= 5 || root.classList.contains('u-a2'), r1 = root.classList.contains('u-a1');
      root.classList.toggle('u-a2on', r2);
      var c = root.querySelector('.sx-count'); if (c) c.textContent = String(2 - (r1 ? 1 : 0) - (r2 ? 1 : 0));
    }
  };

  /* The recommendation: one person, why they fit, and what the role asks for. */
  D.recommend = {
    n: 8, dt: 1400, hold: 4200, label: 'Asked who to pick for a senior React engineer, Spotalents names Nour Adel as the best fit in minutes, shows why, then reaches out and agrees terms',
    html: function () {
      return app(thread(
        ask('Who would you pick for Senior React engineer?', 0) +
        step('Weighing who fits best', 1, 2) +
        '<article class="sx-card sx-rec sx-grow" data-at="2" data-anchor>' +
        '<div class="sx-rec-head"><span class="sx-face">' + av('nour-adel', 3) + '</span><span>' +
        '<span class="sx-best">' + badge('best-fit', 1) + 'Best fit</span><b class="sx-name">Nour Adel</b><small>Senior React engineer</small>' +
        '<span class="sx-chip sx-mini">' + ic('check', 16) + 'Available now</span></span></div>' +
        '<div class="sx-score" data-at="3"><strong data-count=' + J([0, 0, 0, 100]) + '>0</strong>' + bits([0, 0, 0, 100]) + '<small>for Senior React engineer</small></div>' +
        '<p class="sx-label" data-at="4">Why</p><ul class="sx-why">' +
        '<li data-at="4">' + ic('check', 18) + 'Knows React, TypeScript, Next.js</li>' +
        '<li data-at="4">' + ic('check', 18) + 'Also knows Design systems, Accessibility</li>' +
        '<li data-at="4">' + ic('check', 18) + '$62/h, inside your budget</li>' +
        '<li data-at="4">' + ic('check', 18) + 'Senior level</li></ul>' +
        '<p class="sx-label" data-at="5">What the role asks for</p><div class="sx-chips2" data-at="5">' + chip('React') + chip('TypeScript') + chip('Next.js') + '</div>' +
        '<p class="sx-link" data-at="5" data-switch="profile">More about Nour Adel ' + ic('down', 16) + '</p>' +
        '<span class="sx-btn sx-main" data-at="5" data-hot="6" data-go="6">Start with Nour Adel</span></article>' +
        '<p class="sx-step sx-grow" data-at="6" data-anchor><span class="sx-swap"><spot-loader name="dots" scale="2" data-only="6"></spot-loader><span data-at="7">' + ic('check', 20) + '</span></span><span>Reaching out to Nour</span></p>' +
        '<article class="sx-card sx-grow sx-yes" data-at="7"><div class="sx-who">' + av('nour-adel', 2) + '<span><b>Nour said yes</b><small>$62/h \u00b7 6 months \u00b7 starts Monday</small></span></div>' +
        '<div class="sx-roleb-end">' + status('approved', 'check', 'Terms agreed') + '<span class="sx-mono">Within 48 hours</span></div></article>',
        composer(null)), 'sx-phone', '<span class="sx-ico">' + ic('edit', 20) + '</span>');
    }
  };

  /* Describe the role in your own words. */
  D.role = {
    n: 5, dt: 1400, hold: 3600, label: 'You describe the role in plain words and Spotalents opens it',
    html: function () {
      return app(thread(
        ask('I need a senior React engineer for our online shop', 0) +
        say('What would this person do on day one?', 1) +
        ask('Own checkout and our design system', 2) +
        step('Opening the role', 3, 4) +
        '<article class="sx-card sx-roleb sx-grow" data-at="4" data-anchor><span class="sx-mono">Role</span><b class="sx-name">Senior React engineer</b>' +
        '<small>Online shop \u00b7 Remote \u00b7 Full time</small><div class="sx-chips2">' + chip('React') + chip('TypeScript') + chip('Next.js') + '</div>' +
        '<div class="sx-roleb-end">' + status('open', 'role', 'Role is open') + '<span class="sx-mono">Best fit in minutes</span></div></article>',
        composer(null)), 'sx-phone');
    }
  };

  /* Specs reads the code before anyone is suggested. */
  D.audit = {
    n: 5, dt: 1400, hold: 3800, label: 'Spotalents reads real repositories before it suggests anyone, then shows the code scores',
    html: function () {
      var r = [['Code quality', 92], ['Review depth', 88], ['Test coverage', 85], ['Ships on time', 94]];
      return app(thread(
        ask('Can you check Nour\u2019s code?', 0) +
        step('Reading the repositories', 1, 2) +
        '<article class="sx-card sx-auditb sx-grow" data-at="2" data-anchor><div class="sx-who">' + av('nour-adel', 2) + '<span><b>Nour Adel</b><small>4 repositories \u00b7 1,240 commits</small></span>' +
        '<span class="sx-tag">' + badge('code-audited', 1) + 'Code audited</span></div>' +
        '<ul class="sx-rows">' + r.map(function (x) {
          return '<li><span>' + x[0] + '</span>' + bits([0, 0, 0, x[1]]) + '<b data-count=' + J([0, 0, 0, x[1]]) + '>0</b></li>';
        }).join('') + '</ul></article>' +
        step('The code checks out', 4, 4),
        composer(null)), 'sx-phone');
    }
  };

  /* Onboarding: before day one, the new engineer gets your context, from what earlier hires learned. */
  var BRIEF = [
    ['chat', 'Feedback on earlier hires', 'Small pull requests, reviewed the same day'],
    ['edit', 'Notes you left', 'Checkout comes first this quarter'],
    ['role', 'Your team', '6 people \u00b7 Cairo and Berlin \u00b7 standup at 10'],
    ['flag', 'How you work', 'Async first, decisions written down']
  ];
  // Rows arrive one per step from "first"; each shows its note. A visitor can tap a row to mark it.
  function brief(first, last) {
    return '<ol class="sx-brief">' + BRIEF.map(function (b, i) {
      return '<li data-at="' + (first + i) + '" data-toggle><span class="sx-ico-t">' + ic(b[0], 20) + '</span><span class="sx-row-t"><b>' + b[1] + '</b>' +
        '<small>' + b[2] + '</small></span><span class="sx-ok" data-at="' + last + '">' + ic('check', 16) + '</span></li>';
    }).join('') + '</ol>';
  }
  function briefHead(last) {
    return '<header><span class="sx-who">' + av('nour-adel', 2) + '<span><b>Onboarding brief</b><small>for Nour Adel</small></span></span>' +
      '<span class="sx-swap"><span data-only="' + range(0, last - 1) + '">' + status('matching', 'list', 'Packing') + '</span><span data-at="' + last + '">' + status('approved', 'check', 'Read by Nour') + '</span></span></header>';
  }
  D.onboard = {
    n: 7, dt: 1300, hold: 4200, label: 'Before day one, Spotalents packs an onboarding brief for the new engineer: feedback on earlier hires, notes you left, your team and how it works',
    html: function () {
      return app(thread(
        ask('Is Nour ready for Monday?', 0) +
        step('Packing what Nour needs to know', 0, 1) +
        '<article class="sx-card sx-briefb sx-grow" data-at="1" data-anchor>' + briefHead(5) + brief(1, 5) + '</article>' +
        say('Nour read the brief. Starts Monday.', 6),
        composer(null)), 'sx-phone');
    }
  };
  // The same brief as one card, for small slots.
  D.brief = {
    n: 7, dt: 1200, hold: 4200, label: 'An onboarding brief for the new engineer, built from your feedback on earlier hires, your notes, your team and how it works',
    html: function () {
      return '<div class="sx-solo"><section class="sx-card sx-briefb">' + briefHead(5) + brief(1, 5) +
        '<p class="sx-mono sx-src" data-at="6">Ready for day one</p></section></div>';
    }
  };

  /* Pillar 1: the code is read before anyone is suggested. */
  D.pcode = {
    n: 7, dt: 1100, hold: 4200, label: 'Spotalents reads a candidate\u2019s real repositories line by line, then marks the code audited',
    html: function () {
      var L = [[0, 46], [1, 62], [2, 38], [2, 54], [1, 30], [0, 18]], code = '';
      L.forEach(function (l, i) { code += '<i data-ln="' + i + '" style="margin-left:' + (l[0] * 14) + 'px;width:' + l[1] + '%"></i>'; });
      var r = [['Commits read', 1240, 1, ''], ['Reviews checked', 312, 2, ''], ['Tests passing', 96, 3, '%']];
      return '<div class="sx-solo"><section class="sx-card sx-pcode"><div class="sx-who">' + av('nour-adel', 2) + '<span><b>Nour Adel</b><small>4 repositories</small></span>' +
        '<span class="sx-tag" data-at="5">' + badge('code-audited', 1) + 'Code audited</span></div>' +
        '<div class="sx-code" data-set=' + J(['data-l', ['0', '1', '2', '3', '4', '5', '9']]) + ' data-l="0"><span class="sx-mono">payments-api / checkout.ts</span>' + code + '</div>' +
        '<ul class="sx-rows">' + r.map(function (x) {
          var v = []; for (var k = 0; k < 7; k++) v.push(k >= x[2] ? x[1] : 0);
          return '<li data-at="' + x[2] + '"><span>' + x[0] + '</span><span></span><b><span data-count=' + J(v) + '>0</span>' + x[3] + '</b></li>';
        }).join('') + '</ul>' +
        '<div class="sx-roleb-end"><p class="sx-step"><span class="sx-swap"><spot-loader name="dots" scale="2" data-only="0,1,2,3,4"></spot-loader><span data-at="5">' + ic('check', 20) + '</span></span>' +
        '<span data-txt=' + J(['Reading the repositories', 'Reading the repositories', 'Checking who wrote what', 'Checking who wrote what', 'Running the tests', 'The code checks out']) + '>Reading the repositories</span></p>' +
        '<span class="sx-btn sx-quiet" data-at="6" data-go="0">Read again</span></div></section></div>';
    }
  };

  /* Pillar 3: the 14-day trial, then your call. */
  D.ptrial = {
    n: 6, dt: 1200, hold: 4600, label: 'A 14-day trial on your real codebase fills day by day, then you keep the engineer or ask for a rematch',
    html: function () {
      var days = ''; for (var d = 0; d < 14; d++) days += '<u></u>';
      return '<div class="sx-solo"><section class="sx-card sx-ptrial"><header><span class="sx-who">' + av('nour-adel', 2) + '<span><b>Nour Adel</b><small>Online shop</small></span></span>' + status('trial', 'calendar', '14-day trial') + '</header>' +
        '<div class="sx-days" data-days=' + J([0, 3, 7, 10, 14]) + '>' + days + '</div>' +
        '<span class="sx-mono" data-txt=' + J(['Day 0 of 14', 'Day 3 of 14', 'Day 7 of 14', 'Day 10 of 14', 'Day 14 of 14']) + '>Day 0 of 14</span>' +
        '<div class="sx-stats sx-stats2"><div><span class="sx-mono">Pull requests</span><b data-count=' + J([0, 9, 22, 33, 41]) + '>0</b></div>' +
        '<div><span class="sx-mono">Reviews on time</span><b><span data-count=' + J([0, 92, 94, 95, 96]) + '>0</span>%</b></div></div>' +
        '<div class="sx-actions"><span class="sx-swap">' +
        '<span data-only="0,1,2,3,4" class="sx-btnrow"><span class="sx-btn sx-quiet" data-go="6">Rematch</span><span class="sx-btn sx-main" data-hot="4" data-go="5">Keep Nour</span></span>' +
        '<span data-only="5">' + status('approved', 'check', 'Kept after the trial') + '</span>' +
        '<span data-only="6">' + status('matching', 'search', 'Finding a better fit') + '</span></span></div></section></div>';
    }
  };

  /* The pace: the match takes minutes, the people part takes up to 48 hours. Tap to replay. */
  D.pace = {
    once: true,
    n: 5, dt: 1100, hold: 4200, label: 'Spotalents names the best fit in minutes; outreach and terms are done within 48 hours',
    html: function () {
      var r = [['match', 'Best fit found', 'In minutes'], ['chat', 'Nour said yes', 'By hour 24'], ['seat', 'Terms agreed', 'Within 48 hours']];
      return '<div class="sx-solo"><section class="sx-card sx-pace" data-go="0"><header><span class="sx-who">' + av('nour-adel', 2) + '<span><b>Senior React engineer</b><small>Online shop</small></span></span>' +
        '<span class="sx-swap"><span data-only="0,1,2,3">' + status('matching', 'search', 'In progress') + '</span><span data-at="4">' + status('approved', 'check', 'Starts Monday') + '</span></span></header>' +
        '<span class="sx-pbar"><i data-w=' + J([0, 34, 67, 100]) + '></i></span><ol class="sx-pace-l">' +
        r.map(function (x, i) { return '<li data-at="' + (i + 1) + '"><span class="sx-ico-t">' + ic(x[0], 16) + '</span><b>' + x[1] + '</b><span class="sx-mono">' + x[2] + '</span></li>'; }).join('') +
        '</ol></section></div>';
    }
  };

  /* ---------------------------------------------------------------- numbers, drawn the dashboard's way
     Hours by week as pixel mountains (or towers): the land behind is the time before, the week that is not
     over yet is checkered, a flag marks the highest week. Tap a week to read it. */
  var WK = ['5 Oct', '12 Oct', '19 Oct', '26 Oct', '2 Nov', '9 Nov', '16 Nov', '23 Nov', '30 Nov', '7 Dec', '14 Dec', '21 Dec'];
  var HN = [76, 62, 60, 33, 31, 31, 31, 6, 36, 38, 37, 30];
  var HB = [58, 52, 40, 24, 30, 46, 56, 48, 40, 44, 40, 39];
  var MOUNT = '<svg viewBox="0 0 16 16" width="16" height="16" shape-rendering="crispEdges"><path fill="#0239ff" d="M7 3h2v2h1v2h1v2h1v1h1v2h1v2H1v-2h1v-2h1V8h1V7h1V5h1V4h1z"/><path fill="#191814" d="M1 14h14v1H1z"/></svg>';
  var TOWER = '<svg viewBox="0 0 16 16" width="16" height="16" shape-rendering="crispEdges"><path fill="#0239ff" d="M2 9h3v5H2zM6 6h3v8H6zM10 3h3v11h-3z"/><path fill="#191814" d="M1 14h14v1H1z"/></svg>';
  function sum(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
  function chartBlock(compact) {
    var now = sum(HN), less = sum(HB) - now, y = '';
    [80, 60, 40, 20, 0].forEach(function (v) { y += '<i style="bottom:' + (v / 90 * 100) + '%">' + v + '</i>'; });
    var x = ''; WK.forEach(function (w, i) { if (i % (compact ? 3 : 2) === 0) x += '<i style="left:' + ((i + 0.5) / 12 * 100) + '%">' + w + '</i>'; });
    return '<div class="sx-chart' + (compact ? ' sx-chart-s' : '') + '"><header><span><b>Hours by week</b>' +
      '<small>' + now + ' h in the last 12 weeks, ' + Math.abs(less) + ' h ' + (less > 0 ? 'less' : 'more') + ' than before. The highest week was 5 Oct: 76 h.</small></span>' +
      '<span class="sx-pics"><span class="sx-pic sx-pic-m" data-act="pic-m">' + MOUNT + '</span><span class="sx-pic sx-pic-t" data-act="pic-t">' + TOWER + '</span></span></header>' +
      (compact ? '' : '<div class="sx-filters"><span>12 weeks ' + ic('down', 16) + '</span><span>By week ' + ic('down', 16) + '</span><span>All projects ' + ic('down', 16) + '</span></div>') +
      '<div class="sx-plotw"><div class="sx-yax">' + y + '</div><div class="sx-plot" data-act="plot"><canvas></canvas>' +
      '<spot-crew who="beats" move="idle" scale="2" class="sx-walker"></spot-crew>' +
      '<div class="sx-tip"><b class="sx-tip-h">33 h</b><span class="sx-tip-w">Week of 26 Oct</span><small class="sx-tip-d">9 h more than before</small></div>' +
      '<div class="sx-xax">' + x + '</div></div></div>' +
      '<div class="sx-legend"><span><u class="sx-lg-b"></u>The time before</span><span><u class="sx-lg-n"></u>Not over yet</span></div>' +
      (compact ? '' : '<div class="sx-chart-end"><span class="sx-swap"><span class="sx-keep-a sx-btn sx-quiet" data-act="keep" data-hot="5">' + ic('flag', 16) + 'Keep</span>' +
        '<span class="sx-keep-b">' + status('approved', 'check', 'On your board') + '</span></span><span class="sx-btn sx-quiet">' + ic('chat', 16) + 'Ask about it</span></div>') +
      '</div>';
  }
  // deterministic speckle, so the land has texture without noise from frame to frame
  function hash(x, y) { var h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; }
  function drawChart(root, k) {
    var plot = root.querySelector('.sx-plot'), cv = plot && plot.querySelector('canvas');
    if (!cv || !plot.clientWidth) return;
    var W = plot.clientWidth, H = plot.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
    var px = Math.max(3, Math.round(W / 110)), cw = Math.floor(W / px), ch = Math.floor(H / px);
    cv.width = cw * px * dpr; cv.height = ch * px * dpr; cv.style.width = cw * px + 'px'; cv.style.height = ch * px + 'px';
    var g = cv.getContext('2d'); if (!g) return;
    g.setTransform(dpr * px, 0, 0, dpr * px, 0, 0); g.clearRect(0, 0, cw, ch);
    var tower = root.__pic === 't', reveal = k < 1 ? 0 : 1, top = 90;
    function yOf(v) { return ch - Math.round(v / top * ch); }
    // grid lines, dotted
    g.fillStyle = '#e6e5d8';
    [20, 40, 60, 80].forEach(function (v) { var yy = yOf(v); for (var xx = 0; xx < cw; xx += 3) g.fillRect(xx, yy, 1, 1); });
    if (!reveal) return;
    function valAt(a, c) {
      if (tower) return a[Math.min(11, Math.floor(c / cw * 12))];
      var t = c / (cw - 1) * 11, i = Math.min(10, Math.floor(t)), f = t - i, s = f * f * (3 - 2 * f);
      return a[i] + (a[i + 1] - a[i]) * s;
    }
    for (var c = 0; c < cw; c++) {
      var wi = Math.min(11, Math.floor(c / cw * 12)), slot = c / cw * 12 - wi;
      if (tower && (slot < 0.18 || slot > 0.82)) continue;
      var b = yOf(valAt(HB, c)), n = yOf(valAt(HN, c)), last = wi === 11;
      for (var r = b; r < ch; r++) g.fillStyle = r === b ? '#bcd9f7' : '#e4eff9', g.fillRect(c, r, 1, 1);
      for (r = n; r < ch; r++) {
        var col = r === n ? '#2f6dff' : (hash(c, r) < 0.05 ? '#0227b0' : '#0239ff');
        if (last && (c + r) % 2) col = r === n ? '#2f6dff' : '#ffffff';
        g.fillStyle = col; g.fillRect(c, r, 1, 1);
      }
    }
    // the floor and the flag on the highest week
    g.fillStyle = '#8a887c'; g.fillRect(0, ch - 1, cw, 1);
    var mi = HN.indexOf(Math.max.apply(null, HN)), fx = Math.round((mi + (tower ? 0.5 : 0)) / 12 * cw) + (tower ? 0 : 1), fy = yOf(HN[mi]);
    g.fillStyle = '#191814'; g.fillRect(fx, fy - 7, 1, 7);
    g.fillStyle = '#ffc02e'; g.fillRect(fx + 1, fy - 7, 3, 2);
    // the walker stands at the newest week
    var wk = plot.querySelector('.sx-walker');
    if (wk) { wk.style.left = Math.round(11.5 / 12 * cw * px) + 'px'; wk.style.top = (yOf(HN[11]) * px) + 'px'; }
  }
  function tip(root, i) {
    var t = root.querySelector('.sx-tip'), plot = root.querySelector('.sx-plot');
    if (!t || !plot) return;
    if (i == null || i < 0) { t.classList.remove('on'); return; }
    var d = HN[i] - HB[i];
    t.querySelector('.sx-tip-h').textContent = HN[i] + ' h';
    t.querySelector('.sx-tip-w').textContent = 'Week of ' + WK[i] + (i === 11 ? ', not over yet' : '');
    t.querySelector('.sx-tip-d').textContent = d === 0 ? 'Same as before' : Math.abs(d) + ' h ' + (d > 0 ? 'more' : 'less') + ' than before';
    t.classList.toggle('sx-tip-r', i > 6);
    t.style.left = ((i + 0.5) / 12 * 100) + '%';
    t.style.top = Math.max(0, Math.min(62, (1 - HN[i] / 90) * 100 - 30)) + '%';
    t.classList.add('on');
    root.setAttribute('data-wk', i);
  }
  function chartAfter(root, k, steps) {
    root.__pic = root.__picU || (k >= steps.towers ? 't' : 'm');
    root.classList.toggle('u-towers', root.__pic === 't');
    root.classList.toggle('u-kept', root.classList.contains('u-kept') || k >= steps.kept);
    drawChart(root, k);
    var auto = steps.tips[k]; tip(root, root.__wk != null ? root.__wk : (auto == null ? -1 : auto));
    if (!root.__ro && window.ResizeObserver) {
      root.__ro = new ResizeObserver(function () { var it = root.__it; if (it) drawChart(root, it.k); });
      root.__ro.observe(root);
    }
  }
  function chartAct(root, a, e) {
    if (a === 'pic-m' || a === 'pic-t') root.__picU = a.slice(4);
    if (a === 'keep') root.classList.add('u-kept');
    if (a === 'plot' && e) {
      var p = root.querySelector('.sx-plot'), r = p.getBoundingClientRect();
      if (!r.width) return;
      root.__wk = Math.max(0, Math.min(11, Math.floor((e.clientX - r.left) / r.width * 12)));
    }
  }
  D.chart = {
    n: 7, dt: 1300, hold: 4200, label: 'Hours by week drawn as pixel mountains: 471 hours in 12 weeks, the time before behind it, and the reading for any week you tap',
    html: function () {
      return app(thread(
        ask('Draw hours by week', 0) + step('Drawing the numbers', 0, 1) +
        '<article class="sx-card sx-grow" data-at="1" data-anchor>' + chartBlock(false) + '</article>',
        composer(null)), 'sx-phone');
    },
    act: chartAct,
    after: function (root, k) { chartAfter(root, k, { tips: [null, null, 3, 8, null, null, null], towers: 4, kept: 6 }); }
  };

  /* What stands out: the few things worth a look, each with its chart one tap away. */
  D.board = {
    n: 7, dt: 1300, hold: 4600, label: 'The analytics board: what stands out this week, each item opening its own chart, beside hours by week',
    html: function () {
      var rows = [
        ['flag', 'sx-t-o', '1 delivery waits for your answer', 'The person cannot go on with it until you say yes or ask for a change.',
          '<div class="sx-who">' + av('omar-mansour', 2) + '<span><b>Order status events</b><small>Delivered 2 days ago \u00b7 Online shop</small></span></div>' +
          '<div class="sx-btnrow"><span class="sx-btn sx-main">Say yes</span><span class="sx-btn sx-quiet">Ask for a change</span></div>'],
        ['flag', 'sx-t-o', '38.5 h wait for your approval', 'An approved week becomes an invoice.',
          '<div class="sx-days5">' + [['Mon', 8], ['Tue', 7.5], ['Wed', 8], ['Thu', 7], ['Fri', 8]].map(function (d) {
            return '<span><i style="height:' + (d[1] / 8 * 100) + '%"></i><small>' + d[0] + '</small></span>'; }).join('') + '</div>' +
          '<span class="sx-mono">Omar Mansour \u00b7 week of 14 Dec</span>'],
        ['chart', 'sx-t-b', 'Online shop has used little of its budget', '6% of the budget is used while 44% of the time is gone.',
          '<div class="sx-pair"><span>Budget used</span><span class="sx-btrack"><span class="sx-fill" style="width:6%"></span></span><b>6%</b>' +
          '<span>Time gone</span><span class="sx-btrack"><span class="sx-fill sx-fill-q" style="width:44%"></span></span><b>44%</b></div>']
      ];
      var open = [[0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 1, 1], [0, 0, 0, 1, 1, 0, 0]];
      return app('<div class="sx-boardw"><section class="sx-card sx-stand"><header><b>What stands out</b><span class="sx-mono">This week</span></header><ol>' +
        rows.map(function (r, i) {
          return '<li data-at="' + (i === 0 ? 0 : i) + '" data-toggle data-set=' + J(['data-o', open[i].map(String)]) + ' data-o="0">' +
            '<span class="sx-ico-t ' + r[1] + '">' + ic(r[0], 16) + '</span><span class="sx-row-t"><b>' + r[2] + '</b><small>' + r[3] + '</small>' +
            '<span class="sx-more">' + r[4] + '</span></span>' +
            '<span class="sx-show">' + ic('chart', 16) + '<span class="sx-show-a">Show me</span><span class="sx-show-b">Hide</span></span></li>';
        }).join('') + '</ol></section>' +
        '<section class="sx-card sx-chartc" data-at="2">' + chartBlock(true) + '</section></div>', 'sx-sky');
    },
    act: chartAct,
    after: function (root, k) { chartAfter(root, k, { tips: [null, null, null, 3, 3, 9, 9], towers: 99, kept: 99 }); }
  };

  /* What brings you here: two doors, one for teams that hire and one for engineers who want the work. */
  D.join = {
    n: 6, dt: 1500, hold: 4200, label: 'Sign up in a minute: a team says who is missing and sees who fits; an engineer makes one profile and companies come to them, with the team\u2019s brief before day one',
    html: function () {
      return '<div class="sx-join"><div class="sx-join-in">' +
        '<div class="sx-swap sx-join-sw">' +
        '<section data-only="0,1,3" class="sx-door"><h3 class="sx-hi">What brings you here?</h3><small>It takes a minute. You can do both later.</small>' +
        '<span class="sx-choice" data-go="2" data-hot="1"><spot-crew who="cap" move="idle" scale="2"></spot-crew><span><b>I want to hire</b><small>Say who is missing and see who fits.</small></span></span>' +
        '<span class="sx-choice" data-go="4" data-set=' + J(['data-h', ['0', '0', '0', '1', '0', '0']]) + '><spot-crew who="sprout" move="idle" scale="2"></spot-crew><span><b>I want to work</b><small>One profile. Companies come to you.</small></span></span>' +
        '<p class="sx-mono">No account needed to look around.</p></section>' +
        '<section data-only="2" class="sx-door"><span class="sx-backl" data-go="0">' + ic('left', 16) + 'Back</span><h3 class="sx-hi">Who is missing?</h3>' +
        '<div class="sx-composer"><span class="sx-ph">A senior React engineer for our online shop</span><span class="sx-tools"><span class="sx-send">' + ic('up', 20) + '</span></span></div>' +
        '<div class="sx-who sx-join-r">' + av('nour-adel', 2) + '<span><b>Nour Adel</b><small>Best fit, found in minutes</small></span>' + status('approved', 'check', '100') + '</div></section>' +
        '<section data-only="4,5" class="sx-door"><span class="sx-backl" data-go="0">' + ic('left', 16) + 'Back</span><h3 class="sx-hi">One profile</h3>' +
        '<div class="sx-who">' + av('salma-fathy', 3) + '<span><b>Salma Fathy</b><small>Mobile engineer \u00b7 Cairo</small></span></div>' +
        '<div class="sx-chips2">' + chip('Flutter') + chip('Kotlin') + chip('Swift') + '</div>' +
        '<div class="sx-row sx-join-n" data-at="5">' + '<span class="sx-ico-t">' + ic('list', 16) + '</span><span class="sx-row-t"><b>A team wants you</b><small>Their onboarding brief is ready for day one</small></span></div></section>' +
        '</div></div></div>';
    }
  };

  /* Your call: nothing starts until you approve the seat. */
  D.approve = {
    n: 4, dt: 1500, hold: 3600, label: 'The seat waits for your call, then you approve it',
    html: function () {
      return app('<div class="sx-pad"><section class="sx-card sx-needs"><header><b>Needs you</b><span class="sx-count" data-txt=' + J(['1', '1', '1', '0']) + '>1</span></header>' +
        '<div class="sx-row">' + av('nour-adel', 2) + '<span class="sx-row-t"><b>Approve the seat for Nour Adel</b><small>Senior React engineer \u00b7 Online shop</small></span></div>' +
        '<div class="sx-why-box"><span class="sx-score sx-score-s"><strong>100</strong>' + bits([100]) + '<small>for Senior React engineer</small></span>' +
        '<p>Strong React and TypeScript code, reviews on time, inside your budget.</p></div>' +
        '<div class="sx-actions"><span class="sx-swap"><span data-only="0,1,2">' + status('review', 'flag', 'Your call') + '</span><span data-at="3">' + status('approved', 'check', 'Seat approved') + '</span></span>' +
        '<span class="sx-swap"><span data-only="0,1,2" class="sx-btnrow"><span class="sx-btn sx-quiet" data-go="0">Pass</span><span class="sx-btn sx-main" data-hot="2" data-go="3">Approve seat</span></span>' +
        '<span data-at="3" class="sx-mono">Terms agreed within 48 hours</span></span></div></section>' +
        '<div class="sx-toast" data-at="3"><spot-crew who="cap" move="approve" scale="2"></spot-crew><span>Seat approved</span></div></div>', 'sx-sky');
    }
  };

  /* After day one: the trial, in calm numbers. */
  D.telemetry = {
    n: 5, dt: 1300, hold: 3800, label: 'During the 14-day trial you see how the new teammate is doing, day by day',
    html: function () {
      return app(thread(
        ask('How is the shop team doing?', 0) +
        step('Reading this week\u2019s work', 1, 2) +
        '<article class="sx-card sx-telb sx-grow" data-at="2" data-anchor><header><b>Online shop</b>' + status('trial', 'calendar', '14-day trial') + '</header>' +
        '<div class="sx-track"><spot-track who="beats" scale="2" fit label="Trial progress" data-set=' + J(['value', ['0', '0', '30', '50', '64']]) + ' value="0"></spot-track>' +
        '<span class="sx-mono" data-txt=' + J(['Day 1', 'Day 1', 'Day 4', 'Day 7', 'Day 9']) + '>Day 1</span></div>' +
        '<div class="sx-stats"><div><span class="sx-mono">Pull requests</span><b data-count=' + J([0, 0, 12, 29, 41]) + '>0</b></div>' +
        '<div><span class="sx-mono">Reviews on time</span><b><span data-count=' + J([0, 0, 90, 94, 96]) + '>0</span>%</b></div>' +
        '<div><span class="sx-mono">Sprint goals</span><b><span data-count=' + J([0, 0, 3, 6, 9]) + '>0</span> of 10</b></div></div></article>' +
        say('Trial running. All calm.', 4),
        composer(null)), 'sx-phone');
    }
  };

  /* Live evidence from the tools a team already uses. */
  D.feed = {
    n: 5, dt: 1200, hold: 3600, label: 'Live work from repositories, reviews, incidents and meetings turns into evidence',
    html: function () {
      var ev = [['commit', 'Commit pushed', 'Tests passed \u00b7 payments-api', '2 min'], ['merge', 'Pull request reviewed', 'Design feedback captured', '9 min'], ['alert', 'Incident handled', 'Root cause written down', '1 h'], ['chat', 'Standup notes read', 'Decisions tracked', '3 h']];
      return app('<div class="sx-pad"><section class="sx-card sx-feedb"><header><b>Evidence</b>' + status('matching', 'evidence', 'Reading live') + '</header><ol>' +
        ev.map(function (e, i) {
          return '<li data-at="' + i + '"><span class="sx-ico-t">' + ic(e[0], 20) + '</span><span class="sx-row-t"><b>' + e[1] + '</b><small>' + e[2] + '</small></span><span class="sx-mono">' + e[3] + '</span></li>';
        }).join('') + '</ol><div class="sx-stats">' +
        '<div><span class="sx-mono">Commits</span><b data-txt=' + J(['48,196', '48,197', '48,198', '48,199', '48,200+']) + '>48,196</b></div>' +
        '<div><span class="sx-mono">Reviews</span><b data-txt=' + J(['9,398', '9,398', '9,399', '9,399', '9,400+']) + '>9,398</b></div>' +
        '<div><span class="sx-mono">Meetings</span><b data-txt=' + J(['1,848', '1,848', '1,848', '1,849', '1,850+']) + '>1,848</b></div></div></section></div>', 'sx-sky');
    }
  };

  /* One engineering profile, five scores from real work. */
  D.profile = {
    once: true,
    n: 6, dt: 800, hold: 4500, label: 'An engineering profile with five scores from real work: architecture 88, root cause 91, incident response 89, idea generation 86, code review 85',
    html: function () {
      var r = [['Architecture', 88], ['Root cause', 91], ['Incidents', 89], ['Ideas', 86], ['Code review', 85]];
      return app('<div class="sx-pad"><section class="sx-card sx-profb"><div class="sx-who">' + av('nour-adel', 2) + '<span><b>Nour Adel</b><small>Engineering profile</small></span>' +
        '<span class="sx-tag">' + badge('strong-evidence', 1) + 'Strong evidence</span></div><ul class="sx-rows">' +
        r.map(function (x, i) {
          var w = []; for (var k = 0; k < 6; k++) w.push(k > i ? x[1] : 0);
          return '<li><span>' + x[0] + '</span>' + bits(w) + '<b data-count=' + J(w) + '>0</b></li>';
        }).join('') + '</ul><p class="sx-mono sx-src">From 48,200 commits and 9,400 reviews</p></section></div>', 'sx-sky');
    }
  };

  /* A single proof, for the four confidence cards. Reads its numbers from the element. */
  D.dim = {
    once: true,
    n: 3, dt: 900, hold: 5000, label: '',
    html: function (el) {
      var v = +el.getAttribute('data-v') || 0, from = el.getAttribute('data-from');
      return '<div class="sx-dim"><span class="sx-ico-t">' + ic(el.getAttribute('data-icon') || 'score', 20) + '</span>' +
        '<div class="sx-score"><strong data-count=' + J([0, v]) + '>0</strong>' + bits([0, v]) + '</div>' +
        '<p data-at="2">' + (from ? '<span class="sx-mono">' + from + '</span>' : '') + (el.getAttribute('data-line') || '') + '</p></div>';
    }
  };

  /* The tools a team already uses, in sync. */
  D.sync = {
    n: 5, dt: 1200, hold: 2400, label: 'Spotalents in sync with your repositories, project boards, pipelines and team chat',
    html: function () {
      var t = [['branch', 'Repositories', 'Commit read'], ['list', 'Project boards', 'Sprint updated'], ['bolt', 'CI pipelines', 'Build passed'], ['chat', 'Team chat', 'Decision logged']];
      return '<div class="sx-sync"><div class="sx-hub">' + tile() + '<b>Spotalents</b><span class="sx-mono" data-txt=' + J(['Listening'].concat(t.map(function (x) { return x[2]; }))) + '>Listening</span></div>' +
        t.map(function (x, i) {
          return '<div class="sx-tool sx-t' + i + '" data-set=' + J(['data-a', [0, 1, 2, 3, 4].map(function (k) { return k === i + 1 ? '1' : '0'; })]) + '><span class="sx-ico-t">' + ic(x[0], 20) + '</span><b>' + x[1] + '</b><i class="sx-wire"></i></div>';
        }).join('') + '</div>';
    }
  };

  /* Audited results as bars. */
  D.bars = {
    once: true,
    n: 5, dt: 800, hold: 5000, label: 'Audited results: repository telemetry 84, architecture match 91, sprint velocity 96, milestone delivery 99',
    html: function () {
      var r = [['Repository telemetry', 84, 'Commit cadence, review cycles and merges across repos.'], ['Architecture match', 91, 'System design depth, stack fit and clean code.'], ['Sprint velocity', 96, 'Story points delivered by matched engineers.'], ['Milestone delivery', 99, 'On-time features backed by production telemetry.']];
      return '<div class="sx-barsw"><ol class="sx-bars">' + r.map(function (x, i) {
        var w = []; for (var k = 0; k < 5; k++) w.push(k > i ? x[1] : 0);
        return '<li' + (i === 2 ? ' class="sx-lead"' : '') + '><span class="sx-blabel">' + x[0] + '</span><span class="sx-btrack"><span class="sx-fill" data-w=' + J(w) + '><b>' + x[1] + '%</b></span></span><small>' + x[2] + '</small></li>';
      }).join('') + '</ol></div>';
    }
  };

  /* You stay in control: every step is visible, and the seat waits for you. */
  D.control = {
    n: 7, dt: 1000, hold: 3800, label: 'Every check is shown as it happens, and nothing starts before you approve the seat',
    html: function () {
      var s = ['Code read', 'Benchmarks checked', 'Sprint goals set'];
      return app(thread(
        ask('Find a backend lead for the shop', 0) +
        s.map(function (x, i) { return step(x, i + 1, i + 2); }).join('') +
        '<section class="sx-card sx-needs sx-grow" data-at="4" data-anchor><div class="sx-row">' + av('omar-mansour', 2) +
        '<span class="sx-row-t"><b>Approve the seat for Omar Mansour</b><small>Backend lead \u00b7 Go, Postgres</small></span></div>' +
        '<div class="sx-actions"><span class="sx-swap"><span data-only="4,5">' + status('review', 'flag', 'Your call') + '</span><span data-at="6">' + status('approved', 'check', 'Approved by you') + '</span></span>' +
        '<span class="sx-swap"><span data-only="4,5" class="sx-btn sx-main" data-hot="5" data-go="6">Approve seat</span><span data-at="6" class="sx-mono">Terms agreed within 48 hours</span></span></div></section>',
        composer(null)), 'sx-phone');
    }
  };

  // ---------------------------------------------------------------- engine
  function parse(el, k) { var a = el.getAttribute(k); if (a === null) return null; try { return JSON.parse(a); } catch (e) { return null; } }
  function pick(a, k) { return a[Math.min(k, a.length - 1)]; }
  function count(e, to) {
    var from = +(e.__v || 0);
    e.__v = to;
    if (RM || from === to) { e.textContent = to; return; }
    var t0 = performance.now(), d = 600;
    (function f(t) {
      var p = Math.min(1, Math.max(0, (t - t0) / d)), q = 1 - Math.pow(1 - p, 3);
      e.textContent = Math.round(from + (to - from) * q);
      if (p < 1 && e.__v === to) requestAnimationFrame(f);
    })(t0);
  }
  function show(root, k) {
    root.setAttribute('data-k', k);
    var els = root.querySelectorAll('[data-at],[data-only],[data-hot],[data-txt],[data-count],[data-w],[data-bits],[data-set],[data-days]');
    for (var i = 0; i < els.length; i++) {
      var e = els[i], v;
      if ((v = e.getAttribute('data-at')) !== null) e.classList.toggle('on', k >= +v);
      if ((v = e.getAttribute('data-only')) !== null) e.classList.toggle('on', v.split(',').indexOf(String(k)) >= 0);
      if ((v = e.getAttribute('data-hot')) !== null) e.classList.toggle('hot', k >= +v);
      if ((v = parse(e, 'data-txt'))) e.textContent = pick(v, k);
      if ((v = parse(e, 'data-count'))) count(e, pick(v, k));
      if ((v = parse(e, 'data-w'))) e.style.width = pick(v, k) + '%';
      if ((v = parse(e, 'data-set'))) e.setAttribute(v[0], pick(v[1], k));
      if ((v = parse(e, 'data-days'))) {
        var dn = pick(v, k), du = e.querySelectorAll('u');
        for (var dj = 0; dj < du.length; dj++) du[dj].classList.toggle('on', dj < dn);
      }
      if ((v = parse(e, 'data-bits'))) {
        var n = Math.round(pick(v, k) / 10), u = e.querySelectorAll('u');
        for (var j = 0; j < u.length; j++) u[j].classList.toggle('on', j < n);
      }
    }
    var it0 = root.__it; if (it0 && it0.d.after) it0.d.after(root, k);
    // Chat threads: keep the newest card's top in view, the way the product scrolls.
    var th = root.querySelector('.sx-thread');
    if (th) {
      var a = root.querySelectorAll('.sx-thread [data-anchor].on'), last = a[a.length - 1];
      var y = (k === 0 || !last) ? 0 : Math.max(0, last.offsetTop - 12);
      if (th.scrollTo) th.scrollTo({ top: y, behavior: RM ? 'auto' : 'smooth' }); else th.scrollTop = y;
    }
  }

  var items = [], PAUSE = 9000;
  // A calm pace: a step stays on screen long enough to read it, and the last step holds before a loop starts again.
  function stepMs(d) { return Math.max(1900, d.dt * 1.6); }
  function holdMs(d) { return Math.max(6500, (d.hold || 3000) * 1.5); }
  // Draw a demo into its element. A visitor can open another demo in place; the first one stays its home.
  function paint(it, d, toStart) {
    var el = it.el;
    it.d = d; it.k = RM && !toStart ? d.n - 1 : 0;
    el.className = el.className.replace(/\s*\bu-[\w-]+/g, '');
    el.innerHTML = d.html(el);
    var all = el.querySelectorAll('*');
    for (var i = 0; i < all.length; i++) all[i].setAttribute('aria-hidden', 'true');
    el.classList.toggle('sd-away', it.home !== d);
    show(el, it.k);
  }
  function mount(el) {
    var d = D[el.getAttribute('data-demo')];
    if (!d || el.__it) return null;
    el.classList.add('sd');
    el.setAttribute('role', 'img');
    if (!el.getAttribute('aria-label') && d.label) el.setAttribute('aria-label', d.label);
    var it = { el: el, d: d, home: d, k: 0, on: false, next: 0, held: false };
    el.__it = it;
    paint(it, d);
    items.push(it);
    // Play: press a button, open a row, ask another question, go back with the logo, or replay from the composer.
    el.addEventListener('click', function (e) {
      var t = e.target && e.target.closest ? e.target.closest('[data-go],[data-switch],[data-toggle],[data-act],[data-back],.sx-composer') : null;
      if (!t || !el.contains(t)) return;
      var v, quick = false;
      if ((v = t.getAttribute('data-act')) !== null && it.d.act) it.d.act(el, v, e);
      if ((v = t.getAttribute('data-go')) !== null) it.k = +v;
      else if ((v = t.getAttribute('data-switch')) !== null && D[v]) { paint(it, D[v], true); quick = true; }
      else if (t.hasAttribute('data-back')) { if (it.d !== it.home) paint(it, it.home); }
      else if (t.classList.contains('sx-composer')) { it.k = 0; quick = true; }
      if (t.hasAttribute('data-toggle')) t.classList.toggle('open');
      show(el, it.k);
      it.next = performance.now() + (quick && !RM ? stepMs(it.d) : PAUSE);
      it.held = true;
      wake();
    });
    return it;
  }

  var running = 0;
  function loop(now) {
    var any = false;
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (!it.on || RM) continue;
      any = true;
      if (now >= it.next) {
        // A count moves once: demos marked "once" stop on their last step until a visitor plays with them.
        if (it.d.once && !it.held && it.k >= it.d.n - 1) { it.next = Infinity; continue; }
        it.k = it.k + 1 >= it.d.n ? 0 : it.k + 1;
        if (it.k === 0) {
          if (it.held && it.d !== it.home) paint(it, it.home, true);
          it.held = false;
          it.el.className = it.el.className.replace(/\s*\bu-[\w-]+/g, '');
          it.el.__wk = null; it.el.__picU = null;
        }
        show(it.el, it.k);
        it.next = now + (it.k === it.d.n - 1 ? holdMs(it.d) : stepMs(it.d));
      }
    }
    running = any ? requestAnimationFrame(loop) : 0;
  }
  function wake() { if (!running && !RM) running = requestAnimationFrame(loop); }

  function init() {
    var els = document.querySelectorAll('[data-demo]');
    if (!els.length) return;
    var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var it = e.target.__it; if (!it) return;
        var was = it.on; it.on = e.isIntersecting && e.intersectionRatio >= 0.4;
        if (it.on && !was) { it.next = performance.now() + stepMs(it.d); wake(); }
      });
    }, { threshold: [0, 0.4, 0.7] }) : null;
    for (var i = 0; i < els.length; i++) {
      var it = mount(els[i]);
      if (!it) continue;
      if (io) io.observe(els[i]); else it.on = true;
    }
    if (!io) wake();
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { cancelAnimationFrame(running); running = 0; } else wake();
    });
    if (mq && mq.addEventListener) mq.addEventListener('change', function (e) {
      RM = e.matches;
      items.forEach(function (it) { if (RM) { it.k = it.d.n - 1; show(it.el, it.k); } });
      if (!RM) wake();
    });
  }
  window.SpotDemos = { D: D, show: show, init: init };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
