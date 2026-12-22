---
title: "Building a Home Assistant Integration for ShineMonitor Solar Plants"
description: "Reverse-engineering the Eybond ShineMonitor web API—SHA-1 request signing, dynamic sensor discovery, and handling offline inverters cleanly in Home Assistant."
date: "2026-12-22"
tags: ["home-assistant", "solar", "python", "reverse-engineering", "open-source"]
draft: false
---

If your solar inverter reports to [shinemonitor.com](https://shinemonitor.com/), you get a dated web dashboard—and no official Home Assistant integration. I built [**ha-shinemonitor**](https://github.com/tarun7singh/ha-shinemonitor) to pull plant energy counters, real-time PV/grid telemetry, and inverter alarms directly into Home Assistant's Energy Dashboard.

Here is how the reverse-engineered API works and the quirks worth knowing if you're integrating with Eybond-backed portals (ShineMonitor, WatchPower, SmartESS, SolarPower, Dessmonitor).

## 1. The Request Signing Scheme

All observed traffic goes over `GET` to `https://web.shinemonitor.com/public/` and uses a custom SHA-1 signature. Every query parameter included in the URL must appear in the signed string in the **exact same order**:

```text
GET https://web.shinemonitor.com/public/?sign=<sha1>&salt=<ms>&[token=<hex>&]action=<action>&...&i18n=en_US&lang=en_US
```

- **Login (no token yet):**
  ```text
  pwdSha1 = SHA1(password_utf8)
  action_suffix = "&action=auth&usr=" + USR + "&company-key=" + COMPANY_KEY
  sign = SHA1(salt + pwdSha1 + action_suffix)
  ```
- **All post-auth calls:**
  ```text
  action_suffix = "&action=<action>&<k1=v1>&...&i18n=en_US&lang=en_US"
  sign = SHA1(salt + secret + token + action_suffix)
  ```

Every response echoes `x-eybond-action: <action>` and follows a predictable envelope:

```json
{ "err": 0, "desc": "ERR_NONE", "dat": { ... } }
```

Two non-zero codes are **not real errors** and should be handled gracefully:

- `err: 12` (`ERR_NO_RECORD`) — normal when an inverter is asleep/offline (e.g., at night).
- `err: 264` (`ERR_NOT_FOUND_DEVICE_WARNING`) — no active alarms.

## 2. Polling Flow That Matches Reality

The datalogger uploads roughly every **5 minutes** (`datFetch=300`), so polling faster than 300 seconds just hits cached cloud state. Each coordinator tick runs four steps:

1. `queryPlantDeviceStatus` — check `status` and `comStatus` per inverter.
2. `queryDeviceRealLastData` — fetch instantaneous sensors **only** for devices where `comStatus=1`.
3. `queryPlantDeviceDesignatedInformation` — read `energy_today` and `energy_total`, which stay available even when the inverter stops communicating overnight.
4. `webQueryPlantsWarning` — surface active plant alarms as a `binary_sensor`.

## 3. Dynamic Sensor Discovery

Instead of hardcoding inverter models, the integration discovers fields from `queryPlantDeviceChartsFieldsByType`. That supports both single-phase and three-phase grid-tie inverters automatically, exposing:

- PV1/PV2/PV3 voltage (V) and current (A)
- Grid R/S/T voltage/current and line voltages RS/ST/TR
- Grid frequency (Hz), bus voltage (V)
- Ambient and radiator temperatures (°C)
- Output active, apparent, and reactive power
- `online` and `communicating` binary sensors

## 4. Known Trade-offs (Be Honest in v1)

- **Read-only:** v1 exposes telemetry and alarms only—no inverter parameter writes.
- **SHA-1 password storage:** The cloud API itself expects the SHA-1 digest as the effective credential, so rotate/use a dedicated password if you store config locally.
- **5-minute cadence:** Driven by the cloud datalogger (`datFetch=300`), not the integration.

## Credits & Source

The full reverse-engineered endpoint spec lives in [`docs/shinemonitor-api.md`](https://github.com/tarun7singh/ha-shinemonitor/blob/main/docs/shinemonitor-api.md), and the architecture took inspiration from `andreas-glaser/ha-dessmonitor` (MIT). If you want to try it via HACS, check out [`tarun7singh/ha-shinemonitor`](https://github.com/tarun7singh/ha-shinemonitor).
