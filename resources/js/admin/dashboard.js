import {
    adminFetch,
    clearSession,
    getName,
    getToken,
    isDemoAccount,
    redirectToLogin,
} from "./auth.js";

const panel = document.getElementById("panel");
const adminName = document.getElementById("admin-name");
const tabs = document.querySelectorAll("[data-tab]");

const state = {
    activeTab: "projects",
    requestId: 0,
    skills: [],
    selectedSkills: new Set(),
    editingId: null,
    deletingId: null,
};

function createElement(tag, className = "", content = "") {
    const element = document.createElement(tag);
    element.className = className;
    element.textContent = content;
    return element;
}

function showToast(message, type = "success") {
    const container = document.getElementById("toasts");

    if (!container) {
        console.warn("Toast container not found:", message);
        return;
    }

    const styles =
        type === "error"
            ? "border-red-500/30 bg-red-950 text-red-200"
            : "border-cyan-400/30 bg-[#10243a] text-cyan-100";

    const toast = createElement(
        "div",
        `pointer-events-auto rounded-xl border px-4 py-3 text-sm shadow-xl ${styles}`,
        message,
    );

    toast.setAttribute("role", type === "error" ? "alert" : "status");

    container.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 4000);
}

function updateDemoBanner() {
    const banner = document.getElementById("demo-banner");

    if (!banner) {
        return;
    }

    banner.classList.toggle("hidden", !isDemoAccount());
}

async function loadSkills() {
    try {
        const response = await fetch("/api/skills", {
            headers: {
                Accept: "application/json",
            },
        });

        if (!response.ok) {
            throw new Error("Failed to load skills");
        }

        const body = await response.json();

        state.skills = (body.data ?? []).flatMap((group) => group.skills ?? []);
    } catch (error) {
        console.error("Failed to load skills:", error);
        state.skills = [];
    }

    renderSkillPicker();
}

function renderSkillPicker() {
    const picker = document.getElementById("skill-picker");
    picker.replaceChildren();

    if (state.skills.length === 0) {
        picker.appendChild(
            createElement(
                "span",
                "text-sm text-slate-400",
                "No skills available.",
            ),
        );
        return;
    }

    state.skills.forEach((skill) => {
        const selected = state.selectedSkills.has(skill.id);

        const button = createElement(
            "button",
            `rounded-full border px-3 py-1.5 text-sm transition ${
                selected
                    ? "border-cyan-400 bg-cyan-400/15 text-cyan-200"
                    : "border-white/10 bg-white/5 text-slate-400 hover:text-white"
            }`,
            skill.name,
        );

        button.type = "button";
        button.setAttribute("aria-pressed", String(selected));

        button.addEventListener("click", () => {
            if (state.selectedSkills.has(skill.id)) {
                state.selectedSkills.delete(skill.id);
            } else {
                state.selectedSkills.add(skill.id);
            }

            renderSkillPicker();
        });

        picker.appendChild(button);
    });
}

function updateThumbnailPreview() {
    const input = document.getElementById("f-thumb");
    const preview = document.getElementById("thumb-preview");
    const image = document.getElementById("thumb-img");
    const hint = document.getElementById("thumb-hint");

    const path = input.value.trim();

    if (!path) {
        preview.classList.add("hidden");
        preview.classList.remove("flex");
        image.removeAttribute("src");
        hint.textContent = "";
        return;
    }

    const source = /^https?:\/\//i.test(path)
        ? path
        : `/${path.replace(/^\/+/, "")}`;

    preview.classList.remove("hidden");
    preview.classList.add("flex");

    image.classList.remove("hidden");
    hint.textContent = "Loading preview...";

    image.onload = () => {
        hint.textContent = "Preview available";
    };

    image.onerror = () => {
        image.classList.add("hidden");
        hint.textContent = "Image not found. Check the path or URL.";
    };

    image.src = source;
}

const projectModal = document.getElementById("project-modal");
const projectForm = document.getElementById("project-form");

