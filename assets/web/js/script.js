
"use strict";

// ==========================================
// VS TUNNEL LAUNCHER
// ==========================================

// HTML Elements
const form = document.getElementById("launcher-form");
const tunnelInput = document.getElementById("tunnel-id");
const portInput = document.getElementById("port-number");
const regionSelect = document.getElementById("region-code");
const urlPreview = document.getElementById("url-preview");
const errorMsg = document.getElementById("error-msg");
const copyBtn = document.getElementById("copy-btn");
const clearBtn = document.getElementById("clear-btn");

// ==========================================
// CLEAN TUNNEL ID
// ==========================================

function cleanTunnelId(rawValue) {
    let value = rawValue.trim().toLowerCase();

    // Remove HTTP or HTTPS protocol
    value = value.replace(/^https?:\/\//, "");

    // Remove devtunnels.ms domain if pasted
    const domainIndex = value.indexOf(".devtunnels.ms");

    if (domainIndex !== -1) {
        value = value.slice(0, domainIndex);
    }

    // Remove path
    value = value.split("/")[0];

    return value;
}

// ==========================================
// BUILD TUNNEL URL
// ==========================================

function buildTunnelUrl() {
    const id = cleanTunnelId(tunnelInput.value);
    const rawPort = portInput.value.trim();
    const region = regionSelect.value.trim();

    const displayId = id || "<tunnel-id>";
    const displayPort = rawPort || "2100";

    const hostSuffix = region
        ? `${region}.devtunnels.ms`
        : "devtunnels.ms";

    return `https://${displayId}-${displayPort}.${hostSuffix}`;
}

// ==========================================
// UPDATE URL PREVIEW
// ==========================================

function updatePreview() {
    errorMsg.textContent = "";
    urlPreview.textContent = buildTunnelUrl();
}

// ==========================================
// VALIDATE INPUTS
// ==========================================

function validateInputs() {
    const id = cleanTunnelId(tunnelInput.value);
    const portValue = portInput.value.trim();
    const port = Number(portValue);

    if (!id) {
        return {
            valid: false,
            message: "Please enter a valid Tunnel ID."
        };
    }

    if (!/^[a-z0-9-]+$/.test(id)) {
        return {
            valid: false,
            message: "Tunnel ID can only contain letters, numbers, and hyphens."
        };
    }

    if (!portValue || !Number.isInteger(port) || port < 1 || port > 65535) {
        return {
            valid: false,
            message: "Please enter a valid port number between 1 and 65535."
        };
    }

    const url = buildTunnelUrl();

    return {
        valid: true,
        url: url
    };
}

// ==========================================
// INPUT EVENT LISTENERS
// ==========================================

tunnelInput.addEventListener("input", updatePreview);
portInput.addEventListener("input", updatePreview);
regionSelect.addEventListener("change", updatePreview);

// ==========================================
// OPEN TUNNEL IN EXTERNAL BROWSER
// ==========================================

form.addEventListener("submit", (event) => {
    event.preventDefault();

    const result = validateInputs();

    if (!result.valid) {
        errorMsg.textContent = result.message;
        return;
    }

    errorMsg.textContent = "";

    // Check whether Flutter's JavaScript channel exists
    if (
        typeof FlutterBrowser !== "undefined" &&
        typeof FlutterBrowser.postMessage === "function"
    ) {
        // Send generated URL to Flutter
        FlutterBrowser.postMessage(result.url);
    } else {
        // Fallback when running the website outside Flutter
        window.open(result.url, "_blank", "noopener,noreferrer");
    }
});

// ==========================================
// COPY TUNNEL URL
// ==========================================

copyBtn.addEventListener("click", async () => {
    const validation = validateInputs();

    if (!validation.valid) {
        errorMsg.textContent = validation.message;
        return;
    }

    const urlToCopy = validation.url;

    try {
        await navigator.clipboard.writeText(urlToCopy);

        const originalText = copyBtn.textContent;

        copyBtn.textContent = "Copied!";

        setTimeout(() => {
            copyBtn.textContent = originalText;
        }, 1500);

    } catch (error) {
        errorMsg.textContent =
            "Could not copy automatically. Please copy the URL manually.";
    }
});

// ==========================================
// CLEAR ALL INPUTS
// ==========================================

clearBtn.addEventListener("click", () => {
    tunnelInput.value = "";
    portInput.value = "";
    regionSelect.value = "";

    errorMsg.textContent = "";

    updatePreview();

    tunnelInput.focus();
});

// ==========================================
// INITIALIZE APPLICATION
// ==========================================

updatePreview();
