
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex, nofollow">
    <title>Admin Login | Faisal Hanief</title>

    @vite(['resources/css/app.css', 'resources/js/admin/login.js'])
</head>
<body class="min-h-screen bg-[#070b1a] text-slate-200 antialiased">
    <main class="relative flex min-h-screen items-center justify-center overflow-hidden px-4">
        <div class="pointer-events-none absolute -top-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-indigo-600/20 blur-3xl"></div>
        <div class="pointer-events-none absolute bottom-0 right-0 h-80 w-80 rounded-full bg-cyan-500/10 blur-3xl"></div>

        <div class="relative w-full max-w-md rounded-2xl border border-white/10 bg-white/[0.04] p-8 shadow-2xl backdrop-blur">
            <p class="text-xs uppercase tracking-[0.3em] text-cyan-400">// admin</p>

            <h1 class="mt-2 text-2xl font-bold text-white">
                Sign in to dashboard
            </h1>

            <p class="mt-1 text-sm text-slate-400">
                Manage projects and visitor messages.
            </p>

            <div
                id="login-alert"
                role="alert"
                class="mt-5 hidden rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
            ></div>

            <form id="login-form" novalidate class="mt-6 space-y-5">
                <div>
                    <label for="email" class="mb-1.5 block text-sm font-medium text-slate-300">
                        Email
                    </label>

                    <input
                        id="email"
                        name="email"
                        type="email"
                        autocomplete="username"
                        required
                        placeholder="you@example.com"
                        class="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-slate-500 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30"
                    >

                    <p data-error-for="email" class="mt-1 hidden text-sm text-red-400"></p>
                </div>

                <div>
                    <label for="password" class="mb-1.5 block text-sm font-medium text-slate-300">
                        Password
                    </label>

                    <input
                        id="password"
                        name="password"
                        type="password"
                        autocomplete="current-password"
                        required
                        placeholder="Your password"
                        class="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-slate-500 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30"
                    >

                    <p data-error-for="password" class="mt-1 hidden text-sm text-red-400"></p>
                </div>

                <button
                    id="login-btn"
                    type="submit"
                    class="btn-gradient inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
                >
                    <span id="login-spinner" class="btn-spinner hidden"></span>
                    <span id="login-label">Sign in</span>
                </button>
            </form>

            <a href="/" class="mt-6 block text-center text-sm text-slate-400 transition hover:text-cyan-300">
                &larr; Back to portfolio
            </a>
        </div>
    </main>
</body>
</html>