function openProjectModal(project = null) {
    projectForm.reset();
    clearProjectErrors();

    state.editingId = project?.id ?? null;
    state.selectedSkills = new Set(
        (project?.skills ?? []).map((skill) => skill.id),
    );

    document.getElementById("project-modal-title").textContent = project
        ? "Edit project"
        : "New project";

    projectForm.elements.title.value = project?.title ?? "";
    projectForm.elements.summary.value = project?.summary ?? "";
    projectForm.elements.description.value = project?.description ?? "";
    projectForm.elements.thumbnail_url.value = project?.thumbnail_path ?? "";
    projectForm.elements.demo_url.value = project?.demo_url ?? "";
    projectForm.elements.github_url.value = project?.github_url ?? "";
    projectForm.elements.is_featured.checked = Boolean(project?.is_featured);

    renderSkillPicker();
    updateThumbnailPreview();

    projectModal.classList.remove("hidden");
    projectModal.classList.add("flex");
    document.body.classList.add("overflow-hidden");

    projectForm.elements.title.focus();
}

function closeProjectModal() {
    projectModal.classList.add("hidden");
    projectModal.classList.remove("flex");

    document.body.classList.remove("overflow-hidden");
}

function openDeleteConfirmation(project) {
    state.deletingId = project.id;

    document.getElementById("confirm-name").textContent = project.title;

    const modal = document.getElementById("confirm-modal");

    modal.classList.remove("hidden");
    modal.classList.add("flex");
}

function closeDeleteConfirmation() {
    state.deletingId = null;

    const modal = document.getElementById("confirm-modal");

    modal.classList.add("hidden");
    modal.classList.remove("flex");
}

async function confirmDeleteProject() {
    const projectId = state.deletingId;

    if (projectId === null) {
        return;
    }

    const button = document.getElementById("confirm-yes");
    const spinner = document.getElementById("confirm-spinner");
    const label = document.getElementById("confirm-label");

    button.disabled = true;
    spinner.classList.remove("hidden");
    label.textContent = "Deleting...";

    try {
        const { res, body } = await adminFetch(
            `/api/admin/projects/${projectId}`,
            { method: "DELETE" },
        );

        if (!res.ok) {
            showToast(body.message || "Failed to delete project.", "error");
            return;
        }

        closeDeleteConfirmation();
        await loadTab("projects");
        showToast("Project moved to trash successfully.");
    } catch (error) {
        if (
            error.message !== "Not authenticated" &&
            error.message !== "Session expired"
        ) {
            showToast("Cannot delete project. Please try again.", "error");
        }
    } finally {
        button.disabled = false;
        spinner.classList.add("hidden");
        label.textContent = "Delete";
    }
}

async function restoreProject(projectId) {
    try {
        const { res, body } = await adminFetch(
            `/api/admin/projects/${projectId}/restore`,
            { method: "POST" },
        );

        if (!res.ok) {
            showToast(body?.message || "Failed to restore project.", "error");
            return;
        }

        await loadTab("trash");
        showToast("Project restored successfully.");
    } catch (error) {
        if (
            error.message === "Not authenticated" ||
            error.message === "Session expired"
        ) {
            return;
        }

        showToast("Cannot restore project. Please try again.", "error");
    }
}

function showMessage(message, isError = false) {
    const element = createElement(
        "div",
        `rounded-xl border border-white/10 bg-white/5 p-6 text-center text-sm ${
            isError ? "text-red-300" : "text-slate-400"
        }`,
        message,
    );

    panel.replaceChildren(element);
}

function updateTabs() {
    tabs.forEach((tab) => {
        const active = tab.dataset.tab === state.activeTab;

        tab.classList.toggle("border-cyan-400", active);
        tab.classList.toggle("text-white", active);
        tab.classList.toggle("border-transparent", !active);
        tab.classList.toggle("text-slate-400", !active);

        tab.setAttribute("aria-selected", String(active));
    });
}

