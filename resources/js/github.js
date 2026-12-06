// GitHub Stats: mengambil data profil publik dari GitHub API.
// Jika API gagal, widget tidak ditampilkan.

function el(tag, className = "", text = "") {
    const node = document.createElement(tag);

    if (className) node.className = className;
    if (text) node.textContent = text;

    return node;
}

// "1 repo", "2 repos", "0 followers"
function plural(count, word) {
    const n = Number(count);

    return n + " " + word + (n === 1 ? "" : "s");
}

export async function initGitHubStats() {
    const container = document.getElementById("github-stats");
    const username = container?.dataset.username;

    if (!container || !username) return;

    try {
        const response = await fetch(
            "https://api.github.com/users/" + encodeURIComponent(username),
            {
                headers: {
                    Accept: "application/vnd.github+json",
                },
            },
        );

        if (!response.ok) return;

        const data = await response.json();

        const pill = el("a", "github-pill");
        pill.href = "https://github.com/" + encodeURIComponent(data.login);
        pill.target = "_blank";
        pill.rel = "noopener noreferrer";

        if (/^https:\/\//.test(data.avatar_url ?? "")) {
            const avatar = el("img", "h-6 w-6 rounded-full");
            avatar.src = data.avatar_url;
            avatar.alt = "";
            avatar.width = 24;
            avatar.height = 24;
            pill.append(avatar);
        }

        pill.append(
            el("span", "font-medium text-white", "@" + data.login),
            el("span", "", plural(data.public_repos, "repo")),
            el("span", "", plural(data.followers, "follower")),
        );

        container.replaceChildren(pill);
    } catch (error) {
        // Gagal mengambil data GitHub: footer tetap ditampilkan tanpa widget.
    }
}
