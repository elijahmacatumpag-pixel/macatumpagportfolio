const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");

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