function renderProjects(projects, mode = "projects") {
    const container = createElement("div", "space-y-4");
    const isTrash = mode === "trash";

    // Section heading
    const heading = isTrash
        ? `Trash (${projects.length})`
        : `Projects (${projects.length})`;

    const header = createElement(
        "div",
        "flex flex-wrap items-center justify-between gap-3",
    );

    header.appendChild(
        createElement("h2", "text-xl font-semibold text-white", heading),
    );

    // Create Project button
    if (!isTrash && !isDemoAccount()) {
        const newProjectButton = createElement(
            "button",
            "btn-gradient rounded-xl px-4 py-2 text-sm font-semibold text-white",
            "+ New project",
        );

        newProjectButton.type = "button";
        newProjectButton.addEventListener("click", () => {
            openProjectModal();
        });

        header.appendChild(newProjectButton);
    }

    container.appendChild(header);

    // Empty state
    if (projects.length === 0) {
        const emptyMessage = isTrash
            ? "Trash is empty."
            : "No projects available.";

        container.appendChild(
            createElement(
                "p",
                "rounded-xl border border-white/10 bg-white/5 p-6 text-sm text-slate-400",
                emptyMessage,
            ),
        );

        panel.replaceChildren(container);
        return;
    }

    // Render project cards
    for (const project of projects) {
        const card = createElement(
            "article",
            "rounded-xl border border-white/10 bg-white/5 p-5",
        );

        // Project title
        card.appendChild(
            createElement(
                "h3",
                "font-semibold text-white",
                project.title || "Untitled project",
            ),
        );

        // Summary or deletion information
        const description = isTrash
            ? `Deleted: ${project.deleted_at || "Unknown"}`
            : project.summary || "No description available.";

        card.appendChild(
            createElement("p", "mt-2 text-sm text-slate-400", description),
        );

        // Actions
        if (!isTrash && !isDemoAccount()) {
            const actions = createElement(
                "div",
                "mt-4 flex flex-wrap items-center gap-2",
            );

            const editButton = createElement(
                "button",
                "rounded-lg border border-white/10 px-4 py-2 text-sm text-slate-200 transition hover:border-cyan-400 hover:text-cyan-300",
                "Edit",
            );

            editButton.type = "button";

            editButton.addEventListener("click", () => {
                openProjectModal(project);
            });

            actions.appendChild(editButton);

            const deleteButton = createElement(
                "button",
                "rounded-lg border border-red-500/30 px-4 py-2 text-sm text-red-300 transition hover:bg-red-500/10",
                "Delete",
            );

            deleteButton.type = "button";

            deleteButton.addEventListener("click", () => {
                openDeleteConfirmation(project);
            });

            actions.appendChild(deleteButton);
            card.appendChild(actions);
        } else if (isTrash && !isDemoAccount()) {
            const restoreButton = createElement(
                "button",
                "mt-4 rounded-lg border border-cyan-400/30 px-4 py-2 text-sm text-cyan-300 transition hover:bg-cyan-400/10 disabled:opacity-50",
                "Restore",
            );

            restoreButton.type = "button";

            restoreButton.addEventListener("click", async () => {
                restoreButton.disabled = true;
                restoreButton.textContent = "Restoring...";

                try {
                    await restoreProject(project.id);
                } finally {
                    restoreButton.disabled = false;
                    restoreButton.textContent = "Restore";
                }
            });

            card.appendChild(restoreButton);
        }

        container.appendChild(card);
    }

    panel.replaceChildren(container);
}

