/**
 * Verification Controller — Babul Graphics Limited
 *
 * Supports both URL formats:
 *   1. Path format:  /reference=BGL-WD-26-019-KHADIJA-AFZAAL
 *   2. Query format: /?reference=BGL-WD-26-019-KHADIJA-AFZAAL
 */
(function () {
  "use strict";

  function extractReference() {
    const params = new URLSearchParams(window.location.search);
    const fromQuery = params.get("reference");
    if (fromQuery && fromQuery.trim()) {
      return decodeURIComponent(fromQuery.trim());
    }

    const path = decodeURIComponent(window.location.pathname || "");
    const match = path.match(/\/reference=([^/?#]+)/i);
    if (match && match[1]) {
      return match[1].trim();
    }

    return "";
  }

  function normalizeSlug(value) {
    return String(value || "")
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  function findEmployee(rawReference) {
    if (!Array.isArray(window.EMPLOYEES) && typeof EMPLOYEES === "undefined") {
      return null;
    }
    const list = typeof EMPLOYEES !== "undefined" ? EMPLOYEES : window.EMPLOYEES;
    const target = normalizeSlug(rawReference);
    if (!target) {
      return null;
    }

    return (
      list.find((emp) => {
        const slugMatch = normalizeSlug(emp.slug) === target;
        const idMatch = normalizeSlug(emp.employeeId) === target;
        const combinedMatch =
          normalizeSlug(`${emp.employeeId}-${emp.name}`) === target;
        return slugMatch || idMatch || combinedMatch;
      }) || null
    );
  }

  function showPanel(panelId) {
    const panels = document.querySelectorAll(".state-panel");
    panels.forEach((panel) => {
      panel.classList.toggle("is-active", panel.id === panelId);
    });
  }

  function setText(id, value) {
    const el = document.getElementById(id);
    if (el) {
      el.textContent = value || "—";
    }
  }

  function formatVerificationDate() {
    try {
      return new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        timeZone: "Asia/Karachi"
      }).format(new Date()) + " PKT";
    } catch (_) {
      return new Date().toISOString().slice(0, 10);
    }
  }

  function renderVerified(employee, rawRef) {
    setText("ref-code", employee.slug || rawRef);
    setText("emp-id", employee.employeeId);
    setText("emp-name", employee.name);
    setText("emp-father", employee.fathersName);
    setText("emp-cnic", employee.cnic);
    setText("emp-dob", employee.dob);
    setText("emp-designation", employee.designation);
    setText("emp-tenure", employee.tenure);
    setText("emp-character", employee.character);
    setText("verified-at", formatVerificationDate());

    document.title = `Verified: ${employee.name} | Babul Graphics Limited`;
    showPanel("state-verified");
  }

  function renderNotFound(rawRef) {
    setText("invalid-ref", rawRef);
    document.title = "Record Not Found | Babul Graphics Limited";
    showPanel("state-not-found");
  }

  function bindLookupForm() {
    const form = document.getElementById("lookup-form");
    const input = document.getElementById("lookup-input");
    if (!form || !input) {
      return;
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      const cleaned = normalizeSlug(input.value);
      if (!cleaned) {
        return;
      }

      const nextUrl = `${window.location.pathname.replace(/\/reference=[^/?#]+/i, "")}?reference=${encodeURIComponent(cleaned)}`;
      window.location.assign(nextUrl);
    });
  }

  function init() {
    bindLookupForm();

    const rawRef = extractReference();
    if (!rawRef) {
      showPanel("state-empty");
      return;
    }

    const employee = findEmployee(rawRef);
    if (employee) {
      renderVerified(employee, rawRef);
    } else {
      renderNotFound(rawRef);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();