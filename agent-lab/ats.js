/* A line by line JavaScript port of kit/resume-agent-kit/ats_checker/ats_check.py.
   Same rules, same weights, same output, so the browser score matches Python.
   Works in the browser (window.ATS), with require() in CommonJS, or via import() as globalThis.ATS. */
(function (root) {
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  function splitJd(jd) {
    const must = [];
    const nice = [];
    let mode = "must";
    for (const line of jd.split("\n")) {
      const low = line.toLowerCase();
      if (low.includes("nice to have") || low.includes("preferred") || low.includes("bonus")) mode = "nice";
      else if (low.includes("must have") || low.includes("requirements") || low.includes("qualifications")) mode = "must";
      else if (low.includes("what you'll do") || low.includes("responsibilities")) mode = "nice";
      else if (low.includes("eligibility") || low.includes("about")) mode = "skip";
      if (mode === "must") must.push(line);
      else if (mode === "nice") nice.push(line);
    }
    return [must.join("\n"), nice.join("\n")];
  }

  function found(skill, aliases, text) {
    const low = text.toLowerCase();
    return [skill, ...aliases].some((term) =>
      new RegExp("(?<![a-z0-9])" + esc(term.toLowerCase()) + "(?![a-z0-9])").test(low),
    );
  }

  function bulletLines(text) {
    return text.split("\n").filter((l) => {
      const s = l.trim();
      return ["-", "•", "*", "–", "●"].some((b) => s.startsWith(b)) || (s.includes("|") && !s.includes("@"));
    });
  }

  function parseCheck(text) {
    const low = text.toLowerCase();
    const checks = {
      Email: /[\w.+-]+@[\w-]+\.[\w.]+/.test(text),
      Phone: /\+?\d[\d\s-]{8,}\d/.test(text),
      LinkedIn: low.includes("linkedin"),
      GitHub: low.includes("github"),
    };
    for (const h of ["education", "experience", "projects", "skills"]) {
      const title = h[0].toUpperCase() + h.slice(1);
      checks[`'${title}' heading`] = new RegExp(`^\\s*(technical\\s+|work\\s+)?${h}\\s*$`, "im").test(text);
    }
    const allowed = "–—‘’“”•…";
    const odd = [...new Set([...text].filter((ch) => ch.codePointAt(0) > 0x2000 && !allowed.includes(ch)))].sort();
    return { checks, odd };
  }

  function check(resume, jd, skills) {
    const [mustText, niceText] = splitJd(jd);
    const bullets = bulletLines(resume).join("\n");
    const rows = [];
    let mustHit = 0, mustAll = 0, niceHit = 0, niceAll = 0;
    for (const [skill, aliases] of Object.entries(skills)) {
      const inMust = found(skill, aliases, mustText);
      const inNice = found(skill, aliases, niceText);
      if (!(inMust || inNice)) continue;
      const tier = inMust ? "Must" : "Nice";
      let status = "Missing";
      if (found(skill, aliases, bullets)) status = "Proven (in a bullet)";
      else if (found(skill, aliases, resume)) status = "Weak (listed only)";
      const hit = status.startsWith("Proven") ? 1 : 0;
      if (tier === "Must") { mustAll += 1; mustHit += hit; } else { niceAll += 1; niceHit += hit; }
      rows.push({ tier, skill, status });
    }
    const mustPart = mustAll ? (mustHit / mustAll) * 70 : 70;
    const nicePart = niceAll ? (niceHit / niceAll) * 30 : 30;
    const key = (r) => [r.tier, r.skill, r.status];
    rows.sort((a, b) => {
      const ka = key(a), kb = key(b);
      for (let i = 0; i < 3; i += 1) if (ka[i] !== kb[i]) return ka[i] < kb[i] ? -1 : 1;
      return 0;
    });
    return {
      ...parseCheck(resume),
      words: resume.split(/\s+/).filter(Boolean).length,
      rows, mustHit, mustAll, niceHit, niceAll, mustPart, nicePart,
      score: Math.round(mustPart + nicePart),
    };
  }

  /** Same text the Python script prints, used by the tests to compare outputs. */
  function report(r) {
    const out = ["=== PARSE CHECK ==="];
    for (const [k, v] of Object.entries(r.checks)) out.push(`${v ? "OK  " : "MISS"} ${k}`);
    if (r.odd.length) out.push("Unusual characters (icons/symbols an ATS may drop): " + r.odd.join(" "));
    out.push(`Words extracted: ${r.words}`, "", "=== KEYWORD MATCH ===");
    for (const row of r.rows) out.push(`${row.tier.padEnd(5)} ${row.skill.padEnd(20)} ${row.status}`);
    out.push("", `Score: ${r.score}/100  (must-haves proven ${r.mustHit}/${r.mustAll} x70, nice-to-haves proven ${r.niceHit}/${r.niceAll} x30)`,
      "Note: an estimate for learning. Real ATS setups vary by company.");
    return out.join("\n");
  }

  const api = { splitJd, found, bulletLines, parseCheck, check, report };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.ATS = api;
})(typeof window !== "undefined" ? window : globalThis);
