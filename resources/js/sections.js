import { getJson } from "./api";
import { reveal } from "./animations";
import { SKILL_ICONS, DARK_ICONS } from "./skill-icons";

// Inline SVG icons (no icon library needed). Unknown keys fall back to the "code" icon.
const ICONS = {
    Frontend:
        '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 9h18"/>',
    Backend:
        '<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01"/><path d="M7 16.5h.01"/>',
    Database:
        '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6"/><path d="M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>',
    Tools: '<path d="M4 20l4.5-1 10-10a2.1 2.1 0 00-3-3l-10 10L4 20z"/><path d="M14 7l3 3"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="M21 16l-5-5-8 8"/>',
    award: '<circle cx="12" cy="9" r="5"/><path d="M8.5 13.5L7 21l5-2.5 5 2.5-1.5-7.5"/>',
    api: '<path d="M4 9h13l-3-3"/><path d="M20 15H7l3 3"/>',
    code: '<path d="M8 8l-4 4 4 4"/><path d="M16 8l4 4-4 4"/><path d="M13.5 5l-3 14"/>',
};

// Small helper to create an element with classes and plain text (safe against HTML in data).
function el(tag, className = "", text = "") {
    const node = document.createElement(tag);

    if (className) node.className = className;
    if (text) node.textContent = text;

    return node;
}

function createIcon(key, className = "h-6 w-6 shrink-0 text-sky-300") {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");

    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("class", className);
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.8");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    svg.innerHTML = ICONS[key] ?? ICONS.code;

    return svg;
}

// Shows only one panel (loading, error or ready) at a time inside a section.
function createPanelSwitcher(root) {
    const panels = root.querySelectorAll("[data-when]");

    return (state) => {
        panels.forEach((panel) => {
            panel.hidden = panel.dataset.when !== state;
        });
    };
}

// Loads a list from our API into a container. Handles loading, error and the retry button.
function loadSection({
    rootId,
    gridId,
    retryId,
    path,
    render,
    transform = (data) => data,
}) {
    const root = document.getElementById(rootId);
    if (!root) return;

    const show = createPanelSwitcher(root);
    const grid = document.getElementById(gridId);
    const retry = document.getElementById(retryId);

    const load = async () => {
        show("loading");

        try {
            const items = transform(await getJson(path));

            if (!items.length) throw new Error("No data returned");

            grid.replaceChildren(...items.map(render));
            show("ready");
            reveal(grid.querySelectorAll("[data-reveal]"));
        } catch (error) {
            show("error");
        }
    };

    retry?.addEventListener("click", load);
    load();
}

// A skill chip with its technology logo (used in Skills and in the project cards).
function createSkillChip(skill) {
    const chip = el("span", "skill-chip");
    const iconKey = skill.icon_class ?? skill.icon;
    const source = SKILL_ICONS[iconKey];

    if (source) {
        const image = el(
            "img",
            "skill-icon" +
                (DARK_ICONS.includes(iconKey) ? " skill-icon-invert" : ""),
        );
        image.src = source;
        image.alt = "";
        image.width = 16;
        image.height = 16;
        chip.append(image);
    } else {
        chip.append(
            createIcon(
                iconKey === "rest-api" ? "api" : "code",
                "skill-icon text-sky-300",
            ),
        );
    }

    chip.append(document.createTextNode(skill.name));

    return chip;
}

// Level badge: label plus a small 3-bar meter. Unknown levels fall back to Intermediate.
const LEVELS = {
    Beginner: ["level-beginner", 1],
    Intermediate: ["level-intermediate", 2],
    Advanced: ["level-advanced", 3],
};

function createLevelBadge(level) {
    const name = LEVELS[level] ? level : "Intermediate";
    const [className, bars] = LEVELS[name];

    const badge = el("span", "level-badge " + className);
    const meter = el("span", "level-bars");
    meter.setAttribute("aria-hidden", "true");

    for (let i = 1; i <= 3; i++) {
        meter.append(el("i", i <= bars ? "is-on" : ""));
    }

    badge.append(meter, document.createTextNode(name));

    return badge;
}

// ----- Skills (grouped by category: Frontend, Backend, Database, Tools) -----

const CATEGORY_ORDER = ["Frontend", "Backend", "Database", "Tools"];

function groupByCategory(skills) {
    return CATEGORY_ORDER.map((category) => ({
        category,
        skills: skills.filter((skill) => skill.category === category),
    })).filter((group) => group.skills.length > 0);
}

