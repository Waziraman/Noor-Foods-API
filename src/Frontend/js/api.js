
const isApiOrigin =
    window.location.protocol.startsWith("http") &&
    (window.location.port === "8001" || window.location.port === "");
const API_URL = isApiOrigin
    ? window.location.origin
    : window.location.protocol === "file:"
        ? "http://127.0.0.1:8001"
        : `http://${window.location.hostname}:8001`;
function getImageUrl(imagePath) {
    if (!imagePath) {
        return "";
    }

    if (imagePath.startsWith("http://") || imagePath.startsWith("https://")) {
        return imagePath;
    }

    const cleanPath = imagePath
        .replace(/\\/g, "/")
        .replace(/^\/+/, "");

    const relativePath = cleanPath.startsWith("images/")
        ? cleanPath.substring("images/".length)
        : cleanPath;

    return `${API_URL}/images/${relativePath}`;
}

async function apiRequest(endpoint, options = {}) {
    const headers = {
        ...options.headers
    };

    // Set JSON Content-Type only when sending a request body.
    if (options.body && !headers["Content-Type"]) {
        headers["Content-Type"] = "application/json";
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers
    });

    if (!response.ok) {
        let errorMessage = `HTTP Error: ${response.status}`;

        try {
            const errorData = await response.json();
            errorMessage = errorData.detail || errorMessage;
        } catch {
            // Response was not JSON.
        }

        throw new Error(errorMessage);
    }

    if (response.status === 204) {
        return null;
    }

    return response.json();
}

// Shared message helper

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];
    });
}

function showMessage(message, type = "error") {
    const messageBox = document.getElementById("message")
        || document.getElementById("message-container");

    if (messageBox) {
        messageBox.textContent = message;
        messageBox.className = `alert alert-${type}`;
        messageBox.classList.remove("hidden");
    } else {
        console.error(message);
    }
}