function renderMessages(messages, unreadCount = 0) {
    const container = createElement("div", "space-y-4");

    const heading = createElement(
        "h2",
        "text-xl font-semibold text-white",
        `Messages (${messages.length})`,
    );

    container.appendChild(heading);

    const badge = document.getElementById("badge-messages");
    badge.textContent = String(unreadCount);
    badge.classList.toggle("hidden", unreadCount === 0);

    if (messages.length === 0) {
        container.appendChild(
            createElement(
                "p",
                "rounded-xl border border-white/10 p-6 text-sm text-slate-400",
                "No messages yet.",
            ),
        );

        panel.replaceChildren(container);
        return;
    }

    for (const message of messages) {
        const card = createElement(
            "article",
            "rounded-xl border border-white/10 bg-white/5 p-5",
        );

        card.appendChild(
            createElement("h3", "font-semibold text-white", message.subject),
        );

        card.appendChild(
            createElement(
                "p",
                "mt-1 text-xs text-slate-400",
                `${message.sender_name} (${message.sender_email})`,
            ),
        );

        card.appendChild(
            createElement(
                "p",
                "mt-3 whitespace-pre-wrap text-sm text-slate-300",
                message.body,
            ),
        );

        card.appendChild(
            createElement(
                "p",
                "mt-3 text-xs text-slate-500",
                message.is_read ? "Read" : "Unread",
            ),
        );

        if (!message.is_read) {
            const markReadButton = createElement(
                "button",
                "mt-3 rounded-lg border border-cyan-400/30 px-3 py-2 text-sm text-cyan-300 transition hover:bg-cyan-400/10",
                "Mark as read",
            );

            markReadButton.type = "button";

            markReadButton.addEventListener("click", () => {
                markMessageAsRead(message.id, markReadButton);
            });

            card.appendChild(markReadButton);
        }

        container.appendChild(card);
    }

    panel.replaceChildren(container);
}

async function markMessageAsRead(messageId, button) {
    button.disabled = true;
    button.textContent = "Updating...";

    try {
        const { res, body } = await adminFetch(
            `/api/admin/messages/${messageId}/read`,
            { method: "PATCH" },
        );

        if (!res.ok) {
            showMessage(body.message || "Failed to update message.", true);
            return;
        }

        await loadTab("messages");
        showToast("Message marked as read.");
    } catch (error) {
        if (
            error.message === "Not authenticated" ||
            error.message === "Session expired"
        ) {
            return;
        }

        showMessage("Cannot update message. Check your connection.", true);
    } finally {
        button.disabled = false;
        button.textContent = "Mark as read";
    }
}

async function loadTab(tabName) {
    if (isDemoAccount() && tabName !== "projects") {
        showToast("This feature is unavailable for demo accounts.", "error");
        return;
    }
    const endpoints = {
        projects: "/api/admin/projects",
        trash: "/api/admin/projects/trashed",
        messages: "/api/admin/messages",
    };

    const endpoint = endpoints[tabName];

    if (!endpoint) {
        showMessage("Unknown dashboard section.", true);
        return;
    }

    const currentRequest = ++state.requestId;

    showMessage("Loading...");

    try {
        const { res, body } = await adminFetch(endpoint);

        if (currentRequest !== state.requestId) {
            return;
        }

        if (res.status === 403) {
            showMessage(
                "You do not have permission to access this section.",
                true,
            );
            return;
        }

        if (!res.ok) {
            showMessage(body.message || "Failed to load data.", true);
            return;
        }

        if (tabName === "messages") {
            renderMessages(body.data ?? [], body.unread_count ?? 0);
        } else {
            renderProjects(body.data ?? [], tabName);
        }
    } catch (error) {
        console.error("Dashboard loadTab error:", error);

        if (currentRequest !== state.requestId) {
            return;
        }

        if (
            error.message === "Not authenticated" ||
            error.message === "Session expired"
        ) {
            return;
        }

        showMessage("Cannot load data. Check your connection.", true);
    }
}

function clearProjectErrors() {
    projectForm.querySelectorAll("[data-error-for]").forEach((element) => {
        element.textContent = "";
        element.classList.add("hidden");
    });
}

function showProjectErrors(errors) {
    Object.entries(errors).forEach(([field, messages]) => {
        const key = field.startsWith("skill_ids") ? "skill_ids" : field;

        const element = projectForm.querySelector(`[data-error-for="${key}"]`);

        if (element) {
            element.textContent = messages[0];
            element.classList.remove("hidden");
        }
    });
}

