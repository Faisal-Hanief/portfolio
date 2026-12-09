
@php
    $input = 'w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-white placeholder-slate-500 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30';
    $err = 'mt-1 hidden text-sm text-red-400';
    $label = 'mb-1.5 block text-sm font-medium text-slate-300';
@endphp

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex, nofollow">
    <title>Dashboard | Admin</title>

    @vite(['resources/css/app.css', 'resources/js/admin/dashboard.js'])
</head>
<body class="min-h-screen bg-[#070b1a] text-slate-200 antialiased">

    <header class="sticky top-0 z-30 border-b border-white/10 bg-[#070b1a]/80 backdrop-blur">
        <div class="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
            <div>
                <p class="text-xs uppercase tracking-[0.3em] text-cyan-400">// admin</p>
                <h1 class="text-lg font-bold text-white">Dashboard</h1>
            </div>

            <div class="flex items-center gap-3">
                <span class="hidden text-sm text-slate-400 sm:inline">
                    Signed in as <span id="admin-name" class="text-slate-200">Admin</span>
                </span>

                <a href="/" target="_blank" rel="noopener"
                   class="hidden rounded-lg border border-white/10 px-3 py-1.5 text-sm text-slate-300 transition hover:border-cyan-400/60 hover:text-cyan-300 sm:inline">
                    View site
                </a>

                <button id="logout-btn" type="button"
                        class="rounded-lg bg-white/10 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-red-500/80">
                    Logout
                </button>
            </div>
        </div>
    </header>

    <main class="mx-auto max-w-6xl px-4 py-8">
        <div id="demo-banner"
             class="mb-6 hidden rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-sm text-amber-200">
            You are signed in with the read-only demo account.
            Create, edit, delete, Trash and Messages are disabled.
        </div>

        <nav class="mb-6 flex gap-1 border-b border-white/10"
             aria-label="Dashboard sections">
            <button type="button" data-tab="projects"
                    class="-mb-px border-b-2 px-4 py-2.5 text-sm font-medium transition">
                Projects
            </button>

            <button type="button" data-tab="trash"
                    class="-mb-px border-b-2 px-4 py-2.5 text-sm font-medium transition">
                Trash
            </button>

            <button type="button" data-tab="messages"
                    class="-mb-px inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition">
                Messages
                <span id="badge-messages"
                      class="hidden rounded-full bg-cyan-500 px-2 py-0.5 text-xs font-semibold text-slate-900">
                    0
                </span>
            </button>
        </nav>

        <section id="panel" aria-live="polite"></section>
    </main>

    {{-- Create / Edit project --}}
    <div id="project-modal"
         class="fixed inset-0 z-40 hidden items-center justify-center bg-black/70 p-4"
         role="dialog" aria-modal="true" aria-labelledby="project-modal-title">
        <div class="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/10 bg-[#0c1226] p-6 shadow-2xl">
            <div class="mb-5 flex items-start justify-between gap-4">
                <h2 id="project-modal-title" class="text-xl font-bold text-white">
                    New project
                </h2>

                <button type="button" data-close="project-modal"
                        class="text-slate-400 transition hover:text-white"
                        aria-label="Close">
                    &times;
                </button>
            </div>

            <form id="project-form" novalidate class="space-y-4">
                <div>
                    <label for="f-title" class="{{ $label }}">Title</label>
                    <input id="f-title" name="title" type="text"
                           maxlength="150" class="{{ $input }}">
                    <p data-error-for="title" class="{{ $err }}"></p>
                </div>

                <div>
                    <label for="f-summary" class="{{ $label }}">Summary</label>
                    <input id="f-summary" name="summary" type="text"
                           maxlength="255" class="{{ $input }}">
                    <p data-error-for="summary" class="{{ $err }}"></p>
                </div>

                <div>
                    <label for="f-description" class="{{ $label }}">
                        Description
                    </label>
                    <textarea id="f-description" name="description"
                              rows="4" maxlength="2000"
                              class="{{ $input }}"></textarea>
                    <p data-error-for="description" class="{{ $err }}"></p>
                </div>

                <div>
                    <label for="f-thumb" class="{{ $label }}">
                        Thumbnail
                        <span class="text-slate-500">
                            (path like images/projects/app.png, or a full URL)
                        </span>
                    </label>

                    <input id="f-thumb" name="thumbnail_url" type="text"
                           maxlength="255" class="{{ $input }}">

                    <p data-error-for="thumbnail_url" class="{{ $err }}"></p>

                    <div id="thumb-preview"
                         class="mt-3 hidden items-center gap-3">
                        <img id="thumb-img" alt="Thumbnail preview"
                             class="h-20 w-32 rounded-lg border border-white/10 object-cover">
                        <span id="thumb-hint" class="text-sm text-slate-400"></span>
                    </div>
                </div>

                <div class="grid gap-4 sm:grid-cols-2">
                    <div>
                        <label for="f-demo" class="{{ $label }}">Demo URL</label>
                        <input id="f-demo" name="demo_url" type="url"
                               placeholder="https://" class="{{ $input }}">
                        <p data-error-for="demo_url" class="{{ $err }}"></p>
                    </div>

                    <div>
                        <label for="f-github" class="{{ $label }}">GitHub URL</label>
                        <input id="f-github" name="github_url" type="url"
                               placeholder="https://github.com/..."
                               class="{{ $input }}">
                        <p data-error-for="github_url" class="{{ $err }}"></p>
                    </div>
                </div>

                <div>
                    <span class="{{ $label }}">Skills</span>
                    <div id="skill-picker" class="flex flex-wrap gap-2"></div>
                    <p data-error-for="skill_ids" class="{{ $err }}"></p>
                </div>

                <label class="flex cursor-pointer items-center gap-3 text-sm text-slate-300">
                    <input id="f-featured" name="is_featured"
                           type="checkbox" class="h-4 w-4 accent-cyan-400">
                    Featured project
                </label>

                <div class="flex justify-end gap-3 pt-2">
                    <button type="button" data-close="project-modal"
                            class="rounded-xl border border-white/10 px-5 py-2.5 text-sm text-slate-300 transition hover:bg-white/5">
                        Cancel
                    </button>

                    <button id="save-btn" type="submit"
                            class="btn-gradient inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60">
                        <span id="save-spinner" class="btn-spinner hidden"></span>
                        <span id="save-label">Save project</span>
                    </button>
                </div>
            </form>
        </div>
    </div>

    {{-- Delete confirmation --}}
    <div id="confirm-modal"
         class="fixed inset-0 z-50 hidden items-center justify-center bg-black/70 p-4"
         role="alertdialog" aria-modal="true"
         aria-labelledby="confirm-title">
        <div class="w-full max-w-md rounded-2xl border border-white/10 bg-[#0c1226] p-6 shadow-2xl">
            <h2 id="confirm-title" class="text-lg font-bold text-white">
                Delete this project?
            </h2>

            <p class="mt-2 text-sm text-slate-400">
                <span id="confirm-name" class="font-medium text-slate-200"></span>
                will be moved to Trash. You can restore it later.
            </p>

            <div class="mt-6 flex justify-end gap-3">
                <button id="confirm-no" type="button"
                        class="rounded-xl border border-white/10 px-5 py-2.5 text-sm text-slate-300 transition hover:bg-white/5">
                    Cancel
                </button>

                <button id="confirm-yes" type="button"
                        class="inline-flex items-center gap-2 rounded-xl bg-red-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-600 disabled:opacity-60">
                    <span id="confirm-spinner" class="btn-spinner hidden"></span>
                    <span id="confirm-label">Delete</span>
                </button>
            </div>
        </div>
    </div>

    {{-- Toast notifications --}}
    <div id="toasts"
         class="pointer-events-none fixed bottom-4 right-4 z-[60] flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-2">
    </div>

</body>
</html>
