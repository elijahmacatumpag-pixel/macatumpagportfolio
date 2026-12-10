const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");

const customCursorMedia = window.matchMedia("(hover: hover) and (pointer: fine)");
const customCursorDot = document.querySelector(".custom-cursor-dot");
const customCursorTrail = document.querySelector(".custom-cursor-trail");

if (customCursorMedia.matches && !motionPreference.matches && customCursorDot && customCursorTrail) {
    let targetX = 0;
    let targetY = 0;
    let dotX = 0;
    let dotY = 0;
    let trailX = 0;
    let trailY = 0;
    let cursorFrame = 0;
    let cursorReady = false;
    let clickTimeout;
    let hoveringInteractive = false;

    const placeCursor = (element, x, y) => {
        element.style.setProperty("--cursor-x", `${x}px`);
        element.style.setProperty("--cursor-y", `${y}px`);
    };

    const animateCursor = () => {
        cursorFrame = 0;
        dotX += (targetX - dotX) * 0.72;
        dotY += (targetY - dotY) * 0.72;
        trailX += (targetX - trailX) * 0.16;
        trailY += (targetY - trailY) * 0.16;
        placeCursor(customCursorDot, dotX, dotY);
        placeCursor(customCursorTrail, trailX, trailY);

        if (Math.abs(targetX - trailX) > 0.15 || Math.abs(targetY - trailY) > 0.15) {
            cursorFrame = requestAnimationFrame(animateCursor);
        } else {
            dotX = trailX = targetX;
            dotY = trailY = targetY;
            placeCursor(customCursorDot, targetX, targetY);
            placeCursor(customCursorTrail, targetX, targetY);
        }
    };

    const setHoverState = (hovering) => {
        if (hovering === hoveringInteractive) return;
        hoveringInteractive = hovering;
        customCursorDot.classList.toggle("is-hovering", hovering);
        customCursorTrail.classList.toggle("is-hovering", hovering);
    };

    const disableCustomCursor = () => {
        document.documentElement.classList.remove("custom-cursor-active");
        customCursorDot.classList.remove("is-visible", "is-clicking", "is-hovering");
        customCursorTrail.classList.remove("is-visible", "is-clicking", "is-hovering");
        setHoverState(false);
        cursorReady = false;
        cancelAnimationFrame(cursorFrame);
        cursorFrame = 0;
    };

    document.addEventListener("pointermove", (event) => {
        if (event.pointerType === "touch" || motionPreference.matches) return;

        targetX = Math.max(20, Math.min(window.innerWidth - 20, event.clientX));
        targetY = Math.max(20, Math.min(window.innerHeight - 20, event.clientY));
        document.documentElement.classList.add("custom-cursor-active");
        customCursorDot.classList.add("is-visible");
        customCursorTrail.classList.add("is-visible");

        if (!cursorReady) {
            dotX = trailX = targetX;
            dotY = trailY = targetY;
            placeCursor(customCursorDot, targetX, targetY);
            placeCursor(customCursorTrail, targetX, targetY);
            cursorReady = true;
        }

        const target = event.target instanceof Element ? event.target.closest("a, button, [role='button'], .card, .project-card") : null;
        setHoverState(Boolean(target));
        if (!cursorFrame) cursorFrame = requestAnimationFrame(animateCursor);
    }, { passive: true });

    document.addEventListener("pointerdown", (event) => {
        if (event.button !== 0 || !cursorReady) return;
        clearTimeout(clickTimeout);
        customCursorDot.classList.add("is-clicking");
        customCursorTrail.classList.add("is-clicking");
        clickTimeout = setTimeout(() => {
            customCursorDot.classList.remove("is-clicking");
            customCursorTrail.classList.remove("is-clicking");
        }, 160);
    });

    document.addEventListener("pointerup", () => {
        clearTimeout(clickTimeout);
        clickTimeout = setTimeout(() => {
            customCursorDot.classList.remove("is-clicking");
            customCursorTrail.classList.remove("is-clicking");
        }, 90);
    });

    document.addEventListener("pointerout", (event) => {
        if (event.relatedTarget) return;
        customCursorDot.classList.remove("is-visible");
        customCursorTrail.classList.remove("is-visible");
        setHoverState(false);
        cursorReady = false;
        cancelAnimationFrame(cursorFrame);
        cursorFrame = 0;
    });

    window.addEventListener("resize", () => {
        if (!cursorReady) return;
        const clampX = (value) => Math.max(20, Math.min(window.innerWidth - 20, value));
        const clampY = (value) => Math.max(20, Math.min(window.innerHeight - 20, value));
        targetX = clampX(targetX);
        targetY = clampY(targetY);
        dotX = clampX(dotX);
        dotY = clampY(dotY);
        trailX = clampX(trailX);
        trailY = clampY(trailY);
        placeCursor(customCursorDot, dotX, dotY);
        placeCursor(customCursorTrail, trailX, trailY);
        if (!cursorFrame) cursorFrame = requestAnimationFrame(animateCursor);
    }, { passive: true });

    window.addEventListener("blur", disableCustomCursor);
    document.addEventListener("keydown", (event) => {
        if (event.key === "Tab") disableCustomCursor();
    });

    const onMotionPreferenceChange = (event) => {
        if (event.matches) disableCustomCursor();
    };
    if (motionPreference.addEventListener) motionPreference.addEventListener("change", onMotionPreferenceChange);
    else motionPreference.addListener(onMotionPreferenceChange);

    const onCursorMediaChange = (event) => {
        if (!event.matches) disableCustomCursor();
    };
    if (customCursorMedia.addEventListener) customCursorMedia.addEventListener("change", onCursorMediaChange);
    else customCursorMedia.addListener(onCursorMediaChange);
}

