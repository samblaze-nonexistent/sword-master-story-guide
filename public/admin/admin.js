// Shared helpers for the admin pages.

// Calls the API with the session cookie and JSON body.
// Throws an Error with .status on non-2xx responses.
async function api(path, { method = "GET", body } = {}) {
    const response = await fetch(`/api${path}`, {
        method,
        credentials: "same-origin",
        headers: body !== undefined ? { "Content-Type": "application/json" } : {},
        body: body !== undefined ? JSON.stringify(body) : undefined
    });

    const data = response.status === 204 ? null : await response.json().catch(() => null);
    if (!response.ok) {
        const error = new Error((data && data.error) || `HTTP ${response.status}`);
        error.status = response.status;
        error.data = data;
        throw error;
    }
    return data;
}

// Returns the logged-in user, or redirects to the login page.
async function requireLogin() {
    try {
        return await api("/auth/me");
    } catch (err) {
        if (err.status === 401) {
            location.replace("/admin/login.html");
            return new Promise(() => {}); // stop here while redirecting
        }
        throw err;
    }
}

async function logout() {
    await api("/auth/logout", { method: "POST" });
    location.replace("/admin/login.html");
}

// Tiny DOM builder. Text children are always inserted as text (never as
// HTML), so content coming from the database cannot inject markup.
//   h("button", { class: "x", onclick: fn }, "Save")
function h(tag, props, ...children) {
    const el = document.createElement(tag);
    for (const [key, value] of Object.entries(props || {})) {
        if (value === null || value === undefined || value === false) continue;
        if (key === "class") el.className = value;
        else if (key === "value") el.value = value;
        else if (key.startsWith("on")) el.addEventListener(key.slice(2), value);
        else el.setAttribute(key, value === true ? "" : value);
    }
    for (const child of children.flat(Infinity)) {
        if (child === null || child === undefined || child === false) continue;
        el.append(child instanceof Node ? child : String(child));
    }
    return el;
}

function toast(message, type = "success") {
    let container = document.getElementById("toasts");
    if (!container) {
        container = h("div", { id: "toasts", "aria-live": "polite" });
        document.body.append(container);
    }
    const item = h("div", { class: `toast toast-${type}` }, message);
    container.append(item);
    setTimeout(() => item.remove(), type === "error" ? 6000 : 3500);
}

// Path helpers for nested fields, e.g. "passive.status.name".
function getPath(obj, path) {
    return path.split(".").reduce((o, k) => (o === null || o === undefined ? undefined : o[k]), obj);
}

function hasPath(obj, path) {
    const keys = path.split(".");
    let o = obj;
    for (const k of keys) {
        if (o === null || typeof o !== "object" || !(k in o)) return false;
        o = o[k];
    }
    return true;
}

function setPath(obj, path, value) {
    const keys = path.split(".");
    let o = obj;
    for (const k of keys.slice(0, -1)) {
        if (o[k] === null || typeof o[k] !== "object" || Array.isArray(o[k])) o[k] = {};
        o = o[k];
    }
    o[keys[keys.length - 1]] = value;
}

function deletePath(obj, path) {
    const keys = path.split(".");
    const parent = keys.length > 1 ? getPath(obj, keys.slice(0, -1).join(".")) : obj;
    if (parent && typeof parent === "object") delete parent[keys[keys.length - 1]];
}

// ---------- Images ----------

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];

// Returns an error message, or null if the file looks acceptable.
// (The server checks again, on the real file content.)
function checkImageFile(file) {
    if (!IMAGE_TYPES.includes(file.type)) return "Only PNG, JPEG, WebP and GIF images are allowed.";
    if (file.size > MAX_IMAGE_SIZE) return `Image too large (max ${MAX_IMAGE_SIZE / 1024 / 1024} MB).`;
    return null;
}

async function uploadImage(file, folder) {
    const params = new URLSearchParams({ folder, name: file.name });
    const response = await fetch(`/api/admin/uploads?${params}`, {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": file.type || "application/octet-stream" },
        body: file
    });
    const data = await response.json().catch(() => null);
    if (!response.ok) {
        const error = new Error((data && data.error) || `HTTP ${response.status}`);
        error.status = response.status;
        throw error;
    }
    imageLibraryCache = null; // the new image must appear in the picker
    return data;
}

let imageLibraryCache = null;

// Modal listing every available image; calls onSelect(path) on click.
async function openImagePicker(onSelect) {
    const search = h("input", { type: "search", placeholder: "Search images…" });
    const grid = h("div", { class: "picker-grid" }, h("p", { class: "muted" }, "Loading…"));
    const dialog = h("dialog", { class: "picker" },
        h("div", { class: "picker-header" },
            h("h2", {}, "Choose an image"),
            h("button", { type: "button", class: "icon-btn", title: "Close", onclick: () => dialog.close() }, "✕")
        ),
        search,
        grid
    );
    dialog.addEventListener("close", () => dialog.remove());
    dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
    document.body.append(dialog);
    dialog.showModal();
    search.focus();

    try {
        imageLibraryCache = imageLibraryCache || await api("/admin/images");
    } catch (err) {
        grid.replaceChildren(h("p", { class: "error" }, err.message));
        return;
    }
    // Most recent uploads first, then the site's images.
    const all = [...imageLibraryCache.uploads.slice().reverse(), ...imageLibraryCache.images];

    const draw = () => {
        const query = search.value.trim().toLowerCase();
        const matches = all.filter(p => p.toLowerCase().includes(query)).slice(0, 200);
        grid.replaceChildren(...matches.map(path =>
            h("button", {
                type: "button", class: "picker-item", title: path,
                onclick: () => { onSelect(path); dialog.close(); }
            },
                h("img", { src: imageUrl(path), alt: "", loading: "lazy" }),
                h("span", {}, path.split("/").pop())
            )
        ));
        if (!matches.length) grid.append(h("p", { class: "muted" }, "No image found."));
    };
    search.addEventListener("input", draw);
    draw();
}

// "images/x.png" -> "/images/x.png" (keeps absolute URLs as they are).
function imageUrl(path) {
    if (!path) return "";
    return /^(https?:)?\/\//.test(path) || path.startsWith("/") ? path : `/${path}`;
}
