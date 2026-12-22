const form = document.getElementById("login-form");
const errorBox = document.getElementById("login-error");
const submit = form.querySelector("button[type=submit]");

// Already logged in: go straight to the dashboard.
api("/auth/me").then(() => location.replace("/admin/"), () => {});

form.addEventListener("submit", async event => {
    event.preventDefault();
    errorBox.textContent = "";

    const username = form.username.value.trim();
    const password = form.password.value;
    if (!username || !password) {
        errorBox.textContent = "Please enter your username and password.";
        return;
    }

    submit.disabled = true;
    try {
        await api("/auth/login", { method: "POST", body: { username, password } });
        location.replace("/admin/");
    } catch (err) {
        if (err.status === 429) {
            const minutes = Math.ceil((err.data?.retryAfter || 60) / 60);
            errorBox.textContent = `Too many failed attempts. Try again in ${minutes} min.`;
        } else if (err.status === 401) {
            errorBox.textContent = "Invalid username or password.";
        } else {
            errorBox.textContent = "Server error, please try again.";
        }
        form.password.value = "";
        form.password.focus();
    } finally {
        submit.disabled = false;
    }
});