const navigation = document.querySelector("nav");
const navigationLinks = [...document.querySelectorAll(".nav-links a[href^='#']")];
const sections = [...document.querySelectorAll("main section, body > section")];

function updateNavigationOffset() {
    if (navigation) {
        document.documentElement.style.setProperty(
            "--nav-offset",
            `${navigation.getBoundingClientRect().height + 12}px`
        );
    }
}

updateNavigationOffset();
if ("ResizeObserver" in window && navigation) {
    new ResizeObserver(updateNavigationOffset).observe(navigation);
} else {
    window.addEventListener("resize", updateNavigationOffset, { passive: true });
}

function setActiveNavigation(sectionId) {
    navigationLinks.forEach((link) => {
        const active = link.hash === `#${sectionId}`;
        link.classList.toggle("is-active", active);
        if (active) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
    });
}

navigationLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
        const target = document.getElementById(link.hash.slice(1));
        if (!target) return;
        event.preventDefault();
        if (window.location.hash !== link.hash) {
            window.history.pushState(null, "", link.hash);
        }
        const top = window.scrollY + target.getBoundingClientRect().top - (navigation?.getBoundingClientRect().height ?? 0) - 12;
        window.scrollTo({ top: Math.max(0, top), behavior: motionPreference.matches ? "auto" : "smooth" });
    });
});

if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver((entries) => {
        const visibleSection = entries
            .filter((entry) => entry.isIntersecting)
            .sort((first, second) => second.intersectionRatio - first.intersectionRatio)[0];
        if (visibleSection) setActiveNavigation(visibleSection.target.id);
    }, { rootMargin: "-15% 0px -65% 0px", threshold: [0, 0.15, 0.4] });
    sections.forEach((section) => sectionObserver.observe(section));
} else {
    const updateActiveSection = () => {
        const current = [...sections].reverse().find((section) => section.getBoundingClientRect().top <= (navigation?.getBoundingClientRect().height ?? 0) + 40);
        if (current) setActiveNavigation(current.id);
    };
    window.addEventListener("scroll", updateActiveSection, { passive: true });
    updateActiveSection();
}

function updateScrolledNavigation() {
    navigation?.classList.toggle("is-scrolled", window.scrollY > 16);
}
window.addEventListener("scroll", updateScrolledNavigation, { passive: true });
updateScrolledNavigation();

