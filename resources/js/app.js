import {
    initLoader,
    initNavbar,
    initReveal,
    initTyping,
    initCounters,
    initCardEffects,
} from "./animations";
import {
    initSkills,
    initProjects,
    initExperience,
    initCertificates,
} from "./sections";
import { initContactForm } from "./contact";
import { initGitHubStats } from "./github";

initNavbar();
initSkills();
initProjects();
initExperience();
initCertificates();
initCardEffects();
initContactForm();
initGitHubStats();

initLoader().then(() => {
    initReveal();
    initTyping();
    initCounters();
});
