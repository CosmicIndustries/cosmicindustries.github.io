(() => {
  const $ = (id) => document.getElementById(id);
  const toDateValue = (value) => {
    if (typeof value === "number") return value > 1e12 ? value : value * 1000;
    return value;
  };
  const fmtTime = (value) => {
    if (!value) return "Time unavailable";
    const d = new Date(toDateValue(value));
    if (Number.isNaN(d.getTime())) return String(value);
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      timeZone: "America/New_York",
      timeZoneName: "short"
    }).format(d);
  };
  const updateClock = () => {
    $("page-clock").textContent = new Intl.DateTimeFormat("en-US", {
      weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: "America/New_York", timeZoneName: "short"
    }).format(new Date());
  };
  const list = (v) => Array.isArray(v) ? v : (v ? [v] : []);
  const first = (obj, keys) => {
    for (const k of keys) if (obj && obj[k] !== undefined && obj[k] !== null && obj[k] !== "") return obj[k];
    return null;
  };
  const setState = (el, label, cls) => { el.textContent = label; el.className = "status-pill " + cls; };

  function renderMetar(records, data) {
    const record = list(records)[0];
    if (!record) {
      $("metar-summary").textContent = "No KEZM METAR returned.";
      $("metar-raw").textContent = "The feed returned no current observation for KEZM. Open NOAA or Aviation Weather Center directly to verify availability.";
      $("metar-time").textContent = "Observation time unavailable";
      setState($("metar-state"), "No report", "neutral");
      return;
    }
    const raw = first(record, ["rawOb", "raw_text", "rawText", "metar"]) || JSON.stringify(record);
    const windDir = first(record, ["wdir", "windDirection"]);
    const windSpeed = first(record, ["wspd", "windSpeed"]);
    const gust = first(record, ["wgst", "windGust"]);
    const vis = first(record, ["visib", "visibility"]);
    const temp = first(record, ["temp", "temperature"]);
    const dew = first(record, ["dewp", "dewpoint"]);
    const alt = first(record, ["altim", "altimeter"]);
    const parts = [];
    if (windDir !== null && windSpeed !== null) parts.push((windDir === "VRB" ? "Variable" : String(windDir).padStart(3,"0") + "°") + " at " + windSpeed + " kt" + (gust ? " gusting " + gust + " kt" : ""));
    if (vis !== null) parts.push("Visibility " + vis + " SM");
    if (temp !== null) parts.push("Temperature " + temp + "°C");
    if (dew !== null) parts.push("Dew point " + dew + "°C");
    if (alt !== null) {
      const pressureInHg = Number(alt) > 50 ? Number(alt) / 33.8638866667 : Number(alt);
      parts.push("Altimeter " + pressureInHg.toFixed(2) + " inHg");
    }
    $("metar-summary").innerHTML = (parts.length ? parts.join(" · ") : "Observation received") + '<span class="sub">KEZM · Eastman, Georgia</span>';
    $("metar-raw").textContent = raw;
    const obsTime = first(record, ["obsTime", "reportTime", "observationTime", "issueTime"]);
    const timeValue = toDateValue(obsTime);
    $("metar-time").textContent = "Observed " + fmtTime(obsTime);
    const ageHours = timeValue ? (Date.now() - new Date(timeValue).getTime()) / 3600000 : Infinity;
    if (ageHours <= 1.5) setState($("metar-state"), "Current report", "good");
    else if (ageHours <= 2.5) setState($("metar-state"), "Aging report", "warn");
    else setState($("metar-state"), "Check source", "warn");
  }

  function renderTaf(records) {
    const record = list(records)[0];
    if (!record) {
      $("taf-raw").textContent = "No KEZM TAF was returned by the automated query. This is not a substitute for checking the latest official forecast products or nearby terminal forecasts.";
      $("taf-time").textContent = "TAF issue time unavailable";
      setState($("taf-state"), "No KEZM TAF", "neutral");
      return;
    }
    const raw = first(record, ["rawTAF", "rawText", "rawTaf", "taf"]) || JSON.stringify(record, null, 2);
    $("taf-raw").textContent = raw;
    const issue = first(record, ["issueTime", "bulletinTime", "reportTime"]);
    $("taf-time").textContent = issue ? "Issued " + fmtTime(issue) : "TAF issue time not supplied";
    setState($("taf-state"), "Forecast received", "good");
  }

  async function refresh() {
    try {
      const response = await fetch("data/aviation-weather.json?cache=" + Date.now(), { cache: "no-store" });
      if (!response.ok) throw new Error("HTTP " + response.status);
      const data = await response.json();
      renderMetar(data.metar, data);
      renderTaf(data.taf);
      const ok = data.poll_status === "OK";
      $("feed-health").textContent = ok ? "Feed healthy" : (data.poll_status === "DEGRADED" ? "Feed degraded" : "Initial snapshot");
      $("feed-note").textContent = ok
        ? "Server-side Aviation Weather Center refresh runs every 15 minutes. Product times above are shown in Eastern Time; source products remain authoritative."
        : data.poll_status === "DEGRADED"
          ? "The last automated source request reported a problem. Previously stored data is retained and may be stale; verify directly with NOAA/AWC."
          : "Automated server-side refresh is scheduled every 15 minutes. The displayed NOAA seed observation is dated; verify directly until the first automated refresh completes.";
    } catch (error) {
      $("feed-health").textContent = "Feed unavailable";
      $("feed-note").textContent = "The weather snapshot could not be loaded (" + error.message + "). Use the NOAA/Aviation Weather Center links directly.";
      setState($("metar-state"), "Feed unavailable", "warn");
    }
  }
  updateClock();
  setInterval(updateClock, 30000);
  refresh();
  setInterval(refresh, 300000);
})();