const CATEGORY_ACCENTS = {
    Frontend: "linear-gradient(90deg, #2563eb, #38bdf8)",
    Backend: "linear-gradient(90deg, #7c3aed, #a78bfa)",
    Database: "linear-gradient(90deg, #06b6d4, #22d3ee)",
    Tools: "linear-gradient(90deg, #2563eb, #7c3aed)",
};

const LEVEL_WIDTH = {
    Beginner: "33%",
    Intermediate: "66%",
    Advanced: "100%",
};

// One skill: logo, name, level badge and a progress line at the bottom.
function createSkillTile(skill) {
    const tile = el("div", "skill-tile");
    tile.style.setProperty(
        "--level-w",
        LEVEL_WIDTH[skill.level] ?? LEVEL_WIDTH.Intermediate,
    );

    const iconKey = skill.icon_class ?? skill.icon;
    const source = SKILL_ICONS[iconKey];
    const logo = el("span", "skill-logo");

    if (source) {
        const image = el("img");
        image.src = source;
        image.alt = "";
        image.width = 22;
        image.height = 22;
        logo.append(image);
    } else {
        logo.append(
            createIcon(
                iconKey === "rest-api" ? "api" : "code",
                "h-5 w-5 text-blue-900",
            ),
        );
    }

    const text = el("div", "min-w-0");
    const badge = createLevelBadge(skill.level);
    badge.classList.add("mt-1");
    text.append(
        el(
            "p",
            "whitespace-nowrap text-sm font-medium text-slate-100",
            skill.name,
        ),
        badge,
    );

    tile.append(logo, text);

    return tile;
}

function createCategoryCard(group, index) {
    const card = el("div", "skill-cat");
    card.setAttribute("data-reveal", "");
    card.style.setProperty("--reveal-delay", index * 80 + "ms");
    card.style.setProperty(
        "--accent",
        CATEGORY_ACCENTS[group.category] ?? CATEGORY_ACCENTS.Tools,
    );

    const icon = el("span", "skill-cat-icon");
    icon.append(createIcon(group.category, "h-[17px] w-[17px]"));

    const count = group.skills.length;
    const header = el("div", "mb-4 flex items-center gap-3");
    header.append(
        icon,
        el("h3", "text-base font-medium text-white", group.category),
        el("span", "skill-count", count === 1 ? "1 skill" : count + " skills"),
    );

    const grid = el("div", "skill-grid");
    group.skills.forEach((skill) => grid.append(createSkillTile(skill)));

    card.append(header, grid);

    return card;
}

export function initSkills() {
    loadSection({
        rootId: "skills-root",
        gridId: "skills-grid",
        retryId: "skills-retry",
        path: "/portfolio/skills",
        transform: groupByCategory,
        render: createCategoryCard,
    });
}

// ----- Projects -----

// A link button when the URL exists, otherwise a disabled "soon" placeholder.
// Only http(s) links are accepted, as an extra safety check on data coming from the API.
function createActionLink(label, url) {
    if (url && /^https?:\/\//i.test(url)) {
        const link = el("a", "project-action", label);
        link.href = url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";

        return link;
    }

    const placeholder = el(
        "span",
        "project-action project-action-off",
        label + " ",
    );
    placeholder.setAttribute("aria-disabled", "true");
    placeholder.title = "Coming soon";
    placeholder.append(el("small", "", "soon"));

    return placeholder;
}

// Gradient placeholder, used when a project has no image or its image fails to load.
function fillEmptyShot(shot) {
    shot.classList.add("project-shot-empty");
    shot.replaceChildren(
        createIcon("image", "h-7 w-7"),
        el("span", "", "Screenshot coming soon"),
    );
}

