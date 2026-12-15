/* winter-sun: the same model as model.py, in the browser.
 *
 * A window faces a street. The building across it is a wall parallel to the
 * facade, so its top edge sits at a fixed elevation angle from the window.
 * Sun below that angle, and in front of the window, is blocked.
 */
(function (root) {
  'use strict';

  var RAD = Math.PI / 180, DEG = 180 / Math.PI;

  var CITIES = {
    cairo: { ar: 'القاهرة', en: 'Cairo', lat: 30.0444, lon: 31.2357, tz: 2.0 },
    alexandria: { ar: 'الإسكندرية', en: 'Alexandria', lat: 31.2001, lon: 29.9187, tz: 2.0 },
    aswan: { ar: 'أسوان', en: 'Aswan', lat: 24.0889, lon: 32.8998, tz: 2.0 }
  };

  var MONTH_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  var MONTH_START = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];

  function solarPosition(lat, lon, tz, day, hour) {
    var gamma = 2 * Math.PI / 365 * (day - 1 + (hour - 12) / 24);
    var eqtime = 229.18 * (0.000075
      + 0.001868 * Math.cos(gamma)
      - 0.032077 * Math.sin(gamma)
      - 0.014615 * Math.cos(2 * gamma)
      - 0.040849 * Math.sin(2 * gamma));
    var decl = 0.006918
      - 0.399912 * Math.cos(gamma)
      + 0.070257 * Math.sin(gamma)
      - 0.006758 * Math.cos(2 * gamma)
      + 0.000907 * Math.sin(2 * gamma)
      - 0.002697 * Math.cos(3 * gamma)
      + 0.001480 * Math.sin(3 * gamma);
    var offset = eqtime + 4 * lon - 60 * tz;
    var tst = hour * 60 + offset;
    var ha = (tst / 4 - 180) * RAD;

    var cosZen = Math.sin(lat * RAD) * Math.sin(decl)
      + Math.cos(lat * RAD) * Math.cos(decl) * Math.cos(ha);
    cosZen = Math.max(-1, Math.min(1, cosZen));
    var zen = Math.acos(cosZen);
    var alt = 90 - zen * DEG;

    var sinZen = Math.sin(zen), az;
    if (sinZen < 1e-9) {
      az = 180;
    } else {
      var cosAz = (Math.sin(decl) - Math.sin(lat * RAD) * Math.cos(zen)) / (Math.cos(lat * RAD) * sinZen);
      cosAz = Math.max(-1, Math.min(1, cosAz));
      az = Math.acos(cosAz) * DEG;
      if (ha > 0) az = 360 - az;
    }
    return { alt: alt, az: az };
  }

  function obstructionAngle(w) {
    var rise = w.wall - w.sill;
    if (w.street <= 0) return 90;
    if (rise <= 0) return -90;
    return Math.atan(rise / w.street) * DEG;
  }

  function sunReaches(w, alt, az, obs) {
    if (alt <= 0) return false;
    var delta = ((az - w.facing + 180) % 360 + 360) % 360 - 180;
    if (Math.abs(delta) >= 90) return false;
    return alt > obs;
  }

  function daySunHours(w, c, day, step) {
    step = step || (1 / 6);
    var obs = obstructionAngle(w), lit = 0, t, p;
    for (t = 0; t < 24; t += step) {
      p = solarPosition(c.lat, c.lon, c.tz, day, t);
      if (sunReaches(w, p.alt, p.az, obs)) lit += step;
    }
    return lit;
  }

  function openSkyHours(w, c, day, step) {
    var free = { facing: w.facing, street: w.street, wall: w.sill, sill: w.sill };
    return daySunHours(free, c, day, step);
  }

  function monthly(w, city, openSky) {
    var c = CITIES[city], out = [], m, d, total;
    for (m = 0; m < 12; m++) {
      total = 0;
      for (d = 0; d < MONTH_DAYS[m]; d++) {
        total += openSky
          ? openSkyHours(w, c, MONTH_START[m] + d + 1)
          : daySunHours(w, c, MONTH_START[m] + d + 1);
      }
      out.push(total / MONTH_DAYS[m]);
    }
    return out;
  }

  function summary(w, city) {
    var hours = monthly(w, city, false);
    var free = monthly(w, city, true);
    var winterIdx = [11, 0, 1], summerIdx = [5, 6, 7], i;
    var winter = 0, summer = 0, freeWinter = 0, freeSummer = 0;
    for (i = 0; i < 3; i++) {
      winter += hours[winterIdx[i]];
      summer += hours[summerIdx[i]];
      freeWinter += free[winterIdx[i]];
      freeSummer += free[summerIdx[i]];
    }
    winter /= 3; summer /= 3; freeWinter /= 3; freeSummer /= 3;
    return {
      monthly: hours,
      monthlyOpen: free,
      winter: winter,
      summer: summer,
      freeWinter: freeWinter,
      freeSummer: freeSummer,
      gotWinter: freeWinter <= 0 ? 0 : winter / freeWinter,
      gotSummer: freeSummer <= 0 ? 0 : summer / freeSummer,
      obstruction: obstructionAngle(w)
    };
  }

  var PRESETS = {
    downtown: { ar: 'وسط البلد', en: 'downtown', w: { facing: 180, street: 12, wall: 18, sill: 4 } },
    newcity: { ar: 'مدينة جديدة', en: 'new city', w: { facing: 180, street: 28, wall: 15, sill: 4 } },
    north: { ar: 'شقة بحري', en: 'north facing', w: { facing: 0, street: 12, wall: 18, sill: 4 } },
    tower: { ar: 'برج قصادك', en: 'tower opposite', w: { facing: 180, street: 10, wall: 40, sill: 4 } },
    corner: { ar: 'على الناصية', en: 'on the corner', w: { facing: 135, street: 22, wall: 12, sill: 4 } }
  };

  var api = {
    RAD: RAD, DEG: DEG, CITIES: CITIES, MONTH_DAYS: MONTH_DAYS, MONTH_START: MONTH_START,
    solarPosition: solarPosition, obstructionAngle: obstructionAngle, sunReaches: sunReaches,
    daySunHours: daySunHours, openSkyHours: openSkyHours, monthly: monthly,
    summary: summary, PRESETS: PRESETS
  };

  root.MS = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : this);
