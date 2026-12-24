---
title: "Building a Home Assistant Integration for ShineMonitor Solar Plants"
seoTitle: "Home Assistant ShineMonitor Solar Integration"
description: "Reverse-engineering the Eybond ShineMonitor API for Home Assistant: SHA-1 signing, 5-minute polling, dynamic sensors, and overnight handling."
date: "2026-08-18"
updated: "2026-12-22"
image: "/images/blog/og/home-assistant-shinemonitor-solar-integration.png"
tags: ["home-assistant", "solar", "python", "reverse-engineering", "open-source"]
draft: false
---

Solar inverters that report to [shinemonitor.com](https://shinemonitor.com/) only come with an old jQuery web dashboard and no official Home Assistant integration. I wrote [ha-shinemonitor](https://github.com/tarun7singh/ha-shinemonitor) so plant energy totals, PV telemetry, and alarms show up in Home Assistant's Energy Dashboard.

The same backend (Eybond's Shine cloud) is used by WatchPower, SmartESS, SolarPower, and Dessmonitor. Only the `company-key` parameter changes between portals.

## Request signing

Every observed request is a `GET` to `https://web.shinemonitor.com/public/` with a SHA-1 `sign` query parameter. The parameters in the URL must match the signed string in the exact same order:

```text
GET https://web.shinemonitor.com/public/?sign=<sha1>&salt=<ms>&[token=<hex>&]action=<action>&...&i18n=en_US&lang=en_US
```

For login, before you have a token:

```text
pwdSha1 = SHA1(password_utf8)
action_suffix = "&action=auth&usr=" + USR + "&company-key=" + CK
sign = SHA1(salt + pwdSha1 + action_suffix)
```

For calls after login:

```text
action_suffix = "&action=<action>&<k1=v1>&...&i18n=en_US&lang=en_US"
sign = SHA1(salt + secret + token + action_suffix)
```

In `custom_components/shinemonitor/api.py`, `_encode_params` keeps `,` and `:` literal so the encoded query string matches what the browser sends:

```python
@staticmethod
def _encode_params(params: list[tuple[str, str]]) -> str:
    return urllib.parse.urlencode(params, safe=",:", quote_via=urllib.parse.quote)

def _build_url(
    self,
    action: str,
    extra: list[tuple[str, str]],
    *,
    authenticated: bool,
) -> str:
    salt = str(int(time.time() * 1000))
    if authenticated:
        body = [("action", action), *extra, ("i18n", "en_US"), ("lang", "en_US")]
    else:
        body = [("action", action), *extra]
    suffix = "&" + self._encode_params(body)

    if authenticated:
        assert self._session is not None
        sign = self._sha1(salt + self._session.secret + self._session.token + suffix)
        head = f"sign={sign}&salt={salt}&token={self._session.token}"
    else:
        sign = self._sha1(salt + self.pwd_sha1 + suffix)
        head = f"sign={sign}&salt={salt}"

    return f"{self.base_url}?{head}{suffix}"
```

Each response includes an `x-eybond-action` header and wraps the payload in the same JSON envelope:

```json
{ "err": 0, "desc": "ERR_NONE", "dat": { ... } }
```

Two non-zero codes happen during normal operation:

- `err: 12` (`ERR_NO_RECORD`): empty result, which is common at night when the inverter goes offline.
- `err: 264` (`ERR_NOT_FOUND_DEVICE_WARNING`): no active alarms.

## Polling every 5 minutes

The datalogger uploads roughly every 5 minutes (`datFetch=300`), so the default poll interval is 300 seconds. Polling faster only returns the same cached cloud reading.

Each poll runs four calls:

1. `queryPlantDeviceStatus` to get `status` and `comStatus` for each device.
2. `queryDeviceRealLastData` only for devices with `comStatus=1`.
3. `queryPlantDeviceDesignatedInformation` for `energy_today` and `energy_total`, which stay available even when the inverter stops reporting overnight.
4. `webQueryPlantsWarning` for plant alarms.

![ShineCoordinator 300-second polling flow showing comStatus gating and normal overnight error codes](/images/blog/shinemonitor-poll-flow.webp)

One detail that tripped me up early: `comStatus` indicates whether the cloud is getting fresh data, while `status` is the alarm flag (`0` normal, `1` alarm). In `coordinator.py`, realtime fetches only run when `dev.com_status == 1`:

```python
realtime_tasks: dict[str, Any] = {}
for dev in data.devices:
    if dev.com_status == 1:
        realtime_tasks[dev.sn] = self.client.query_device_real_last_data(
            pn=dev.collector_pn,
            devcode=dev.devcode,
            sn=dev.sn,
            devaddr=dev.devaddr,
            date=today,
        )
if realtime_tasks:
    results = await asyncio.gather(
        *realtime_tasks.values(), return_exceptions=True
    )
    for sn, result in zip(realtime_tasks.keys(), results, strict=True):
        if isinstance(result, Exception):
            _LOGGER.debug("realtime fetch for %s failed: %s", sn, result)
            continue
        data.realtime[sn] = result

energy_rows = await self.client.query_plant_device_designated_information(
    self.plantid, DEVTYPE_GRID_TIE, "energy_today,energy_total"
)
data.energy = {row["sn"]: row for row in energy_rows if row.get("sn")}
```

Notice also that the date-keyed endpoints use the collector's `timezone` offset rather than the Home Assistant host clock. For plants east of UTC, `date.today()` asks for the wrong day for several hours around midnight.

## Discovering sensors dynamically

Inverter models expose different field lists, so the integration reads fields from `queryPlantDeviceChartsFieldsByType` instead of hardcoding them. On a standard grid-tie inverter that covers PV1/PV2/PV3 voltage and current, grid phase voltages and currents (R/S/T and line RS/ST/TR), grid frequency, bus voltage, ambient and radiator temperatures, and active/apparent/reactive power, plus `online` and `communicating` binary sensors.

Each raw API unit string maps to Home Assistant device and state classes in `sensor.py`:

```python
def _unit_spec(raw_unit: str | None, field_name: str) -> UnitSpec:
    unit = (raw_unit or "").strip()
    name_l = (field_name or "").lower()

    if unit in ("V",):
        return UnitSpec(UnitOfElectricPotential.VOLT, SensorDeviceClass.VOLTAGE, SensorStateClass.MEASUREMENT)
    if unit in ("A",):
        return UnitSpec(UnitOfElectricCurrent.AMPERE, SensorDeviceClass.CURRENT, SensorStateClass.MEASUREMENT)
    if unit in ("W",):
        return UnitSpec(UnitOfPower.WATT, SensorDeviceClass.POWER, SensorStateClass.MEASUREMENT)
    if unit.upper() in ("HZ",):
        return UnitSpec(UnitOfFrequency.HERTZ, SensorDeviceClass.FREQUENCY, SensorStateClass.MEASUREMENT)
    if unit in ("°C", "C"):
        return UnitSpec(UnitOfTemperature.CELSIUS, SensorDeviceClass.TEMPERATURE, SensorStateClass.MEASUREMENT)
    if unit in ("kWh",):
        state = (
            SensorStateClass.TOTAL_INCREASING
            if any(k in name_l for k in ("total", "today", "energy"))
            else SensorStateClass.MEASUREMENT
        )
        return UnitSpec(UnitOfEnergy.KILO_WATT_HOUR, SensorDeviceClass.ENERGY, state)
    return UnitSpec(unit or None, None, None)
```

For a ready-made Lovelace card, `docs/dashboard.yaml` includes a gauge and a 5-minute power curve:

```yaml
- type: gauge
  name: Current output
  entity: sensor.home_current_power
  min: 0
  max: 5000
  severity:
    green: 1000
    yellow: 300
    red: 0

- type: statistics-graph
  title: Real-time power (today)
  chart_type: line
  period: 5minute
  stat_types:
    - mean
  days_to_show: 1
  entities:
    - sensor.home_current_power
```

## Limitations in v1

- Read-only. It does not write inverter settings.
- The password is stored as SHA-1 because that is the credential the API accepts. Use a dedicated password if you care about local config storage.
- Updates are capped by the datalogger's 5-minute upload cadence.

The full API spec and captured payload shapes are in [docs/shinemonitor-api.md](https://github.com/tarun7singh/ha-shinemonitor/blob/main/docs/shinemonitor-api.md). The structure draws from `andreas-glaser/ha-dessmonitor` (MIT), and the repository installs as a custom HACS integration: [tarun7singh/ha-shinemonitor](https://github.com/tarun7singh/ha-shinemonitor).
