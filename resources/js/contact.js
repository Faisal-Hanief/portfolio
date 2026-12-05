// Contact form: sends the message to POST /api/portfolio/messages,
// shows a spinner while sending, field errors for HTTP 422 and a toast for the result.
const TOAST_ICONS = {
    success:
        '<svg class="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 9.8"/></svg>',
    error: '<svg class="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4l9 16H3L12 4z"/><path d="M12 10v4"/><path d="M12 17.5h.01"/></svg>',
};

const TOAST_DURATION = 6000;

export function initContactForm() {
    const form = document.getElementById("contact-form");
    if (!form) return;

    const submit = document.getElementById("contact-submit");
    const spinner = document.getElementById("contact-spinner");
    const label = document.getElementById("contact-submit-label");
    const labelText = label.textContent.trim();

    const toast = document.getElementById("contact-toast");
    const toastIcon = document.getElementById("contact-toast-icon");
    const toastTitle = document.getElementById("contact-toast-title");
    const toastText = document.getElementById("contact-toast-text");
    let toastTimer = null;

    const hideToast = () => {
        clearTimeout(toastTimer);
        toast.hidden = true;
    };

    const showToast = (type, title, text) => {
        clearTimeout(toastTimer);

        toast.dataset.type = type;
        toastIcon.innerHTML =
            TOAST_ICONS[type === "success" ? "success" : "error"];
        toastTitle.textContent = title;
        toastText.textContent = text;
        toast.hidden = false;
        toast.scrollIntoView({ behavior: "smooth", block: "nearest" });

        toastTimer = setTimeout(hideToast, TOAST_DURATION);
    };

    document
        .getElementById("contact-toast-close")
        .addEventListener("click", hideToast);

    const clearFeedback = () => {
        form.querySelectorAll("[data-error-for]").forEach((node) => {
            node.hidden = true;
            node.textContent = "";
        });

        form.querySelectorAll(".form-field").forEach((field) =>
            field.removeAttribute("aria-invalid"),
        );

        hideToast();
    };

    const setLoading = (loading) => {
        submit.disabled = loading;
        spinner.hidden = !loading;
        label.textContent = loading ? "Sending…" : labelText;
    };

    // Laravel returns { errors: { field: ['message', ...] } } with status 422.
    const showFieldErrors = (errors) => {
        let firstInvalid = null;

        Object.entries(errors).forEach(([field, messages]) => {
            const node = form.querySelector('[data-error-for="' + field + '"]');
            const input = form.elements[field];

            if (node) {
                node.textContent = messages[0];
                node.hidden = false;
            }

            if (input) {
                input.setAttribute("aria-invalid", "true");
                firstInvalid = firstInvalid ?? input;
            }
        });

        firstInvalid?.focus();
    };

    // Clear a field's error as soon as the visitor edits it.
    form.addEventListener("input", (event) => {
        const field = event.target;
        const node = form.querySelector(
            '[data-error-for="' + field.name + '"]',
        );

        if (node) {
            node.hidden = true;
            node.textContent = "";
        }

        field.removeAttribute("aria-invalid");
    });

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        clearFeedback();
        setLoading(true);

        try {
            const response = await fetch("/api/portfolio/messages", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                },
                body: JSON.stringify(Object.fromEntries(new FormData(form))),
            });

            const data = await response.json().catch(() => ({}));

            if (response.status === 201) {
                form.reset();
                showToast(
                    "success",
                    "Message sent",
                    "Thanks for reaching out. I'll reply soon.",
                );
            } else if (response.status === 422) {
                showFieldErrors(data.errors ?? {});
                showToast(
                    "error",
                    "Check the highlighted fields",
                    "Some details need fixing before we can send.",
                );
            } else if (response.status === 429) {
                showToast(
                    "warning",
                    "Too many messages",
                    "Please wait a minute and try again.",
                );
            } else {
                showToast(
                    "error",
                    "Something went wrong",
                    "Please try again later.",
                );
            }
        } catch (error) {
            showToast(
                "error",
                "Couldn't send your message",
                "Check your connection and try again.",
            );
        } finally {
            setLoading(false);
        }
    });
}