async function logout() {
    const button = document.getElementById("logout-btn");

    button.disabled = true;
    button.textContent = "Logging out...";

    try {
        const { res, body } = await adminFetch("/api/logout", {
            method: "POST",
        });

        if (!res.ok) {
            showToast(
                body?.message || "Logout failed. Please try again.",
                "error",
            );
            return;
        }

        clearSession();
        window.location.replace("/admin/login");
    } catch (error) {
        if (
            error.message === "Not authenticated" ||
            error.message === "Session expired"
        ) {
            return;
        }

        showToast("Cannot log out. Check your connection.", "error");
    } finally {
        button.disabled = false;
        button.textContent = "Logout";
    }
}

function initializeDashboard() {
    if (!getToken()) {
        redirectToLogin();
        return;
    }

    adminName.textContent = getName();
    updateDemoBanner();

    if (isDemoAccount()) {
        tabs.forEach((tab) => {
            if (tab.dataset.tab !== "projects") {
                tab.disabled = true;
                tab.classList.add("opacity-40", "cursor-not-allowed");
                tab.setAttribute("aria-disabled", "true");
            }
        });
    }

    tabs.forEach((tab) => {
        tab.addEventListener("click", () => {
            state.activeTab = tab.dataset.tab;
            state.requestId++;
            updateTabs();
            loadTab(state.activeTab);
        });
    });

    document
        .querySelectorAll('[data-close="project-modal"]')
        .forEach((button) => {
            button.addEventListener("click", closeProjectModal);
        });

    projectModal.addEventListener("click", (event) => {
        if (event.target === projectModal) {
            closeProjectModal();
        }
    });

    document.addEventListener("keydown", (event) => {
        if (
            event.key === "Escape" &&
            !projectModal.classList.contains("hidden")
        ) {
            closeProjectModal();
        }
    });

    document
        .getElementById("f-thumb")
        .addEventListener("input", updateThumbnailPreview);

    document
        .getElementById("confirm-no")
        .addEventListener("click", closeDeleteConfirmation);

    document
        .getElementById("confirm-yes")
        .addEventListener("click", confirmDeleteProject);

    document.getElementById("logout-btn").addEventListener("click", logout);

    loadSkills();
    updateTabs();
    loadTab("projects");

    projectForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        clearProjectErrors();

        const saveButton = document.getElementById("save-btn");
        const saveSpinner = document.getElementById("save-spinner");
        const saveLabel = document.getElementById("save-label");

        const payload = {
            title: projectForm.elements.title.value.trim(),
            summary: projectForm.elements.summary.value.trim(),
            description: projectForm.elements.description.value.trim(),
            thumbnail_url: projectForm.elements.thumbnail_url.value.trim(),
            demo_url: projectForm.elements.demo_url.value.trim() || null,
            github_url: projectForm.elements.github_url.value.trim() || null,
            is_featured: projectForm.elements.is_featured.checked,
            skill_ids: [...state.selectedSkills],
        };

        saveButton.disabled = true;
        saveSpinner.classList.remove("hidden");
        saveLabel.textContent = "Saving...";

        const editing = state.editingId !== null;

        try {
            const { res, body } = await adminFetch(
                editing
                    ? `/api/admin/projects/${state.editingId}`
                    : "/api/admin/projects",
                {
                    method: editing ? "PUT" : "POST",
                    body: JSON.stringify(payload),
                },
            );

            if (res.status === 422 && body.errors) {
                showProjectErrors(body.errors);
                return;
            }

            if (!res.ok) {
                showToast(body.message || "Failed to create project.", "error");
                return;
            }

            closeProjectModal();
            await loadTab("projects");

            showToast(
                editing
                    ? "Project updated successfully."
                    : "Project created successfully.",
                "success",
            );
        } catch (error) {
            if (
                error.message !== "Not authenticated" &&
                error.message !== "Session expired"
            ) {
                showToast(
                    "Cannot save project. Check your connection.",
                    "error",
                );
            }
        } finally {
            saveButton.disabled = false;
            saveSpinner.classList.add("hidden");
            saveLabel.textContent = "Save project";
        }
    });
}

initializeDashboard();
