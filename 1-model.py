"""winter-sun: does a flat get the winter sun it needs, or only the summer sun it does not?

The geometry everybody in a dense city lives with: a window facing a street, and
a building directly across it. That building is a wall parallel to the facade, so
its top edge sits at a fixed elevation angle from the window. Sun below that angle
and in front of the window is blocked; sun above it lands on the glass.

The model puts the sun in the sky with the NOAA equations, walks the year in
ten-minute steps, and counts the direct sun that actually reaches the glass.

Standard library only. model.js is the same model in JavaScript for the page.
"""

import math
from dataclasses import dataclass

RAD = math.pi / 180.0
DEG = 180.0 / math.pi

CITIES = {
    "cairo": {"ar": "القاهرة", "en": "Cairo", "lat": 30.0444, "lon": 31.2357, "tz": 2.0},
    "alexandria": {"ar": "الإسكندرية", "en": "Alexandria", "lat": 31.2001, "lon": 29.9187, "tz": 2.0},
    "aswan": {"ar": "أسوان", "en": "Aswan", "lat": 24.0889, "lon": 32.8998, "tz": 2.0},
}

MONTH_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
MONTH_START = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334]


@dataclass
class Window:
    facing: float       # azimuth the window looks toward, degrees clockwise from north
    street: float       # metres from the facade to the building across the street
    wall: float         # metres, that building's height above street level
    sill: float = 4.0   # metres, window height above street level


def solar_position(lat, lon, tz, day, hour):
    """Altitude and azimuth in degrees. NOAA fractional-year equations."""
    gamma = 2.0 * math.pi / 365.0 * (day - 1 + (hour - 12.0) / 24.0)
    eqtime = 229.18 * (0.000075
                       + 0.001868 * math.cos(gamma)
                       - 0.032077 * math.sin(gamma)
                       - 0.014615 * math.cos(2 * gamma)
                       - 0.040849 * math.sin(2 * gamma))
    decl = (0.006918
            - 0.399912 * math.cos(gamma)
            + 0.070257 * math.sin(gamma)
            - 0.006758 * math.cos(2 * gamma)
            + 0.000907 * math.sin(2 * gamma)
            - 0.002697 * math.cos(3 * gamma)
            + 0.001480 * math.sin(3 * gamma))
    time_offset = eqtime + 4.0 * lon - 60.0 * tz
    tst = hour * 60.0 + time_offset
    ha = (tst / 4.0 - 180.0) * RAD

    cos_zen = (math.sin(lat * RAD) * math.sin(decl)
               + math.cos(lat * RAD) * math.cos(decl) * math.cos(ha))
    cos_zen = max(-1.0, min(1.0, cos_zen))
    zen = math.acos(cos_zen)
    alt = 90.0 - zen * DEG

    sin_zen = math.sin(zen)
    if sin_zen < 1e-9:
        az = 180.0
    else:
        cos_az = ((math.sin(decl) - math.sin(lat * RAD) * math.cos(zen))
                  / (math.cos(lat * RAD) * sin_zen))
        cos_az = max(-1.0, min(1.0, cos_az))
        az = math.acos(cos_az) * DEG
        if ha > 0:
            az = 360.0 - az
    return alt, az


def declination_deg(day, hour=12.0):
    gamma = 2.0 * math.pi / 365.0 * (day - 1 + (hour - 12.0) / 24.0)
    return (0.006918
            - 0.399912 * math.cos(gamma)
            + 0.070257 * math.sin(gamma)
            - 0.006758 * math.cos(2 * gamma)
            + 0.000907 * math.sin(2 * gamma)
            - 0.002697 * math.cos(3 * gamma)
            + 0.001480 * math.sin(3 * gamma)) * DEG


def obstruction_angle(win):
    """Elevation angle of the top of the building across the street, degrees."""
    rise = win.wall - win.sill
    if win.street <= 0:
        return 90.0
    if rise <= 0:
        return -90.0
    return math.atan(rise / win.street) * DEG