function createProjectCard(project, index) {
    const wrapper = el("article", "project-card h-full");
    wrapper.setAttribute("data-reveal", "");
    wrapper.style.setProperty("--reveal-delay", index * 100 + "ms");

    const card = el("div", "fx-card flex h-full flex-col");

    // Thumbnail, or a gradient placeholder while the project has no image yet
    const shot = el("div", "project-shot");

    if (project.thumbnail_url) {
        const image = el("img", "h-full w-full object-cover");
        image.src = project.thumbnail_url;
        image.alt = "Screenshot of " + project.title;
        image.loading = "lazy";
        image.addEventListener("error", () => fillEmptyShot(shot), {
            once: true,
        });
        shot.append(image);
    } else {
        fillEmptyShot(shot);
    }

    const body = el("div", "flex flex-1 flex-col p-5");
    body.append(
        el("h3", "text-lg font-semibold text-white", project.title),
        el(
            "p",
            "mt-2 flex-1 text-sm leading-relaxed text-slate-300",
            project.summary,
        ),
    );

    const chips = el("div", "mt-4 flex flex-wrap gap-2");
    project.skills.forEach((skill) => chips.append(createSkillChip(skill)));

    const actions = el("div", "mt-5 flex flex-wrap gap-3");
    actions.append(
        createActionLink("GitHub", project.repo_url),
        createActionLink("Demo", project.demo_url),
    );

    body.append(chips, actions);
    card.append(shot, body);
    wrapper.append(card);

    return wrapper;
}

export function initProjects() {
    loadSection({
        rootId: "projects-root",
        gridId: "projects-grid",
        retryId: "projects-retry",
        path: "/portfolio/projects",
        render: createProjectCard,
    });
}

// ----- Experience & Education (vertical timeline, newest first, years only) -----

const TYPE_BADGES = {
    Pendidikan: ["Education", "badge-education"],
    Kerja: ["Work", "badge-work"],
    Organisasi: ["Organization", "badge-organization"],
    Magang: ["Internship", "badge-internship"],
};

function formatPeriod(item) {
    const start = item.start_date?.slice(0, 4);

    if (!start) return "Period not specified";

    if (item.is_current) return start + " – Present";

    const end = item.end_date?.slice(0, 4) ?? start;

    return start === end ? start : start + " – " + end;
}

function createExperienceItem(item, index) {
    const [label, badgeClass] = TYPE_BADGES[item.type] ?? [
        item.type,
        "badge-organization",
    ];

    const entry = el("li", "timeline-item w-full");
    entry.setAttribute("data-reveal", "");
    entry.style.setProperty("--reveal-delay", index * 100 + "ms");

    const card = el("div", "glass min-w-0 flex-1 rounded-2xl p-5");

    const top = el(
        "div",
        "flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between",
    );

    const heading = el("div");
    heading.append(
        el("h3", "text-base font-semibold text-white sm:text-lg", item.title),
        el("p", "mt-1 text-sm text-slate-300", item.organization),
    );

    const meta = el("div", "sm:text-right");
    meta.append(
        el("p", "text-sm text-cyan-200", formatPeriod(item)),
        el("span", "type-badge " + badgeClass, label),
    );

    top.append(heading, meta);
    card.append(top);

    if (item.description) {
        card.append(
            el(
                "p",
                "mt-3 text-sm leading-relaxed text-slate-400",
                item.description,
            ),
        );
    }

    entry.append(el("span", "timeline-dot"), card);

    return entry;
}

export function initExperience() {
    loadSection({
        rootId: "experience-root",
        gridId: "experience-grid",
        retryId: "experience-retry",
        path: "/portfolio/experiences",
        render: createExperienceItem,
    });
}

// ----- Certificates -----

function createCertificateCard(item, index) {
    const card = el("div", "glass flex items-center gap-4 rounded-2xl p-4");
    card.setAttribute("data-reveal", "");
    card.style.setProperty("--reveal-delay", index * 80 + "ms");

    const icon = el("span", "cert-icon");
    icon.append(createIcon("award", "h-5 w-5"));

    const text = el("div", "min-w-0");
    text.append(
        el("h3", "text-sm font-medium text-white", item.title),
        el(
            "p",
            "mt-1 text-xs text-slate-400",
            item.issuer +
                " · " +
                (item.issued_date?.slice(0, 4) ?? "Year unknown"),
        ),
    );

    // The credential link only appears when a certificate has an http(s) URL (none yet).
    if (item.credential_url && /^https?:\/\//i.test(item.credential_url)) {
        const link = el(
            "a",
            "mt-2 inline-block text-xs text-sky-300 hover:underline",
            "View credential",
        );
        link.href = item.credential_url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        text.append(link);
    }

    card.append(icon, text);

    return card;
}

export function initCertificates() {
    loadSection({
        rootId: "certificates-root",
        gridId: "certificates-grid",
        retryId: "certificates-retry",
        path: "/portfolio/certificates",
        render: createCertificateCard,
    });
}
