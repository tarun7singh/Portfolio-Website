---
title: "Building a Home Assistant Integration for ShineMonitor Solar Plants"
description: "Notes from reverse-engineering the Eybond ShineMonitor web API: SHA-1 request signing, 5-minute polling, dynamic sensor discovery, and overnight offline handling."
date: "2026-12-22"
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

## Discovering sensors dynamically

Inverter models expose different field lists, so the integration reads fields from `queryPlantDeviceChartsFieldsByType` instead of hardcoding them. On a standard grid-tie inverter that covers PV1/PV2/PV3 voltage and current, grid phase voltages and currents (R/S/T and line RS/ST/TR), grid frequency, bus voltage, ambient and radiator temperatures, and active/apparent/reactive power, plus `online` and `communicating` binary sensors.

## Limitations in v1

- Read-only. It does not write inverter settings.
- The password is stored as SHA-1 because that is the credential the API accepts. Use a dedicated password if you care about local config storage.
- Updates are capped by the datalogger's 5-minute upload cadence.

The full API spec and captured payload shapes are in [docs/shinemonitor-api.md](https://github.com/tarun7singh/ha-shinemonitor/blob/main/docs/shinemonitor-api.md). The structure draws from `andreas-glaser/ha-dessmonitor` (MIT), and the repository installs as a custom HACS integration: [tarun7singh/ha-shinemonitor](https://github.com/tarun7singh/ha-shinemonitor).