def sun_reaches(win, alt, az, obs):
    """True when direct sun lands on the glass."""
    if alt <= 0.0:
        return False
    delta = (az - win.facing + 180.0) % 360.0 - 180.0
    if abs(delta) >= 90.0:
        return False          # the sun is behind the facade
    return alt > obs


def day_sun_hours(win, lat, lon, tz, day, step=1.0 / 6.0):
    """Hours of direct sun on the glass for one day."""
    obs = obstruction_angle(win)
    lit = 0.0
    t = 0.0
    while t < 24.0:
        alt, az = solar_position(lat, lon, tz, day, t)
        if sun_reaches(win, alt, az, obs):
            lit += step
        t += step
    return lit


def open_sky_hours(win, lat, lon, tz, day, step=1.0 / 6.0):
    """Hours the same glass would get with nothing across the street."""
    free = Window(win.facing, win.street, win.sill, win.sill)
    return day_sun_hours(free, lat, lon, tz, day, step)


def monthly_hours(win, city, step=1.0 / 6.0):
    """Average sun hours per day, for each month."""
    c = CITIES[city]
    out = []
    for m in range(12):
        total = 0.0
        for d in range(MONTH_DAYS[m]):
            total += day_sun_hours(win, c["lat"], c["lon"], c["tz"], MONTH_START[m] + d + 1, step)
        out.append(total / MONTH_DAYS[m])
    return out


def monthly_open_sky(win, city, step=1.0 / 6.0):
    c = CITIES[city]
    out = []
    for m in range(12):
        total = 0.0
        for d in range(MONTH_DAYS[m]):
            total += open_sky_hours(win, c["lat"], c["lon"], c["tz"], MONTH_START[m] + d + 1, step)
        out.append(total / MONTH_DAYS[m])
    return out


def noon_altitude(city, month_index, day_of_month=15):
    c = CITIES[city]
    day = MONTH_START[month_index] + day_of_month
    best = -90.0
    for i in range(0, 24 * 6):
        alt, _ = solar_position(c["lat"], c["lon"], c["tz"], day, i / 6.0)
        best = max(best, alt)
    return best


def summary(win, city):
    """The numbers the page shows."""
    c = CITIES[city]
    hours = monthly_hours(win, city)
    free = monthly_open_sky(win, city)
    winter_idx = [11, 0, 1]
    summer_idx = [5, 6, 7]
    winter = sum(hours[i] for i in winter_idx) / 3.0
    summer = sum(hours[i] for i in summer_idx) / 3.0
    free_winter = sum(free[i] for i in winter_idx) / 3.0
    free_summer = sum(free[i] for i in summer_idx) / 3.0
    return {
        "monthly": hours,
        "monthly_open": free,
        "winter": winter,
        "summer": summer,
        "free_winter": free_winter,
        "free_summer": free_summer,
        "got_winter": 0.0 if free_winter <= 0 else winter / free_winter,
        "got_summer": 0.0 if free_summer <= 0 else summer / free_summer,
        "obstruction": obstruction_angle(win),
        "noon_winter": noon_altitude(city, 0),
        "noon_summer": noon_altitude(city, 6),
    }


PRESETS = {
    "downtown": {"ar": "وسط البلد", "en": "downtown", "w": Window(180.0, 12.0, 18.0)},
    "newcity": {"ar": "مدينة جديدة", "en": "new city", "w": Window(180.0, 28.0, 15.0)},
    "north": {"ar": "شقة بحري", "en": "north facing", "w": Window(0.0, 12.0, 18.0)},
    "tower": {"ar": "برج قصادك", "en": "tower opposite", "w": Window(180.0, 10.0, 40.0)},
    "corner": {"ar": "على الناصية", "en": "on the corner", "w": Window(135.0, 22.0, 12.0)},
}


if __name__ == "__main__":
    for key, pr in PRESETS.items():
        s = summary(pr["w"], "cairo")
        print(f"{pr['en']:<16} winter {s['winter']:.1f} h/day ({s['got_winter']*100:.0f}% of open sky), "
              f"summer {s['summer']:.1f} h/day ({s['got_summer']*100:.0f}%), "
              f"wall angle {s['obstruction']:.1f} deg")
