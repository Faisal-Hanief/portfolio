import { getToken, saveSession } from "./auth.js";

if (getToken()) {
    window.location.replace("/admin/dashboard");
}

const form = document.getElementById("login-form");
const alertBox = document.getElementById("login-alert");
const button = document.getElementById("login-btn");
const label = document.getElementById("login-label");
const spinner = document.getElementById("login-spinner");

function setLoading(isLoading) {
    button.disabled = isLoading;
    spinner.classList.toggle("hidden", !isLoading);
    label.textContent = isLoading ? "Signing in..." : "Sign in";
}

function showAlert(message) {
    alertBox.textContent = message;
    alertBox.classList.remove("hidden");
}

function clearErrors() {
    alertBox.classList.add("hidden");

    form.querySelectorAll("[data-error-for]").forEach((element) => {
        element.textContent = "";
        element.classList.add("hidden");
    });
}

function showFieldErrors(errors) {
    Object.entries(errors).forEach(([field, messages]) => {
        const element = form.querySelector(`[data-error-for="${field}"]`);

        if (element) {
            element.textContent = messages[0];
            element.classList.remove("hidden");
        }
    });
}

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearErrors();
    setLoading(true);

    try {
        const response = await fetch("/api/login", {
            method: "POST",
            headers: {
                Accept: "application/json",
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                email: form.elements.email.value.trim(),
                password: form.elements.password.value,
            }),
        });

        const body = await response.json().catch(() => ({}));

        if (response.ok) {
            const saved = saveSession(
                body.data.token,
                body.data.user.name,
                body.data.user.is_demo === true,
            );

            if (!saved) {
                showAlert(
                    "Unable to save your session. Please enable browser storage.",
                );
                return;
            }

            window.location.replace("/admin/dashboard");
            return;
        }

        if (response.status === 422 && body.errors) {
            showFieldErrors(body.errors);
        } else if (response.status === 429) {
            showAlert("Too many attempts. Please wait a minute and try again.");
        } else {
            showAlert(body.message || "Login failed. Please try again.");
        }
    } catch {
        showAlert(
            "Cannot reach the server. Check your connection and try again.",
        );
    } finally {
        setLoading(false);
    }
});
