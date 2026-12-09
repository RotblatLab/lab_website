/*
 * Rotblat Lab - publications from ORCID.
 *
 * Order of sources:
 *   1. localStorage copy, if younger than 24 hours
 *   2. live ORCID Public API (works list + bulk details for author names)
 *   3. data/publications-cache.json (refreshed weekly by .github/workflows/refresh-orcid.yml)
 *   4. an older localStorage copy, if there is one
 *   5. an error message with a link to ORCID
 *
 * Testing: add ?orcid=fail to the page address to skip the live call and the local copy,
 * which shows the cached-file fallback.
 *
 * Markup: <div class="js-publications" data-mode="full|latest" data-limit="3" data-cache="/data/publications-cache.json">
 */
(function () {
  "use strict";

  var ORCID_ID = "0000-0003-2985-7115";            // the one place the ORCID iD lives in JS
  var API = "https://pub.orcid.org/v3.0/" + ORCID_ID;
  var PROFILE_URL = "https://orcid.org/" + ORCID_ID;
  // Bumping the version suffix retires every visitor's stored copy at once, which is
  // the only way to clear a list that went stale before its age ran out. A reload does
  // not touch localStorage, so without this a reader is stuck until the age expires.
  var STORAGE_KEY = "rotblat-publications-v2";
  // One hour. This only spares ORCID a request per reader per hour; it is not worth
  // showing a day-old list for, which is what the previous 24 hours did after the
  // publication list was updated.
  var MAX_AGE_MS = 60 * 60 * 1000;
  var BULK_SIZE = 100;                              // ORCID limit for /works/{codes}
  var HIGHLIGHT = /rotblat/i;                       // author name shown in bold
  var TYPE_LABELS = { "preprint": "Preprint", "conference-paper": "Conference", "book-chapter": "Chapter", "book": "Book", "review": "Review" };

  var forceFail = /[?&]orcid=fail\b/.test(window.location.search);

  /* ---------- helpers ---------- */

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      for (var k in attrs) {
        if (!Object.prototype.hasOwnProperty.call(attrs, k) || attrs[k] == null) continue;
        if (k === "text") node.textContent = attrs[k];
        else if (k === "class") node.className = attrs[k];
        else node.setAttribute(k, attrs[k]);
      }
    }
    (children || []).forEach(function (c) {
      if (c == null) return;
      node.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
    });
    return node;
  }

  function val(obj, path) {
    for (var i = 0; i < path.length; i++) {
      if (obj == null) return null;
      obj = obj[path[i]];
    }
    return obj == null ? null : obj;
  }

  function getJSON(url) {
    return fetch(url, { headers: { Accept: "application/json" } }).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status + " for " + url);
      return r.json();
    });
  }

  function storageGet() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  function storageSet(data) {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch (e) { /* private mode or full */ }
  }

  /* Plain text from an ORCID field. Some records carry markup, e.g. a title
     with <i>TP73-AS1</i> or a journal named "Cell Death &amp; Disease", and
     these fields are shown as text. Tags are stripped before entities are
     decoded, so an escaped "&lt;i&gt;" survives as text. */
  function cleanText(s) {
    if (!s) return s;
    var withoutTags = String(s).replace(/<[^>]+>/g, "");
    var box = document.createElement("textarea");
    box.innerHTML = withoutTags;
    return box.value.replace(/\s+/g, " ").trim();
  }

  function cleanDoi(doi) {
    if (!doi) return null;
    return String(doi).trim().replace(/^https?:\/\/(dx\.)?doi\.org\//i, "").replace(/^doi:\s*/i, "") || null;
  }

  function formatDate(iso) {
    try {
      return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
    } catch (e) { return iso; }
  }

  /* ---------- ORCID ---------- */

  function parseSummary(s) {
    var doi = null;
    var ids = val(s, ["external-ids", "external-id"]) || [];
    for (var i = 0; i < ids.length; i++) {
      if ((ids[i]["external-id-type"] || "").toLowerCase() === "doi") {
        var d = cleanDoi(ids[i]["external-id-value"]);
        if (d && (!doi || ids[i]["external-id-relationship"] === "self")) doi = d;
      }
    }
    return {
      putCode: s["put-code"],
      title: cleanText(val(s, ["title", "title", "value"])) || "Untitled",
      journal: cleanText(val(s, ["journal-title", "value"])),
      year: val(s, ["publication-date", "year", "value"]),
      month: val(s, ["publication-date", "month", "value"]),
      day: val(s, ["publication-date", "day", "value"]),
      type: s.type || null,
      doi: doi,
      url: val(s, ["url", "value"]),
      authors: null
    };
  }

  function fetchLive() {
    return getJSON(API + "/works").then(function (data) {
      var works = (data.group || []).map(function (g) {
        var summaries = g["work-summary"] || [];
        return summaries.length ? parseSummary(summaries[0]) : null;   // first summary = preferred version
      }).filter(Boolean);
      if (!works.length) throw new Error("ORCID returned no works");

      var byCode = {};
      works.forEach(function (w) { byCode[w.putCode] = w; });
      var codes = works.map(function (w) { return w.putCode; });
      var chunks = [];
      for (var i = 0; i < codes.length; i += BULK_SIZE) chunks.push(codes.slice(i, i + BULK_SIZE));

      // Author names come from the bulk endpoint. If it fails, show entries without authors.
      return Promise.all(chunks.map(function (chunk) {
        return getJSON(API + "/works/" + chunk.join(",")).then(function (bulk) {
          (bulk.bulk || []).forEach(function (item) {
            var work = item.work;
            if (!work || !byCode[work["put-code"]]) return;
            var people = val(work, ["contributors", "contributor"]) || [];
            var names = people.map(function (c) { return cleanText(val(c, ["credit-name", "value"])); }).filter(Boolean);
            if (names.length) byCode[work["put-code"]].authors = names;
            if (!byCode[work["put-code"]].journal) byCode[work["put-code"]].journal = cleanText(val(work, ["journal-title", "value"]));
          });
        }).catch(function () { /* keep going without authors */ });
      })).then(function () {
        return { source: "orcid", orcid: ORCID_ID, fetched: new Date().toISOString(), works: works };
      });
    });
  }

  // ORCID often lacks author lists. The cache file has them from Crossref (added by the weekly
  // refresh script), so fill the gaps by DOI. If the cache can't be read, keep the live data as is.
  function fillAuthorsFromCache(data, cacheUrl) {
    return getJSON(cacheUrl).then(function (cache) {
      var byDoi = {};
      (cache.works || []).forEach(function (w) {
        if (w.doi && w.authors && w.authors.length) byDoi[w.doi.toLowerCase()] = w.authors;
      });
      data.works.forEach(function (w) {
        if ((!w.authors || !w.authors.length) && w.doi && byDoi[w.doi.toLowerCase()]) w.authors = byDoi[w.doi.toLowerCase()];
      });
      return data;
    }).catch(function () { return data; });
  }

  var loadPromise = null;
  function load(cacheUrl) {
    if (loadPromise) return loadPromise;
    var stored = forceFail ? null : storageGet();
    if (stored && stored.works && Date.now() - new Date(stored.fetched).getTime() < MAX_AGE_MS) {
      loadPromise = Promise.resolve({ data: stored, fallback: false });
      return loadPromise;
    }
    var live = forceFail ? Promise.reject(new Error("forced failure (?orcid=fail)")) : fetchLive().then(function (data) {
      return fillAuthorsFromCache(data, cacheUrl);
    });
    loadPromise = live.then(function (data) {
      storageSet(data);
      return { data: data, fallback: false };
    }).catch(function (err) {
      if (window.console) console.warn("ORCID live fetch failed, using cached list:", err);
      return getJSON(cacheUrl).then(function (data) {
        if (!data || !data.works || !data.works.length) throw new Error("cache file empty");
        return { data: data, fallback: true };
      }).catch(function (err2) {
        if (stored && stored.works) return { data: stored, fallback: true };
        throw err2;
      });
    });
    return loadPromise;
  }

  /* ---------- rendering ---------- */

  /* Words of a title, for comparing two records. Short words are dropped so
     that "the", "of" and "and" do not make unrelated titles look alike. */
  function titleWords(t) {
    var seen = {}, out = [];
    String(t || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").split(" ").forEach(function (w) {
      if (w.length > 2 && !seen[w]) { seen[w] = true; out.push(w); }
    });
    return out;
  }

  /* How much two titles overlap, measured against the shorter one, because a
     published version often adds words to its preprint's title. 1 means every
     word of the shorter title appears in the longer. */
  function titleOverlap(a, b) {
    var A = titleWords(a), B = titleWords(b);
    if (!A.length || !B.length) return 0;
    var inB = {}, shared = 0;
    B.forEach(function (w) { inB[w] = true; });
    A.forEach(function (w) { if (inB[w]) shared++; });
    return shared / Math.min(A.length, B.length);
  }

  /* Drop a preprint when the same paper is also present as a published work.
     ORCID keeps both records, which would otherwise list the paper twice.
     The threshold is deliberately high: across this record the true pairs
     score 1.00 while the closest unrelated pair scores 0.62. A preprint with
     no published version in the list is kept, badge and all. */
  var DUPLICATE_TITLE_OVERLAP = 0.9;

  function dropSupersededPreprints(works) {
    var published = works.filter(function (w) { return w.type !== "preprint"; });
    if (!published.length) return works.slice();
    return works.filter(function (w) {
      if (w.type !== "preprint") return true;
      return !published.some(function (p) {
        return titleOverlap(w.title, p.title) >= DUPLICATE_TITLE_OVERLAP;
      });
    });
  }

  /* The list as shown: superseded preprints removed, newest first. */
  function prepareWorks(works) {
    return dropSupersededPreprints(works).sort(function (a, b) {
      return (parseInt(b.year, 10) || 0) - (parseInt(a.year, 10) || 0) ||
             (parseInt(b.month, 10) || 0) - (parseInt(a.month, 10) || 0) ||
             (parseInt(b.day, 10) || 0) - (parseInt(a.day, 10) || 0) ||
             String(a.title).localeCompare(String(b.title));
    });
  }

  function renderWork(w) {
    var link = w.doi ? "https://doi.org/" + w.doi : w.url;
    var title = link ? el("a", { href: link, class: "pub-title", text: w.title }) : el("span", { class: "pub-title", text: w.title });
    var badge = TYPE_LABELS[w.type] ? el("span", { class: "pub-badge", text: TYPE_LABELS[w.type] }) : null;

    var authors = null;
    if (w.authors && w.authors.length) {
      authors = el("span", { class: "pub-authors" });
      w.authors.forEach(function (name, i) {
        if (i) authors.appendChild(document.createTextNode(", "));
        authors.appendChild(HIGHLIGHT.test(name) ? el("strong", { text: name }) : document.createTextNode(name));
      });
    }

    var venueParts = [];
    if (w.journal) venueParts.push(el("em", { text: w.journal }));
    if (w.year) venueParts.push((w.journal ? " · " : "") + w.year);
    if (w.doi) venueParts.push(" · doi:" + w.doi);
    var venue = el("span", { class: "pub-venue" }, venueParts);

    return el("li", { class: "pub" }, [title, badge, authors, venue]);
  }

  function renderSkeleton(container, rows) {
    container.setAttribute("aria-busy", "true");
    var ul = el("ul", { class: "skeleton", "aria-hidden": "true" });
    for (var i = 0; i < rows; i++) ul.appendChild(el("li", null, [el("span"), el("span"), el("span")]));
    container.appendChild(el("p", { class: "visually-hidden", text: "Loading publications…" }));
    container.appendChild(ul);
  }

  function fallbackNotice(data) {
    var when = data.fetched ? formatDate(data.fetched) : "an earlier date";
    return el("p", { class: "pub-notice", role: "status" }, [
      "ORCID could not be reached, so this is a cached list from " + when + ". ",
      el("a", { href: PROFILE_URL, text: "See the live list on ORCID" }), "."
    ]);
  }

  function renderLatest(container, result, limit) {
    var works = prepareWorks(result.data.works).slice(0, limit);
    var ul = el("ul", { class: "pub-list" }, works.map(renderWork));
    container.textContent = "";
    if (result.fallback) container.appendChild(fallbackNotice(result.data));
    container.appendChild(ul);
  }

  function renderFull(container, result) {
    var all = prepareWorks(result.data.works);
    var years = [];
    all.forEach(function (w) { if (w.year && years.indexOf(w.year) === -1) years.push(w.year); });
    var oldest = years[years.length - 1], newest = years[0];

    var search = el("input", { type: "search", id: "pub-search", placeholder: "Title, author or journal", autocomplete: "off" });
    var yearSel = el("select", { id: "pub-year" }, [el("option", { value: "", text: "All years" })].concat(
      years.map(function (y) { return el("option", { value: y, text: y }); })));
    var tools = el("div", { class: "pub-tools" }, [
      el("div", null, [el("label", { for: "pub-search", text: "Search" }), search]),
      el("div", null, [el("label", { for: "pub-year", text: "Year" }), yearSel])
    ]);
    var summary = el("p", { class: "pub-summary", role: "status", "aria-live": "polite" });
    var list = el("div", { class: "pub-groups" });

    function update() {
      var q = search.value.trim().toLowerCase();
      var y = yearSel.value;
      var shown = all.filter(function (w) {
        if (y && w.year !== y) return false;
        if (!q) return true;
        var hay = [w.title, w.journal, (w.authors || []).join(" ")].join(" ").toLowerCase();
        return hay.indexOf(q) !== -1;
      });

      var total = all.length + " publications" + (oldest ? " · " + oldest + "–" + newest : "");
      summary.textContent = (q || y) ? "Showing " + shown.length + " of " + total : total;

      list.textContent = "";
      if (!shown.length) {
        list.appendChild(el("p", { class: "empty-state", text: "No publications match your search." }));
        return;
      }
      var currentYear = null, ul = null;
      shown.forEach(function (w) {
        var wy = w.year || "Undated";
        if (wy !== currentYear) {
          currentYear = wy;
          list.appendChild(el("h2", { class: "pub-year", text: wy }));
          ul = el("ul", { class: "pub-list" });
          list.appendChild(ul);
        }
        ul.appendChild(renderWork(w));
      });
    }

    search.addEventListener("input", update);
    yearSel.addEventListener("change", update);

    container.textContent = "";
    if (result.fallback) container.appendChild(fallbackNotice(result.data));
    container.appendChild(tools);
    container.appendChild(summary);
    container.appendChild(list);
    update();
  }

  function renderError(container) {
    container.textContent = "";
    container.appendChild(el("div", { class: "pub-error", role: "alert" }, [
      "Publications could not be loaded right now. ",
      el("a", { href: PROFILE_URL, text: "See the full list on ORCID" }), "."
    ]));
  }

  /* ---------- start ---------- */

  var containers = document.querySelectorAll(".js-publications");
  Array.prototype.forEach.call(containers, function (container) {
    var mode = container.getAttribute("data-mode") || "full";
    var limit = parseInt(container.getAttribute("data-limit"), 10) || 3;
    var cacheUrl = container.getAttribute("data-cache") || "data/publications-cache.json";

    container.textContent = "";
    renderSkeleton(container, mode === "latest" ? limit : 6);

    load(cacheUrl).then(function (result) {
      if (mode === "latest") renderLatest(container, result, limit);
      else renderFull(container, result);
    }).catch(function (err) {
      if (window.console) console.error("Publications unavailable:", err);
      renderError(container);
    }).then(function () {
      container.removeAttribute("aria-busy");
    });
  });
})();