const profilePhoto = document.querySelector(".hero-photo img");
if (profilePhoto && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    profilePhoto.classList.add("is-tilt-enabled");
    let tiltFrame = 0;

    profilePhoto.addEventListener("pointermove", (event) => {
        if (event.pointerType !== "mouse") return;
        const bounds = profilePhoto.parentElement.getBoundingClientRect();
        const horizontal = (event.clientX - bounds.left) / bounds.width - 0.5;
        const vertical = (event.clientY - bounds.top) / bounds.height - 0.5;
        cancelAnimationFrame(tiltFrame);
        tiltFrame = requestAnimationFrame(() => {
            profilePhoto.style.setProperty("--tilt-x", `${-vertical * 5}deg`);
            profilePhoto.style.setProperty("--tilt-y", `${horizontal * 5}deg`);
        });
    });

    profilePhoto.addEventListener("pointerleave", () => {
        cancelAnimationFrame(tiltFrame);
        profilePhoto.style.removeProperty("--tilt-x");
        profilePhoto.style.removeProperty("--tilt-y");
    });
}

const revealElements = document.querySelectorAll(
    ".section-title, .about-content, .cards > .card, .cards > .project-card, .open-folder-title"
);
revealElements.forEach((element) => element.classList.add("reveal-on-scroll"));

if (motionPreference.matches || !("IntersectionObserver" in window)) {
    revealElements.forEach((element) => element.classList.add("is-revealed"));
} else {
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-revealed");
            observer.unobserve(entry.target);
        });
    }, { threshold: 0.08, rootMargin: "0px 0px -30px 0px" });
    revealElements.forEach((element) => revealObserver.observe(element));
}

document.documentElement.classList.add("js-enabled");

function nextFrame() {
    return new Promise((resolve) => requestAnimationFrame(resolve));
}

function waitForPanelTransition(element) {
    if (motionPreference.matches) return Promise.resolve();

    return new Promise((resolve) => {
        let finished = false;
        const finish = () => {
            if (finished) return;
            finished = true;
            clearTimeout(fallback);
            element.removeEventListener("transitionend", onTransitionEnd);
            resolve();
        };
        const onTransitionEnd = (event) => {
            if (event.target === element && event.propertyName === "max-height") finish();
        };
        const fallback = setTimeout(finish, 500);
        element.addEventListener("transitionend", onTransitionEnd);
    });
}

function scrollToOpenFolder(panel) {
    const navigation = document.querySelector("nav");
    const navHeight = navigation?.getBoundingClientRect().height ?? 0;
    const top = window.scrollY + panel.getBoundingClientRect().top - navHeight - 20;
    window.scrollTo({
        top: Math.max(0, top),
        behavior: motionPreference.matches ? "auto" : "smooth"
    });
}

document.addEventListener("click", async (event) => {
    const showButton = event.target.closest("[data-show-view]");
    const backButton = event.target.closest("[data-back-view]");
    if (!showButton && !backButton) return;

    const trigger = showButton ?? backButton;
    const section = trigger.closest("section");
    const group = showButton
        ? showButton.closest("[data-view-selection]")?.dataset.viewSelection
        : backButton.dataset.backView;
    if (!section || !group) return;

    const selection = section.querySelector(`[data-view-selection="${group}"]`);
    const panels = [...section.querySelectorAll(`[data-view-group="${group}"]`)];
    if (!selection || trigger.disabled) return;

    section.querySelectorAll("[data-show-view], [data-back-view]").forEach((button) => {
        button.disabled = true;
    });

    if (showButton) {
        const selectedCard = showButton.closest(".card");
        selection.querySelectorAll(".card").forEach((card) => card.classList.remove("is-selected"));
        selectedCard?.classList.add("is-selected");

        const panel = panels.find((item) => item.id === showButton.dataset.showView);
        if (panel) {
            selection.classList.add("is-closing");
            panel.hidden = false;
            await nextFrame();
            panel.classList.add("is-open");
            await Promise.all([waitForPanelTransition(selection), waitForPanelTransition(panel)]);
            selection.hidden = true;
            selection.classList.remove("is-closing");

            if (group === "activities" || group === "quizzes") scrollToOpenFolder(panel);
        }
    } else {
        const panel = backButton.closest("[data-view-group]");
        if (panel) {
            panel.classList.remove("is-open");
            await waitForPanelTransition(panel);
            panel.hidden = true;
        }

        selection.hidden = false;
        selection.classList.add("is-closing");
        await nextFrame();
        selection.classList.remove("is-closing");
        await waitForPanelTransition(selection);
    }

    section.querySelectorAll("[data-show-view], [data-back-view]").forEach((button) => {
        button.disabled = false;
    });
});
