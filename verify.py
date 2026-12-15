"""Checks for the winter-sun model. Run: python3 verify.py"""

import math
import random

import model as M

FAILED = []


def check(name, ok, detail=""):
    print(("PASS  " if ok else "FAIL  ") + name + (("  " + detail) if detail else ""))
    if not ok:
        FAILED.append(name)


def test_declination():
    june = M.declination_deg(172)
    dec = M.declination_deg(355)
    eq = M.declination_deg(80)
    check("declination on 21 June is near +23.44 deg", abs(june - 23.44) < 0.15, f"{june:.2f}")
    check("declination on 21 December is near -23.44 deg", abs(dec + 23.44) < 0.15, f"{dec:.2f}")
    check("declination near the equinox is near 0", abs(eq) < 1.0, f"{eq:.2f}")


def test_noon_altitude():
    worst = 0.0
    for city, c in M.CITIES.items():
        for month in range(12):
            day = M.MONTH_START[month] + 15
            best = -90.0
            for i in range(0, 24 * 12):
                alt, _ = M.solar_position(c["lat"], c["lon"], c["tz"], day, i / 12.0)
                best = max(best, alt)
            expect = 90.0 - abs(c["lat"] - M.declination_deg(day))
            worst = max(worst, abs(best - expect))
    check("solar noon altitude equals 90 - |lat - declination|", worst < 0.1, f"worst {worst:.3f} deg")


def solar_noon_hour(c, day):
    """Local clock hour at which true solar time is 12:00."""
    gamma = 2.0 * math.pi / 365.0 * (day - 1)
    eqtime = 229.18 * (0.000075
                       + 0.001868 * math.cos(gamma)
                       - 0.032077 * math.sin(gamma)
                       - 0.014615 * math.cos(2 * gamma)
                       - 0.040849 * math.sin(2 * gamma))
    offset = eqtime + 4.0 * c["lon"] - 60.0 * c["tz"]
    return (720.0 - offset) / 60.0


def test_noon_azimuth():
    # Aswan in June has the sun almost overhead at noon, where azimuth has no
    # meaning, so the check only covers noons with a usable altitude.
    worst = 0.0
    checked = 0
    for city, c in M.CITIES.items():
        for month in range(12):
            day = M.MONTH_START[month] + 15
            alt, az = M.solar_position(c["lat"], c["lon"], c["tz"], day, solar_noon_hour(c, day))
            if alt > 85.0:
                continue
            checked += 1
            worst = max(worst, abs(az - 180.0))
    check("sun is due south at solar noon in Egypt", worst < 0.2,
          f"worst {worst:.2f} deg over {checked} noons")


def test_obstruction():
    w = M.Window(180.0, 12.0, 18.0)
    expect = math.degrees(math.atan((18.0 - 4.0) / 12.0))
    check("wall angle is atan((height - sill) / street)", abs(M.obstruction_angle(w) - expect) < 1e-9,
          f"{M.obstruction_angle(w):.3f}")
    high = M.Window(180.0, 12.0, 2.0)
    check("a wall below the window does not obstruct", M.obstruction_angle(high) == -90.0)


def test_sun_reaches():
    w = M.Window(180.0, 12.0, 18.0)
    obs = M.obstruction_angle(w)
    check("sun below the wall angle is blocked", not M.sun_reaches(w, obs - 1.0, 180.0, obs))
    check("sun above the wall angle gets through", M.sun_reaches(w, obs + 1.0, 180.0, obs))
    check("sun behind the facade never gets through", not M.sun_reaches(w, 80.0, 0.0, obs))
    check("sun below the horizon never gets through", not M.sun_reaches(w, -1.0, 180.0, obs))
    check("grazing sun at 89 deg azimuth is not counted", not M.sun_reaches(w, 80.0, 89.5, obs))


def test_monotonic_wall():
    rng = random.Random(11)
    bad = 0
    for _ in range(8):
        facing = rng.choice([0.0, 90.0, 135.0, 180.0, 225.0, 270.0])
        street = rng.uniform(6.0, 40.0)
        base = rng.uniform(8.0, 20.0)
        lo = M.summary(M.Window(facing, street, base), "cairo")
        hi = M.summary(M.Window(facing, street, base * 1.8), "cairo")
        if hi["winter"] > lo["winter"] + 1e-9 or hi["summer"] > lo["summer"] + 1e-9:
            bad += 1
    check("a taller building across the street never adds sun", bad == 0, f"{bad} violations")


def test_open_sky_is_upper_bound():
    rng = random.Random(5)
    bad = 0
    for _ in range(10):
        w = M.Window(rng.choice([0.0, 90.0, 180.0, 270.0]), rng.uniform(5.0, 30.0), rng.uniform(5.0, 40.0))
        s = M.summary(w, rng.choice(list(M.CITIES)))
        for got, free in zip(s["monthly"], s["monthly_open"]):
            if got > free + 1e-9:
                bad += 1
    check("blocked hours never exceed open-sky hours", bad == 0, f"{bad} violations")


def test_bounds_and_shapes():
    s = M.summary(M.PRESETS["downtown"]["w"], "cairo")
    check("monthly series has twelve months", len(s["monthly"]) == 12)
    check("hours stay within 0..24", all(0.0 <= h <= 24.0 for h in s["monthly"]))
    check("fraction of open sky stays within 0..1", 0.0 <= s["got_winter"] <= 1.0 and 0.0 <= s["got_summer"] <= 1.0)
    check("downtown winter sun is nearly all blocked", s["got_winter"] < 0.1, f"{s['got_winter']*100:.0f}%")
    check("downtown summer sun mostly gets through", s["got_summer"] > 0.7, f"{s['got_summer']*100:.0f}%")


def test_determinism():
    a = M.summary(M.PRESETS["tower"]["w"], "alexandria")["monthly"]
    b = M.summary(M.PRESETS["tower"]["w"], "alexandria")["monthly"]
    check("same inputs give the same year", a == b)


def test_orientation_matters():
    south = M.summary(M.Window(180.0, 20.0, 10.0), "cairo")
    north = M.summary(M.Window(0.0, 20.0, 10.0), "cairo")
    check("a north-facing window gets less winter sun than a south-facing one",
          north["winter"] < south["winter"], f"{north['winter']:.1f} vs {south['winter']:.1f}")
    check("a north-facing window gets less summer sun too",
          north["summer"] < south["summer"], f"{north['summer']:.1f} vs {south['summer']:.1f}")


if __name__ == "__main__":
    test_declination()
    test_noon_altitude()
    test_noon_azimuth()
    test_obstruction()
    test_sun_reaches()
    test_monotonic_wall()
    test_open_sky_is_upper_bound()
    test_bounds_and_shapes()
    test_determinism()
    test_orientation_matters()
    print()
    if FAILED:
        print(f"{len(FAILED)} check(s) failed")
        raise SystemExit(1)
    print("all checks passed")
