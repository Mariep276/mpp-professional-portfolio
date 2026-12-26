"use strict";

/* ========================================
   Shared Lightbox Functionality
======================================== */

function initializeLightbox(dialog, closeButton) {
    let activeTrigger = null;
    let isClosing = false;

    function openLightbox(trigger) {
        if (dialog.open) {
            return;
        }

        activeTrigger = trigger;
        dialog.showModal();
    }

    async function closeLightbox() {
        if (!dialog.open || isClosing) {
            return;
        }

        isClosing = true;

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        if (!reducedMotion) {
            try {
                await dialog.animate(
                    [
                        {
                            opacity: 1,
                            transform: "scale(1)"
                        },
                        {
                            opacity: 0,
                            transform: "scale(0.95)"
                        }
                    ],
                    {
                        duration: 250,
                        easing: "ease-in"
                    }
                ).finished;
            } catch {
                // Continue closing if the animation is interrupted.
            }
        }

        dialog.close();
        isClosing = false;

        if (activeTrigger) {
            activeTrigger.focus();
        }
    }

    closeButton.addEventListener("click", closeLightbox);

    dialog.addEventListener("click", (event) => {
        if (event.target === dialog) {
            closeLightbox();
        }
    });

    dialog.addEventListener("cancel", (event) => {
        event.preventDefault();
        closeLightbox();
    });

    return openLightbox;
}

/* ========================================
   Interactive Portrait Lightbox
======================================== */

const portraitTrigger = document.getElementById("portraitTrigger");
const portraitLightbox = document.getElementById("portraitLightbox");
const portraitClose = document.getElementById("portraitClose");

if (portraitTrigger && portraitLightbox && portraitClose) {
    const openPortrait = initializeLightbox(
        portraitLightbox,
        portraitClose
    );

    portraitTrigger.addEventListener("click", () => {
        openPortrait(portraitTrigger);
    });
}

/* ========================================
   Interactive Project Lightbox
======================================== */

const projectLightbox = document.getElementById("projectLightbox");
const projectClose = document.getElementById("projectClose");
const projectPreview = document.getElementById("projectPreview");
const projectTitle = document.getElementById("projectTitle");

const projectImages = document.querySelectorAll(
    ".project-card .project-image"
);

if (
    projectLightbox &&
    projectClose &&
    projectPreview &&
    projectTitle
) {
    const openProject = initializeLightbox(
        projectLightbox,
        projectClose
    );

    projectImages.forEach((container) => {
        const image = container.querySelector("img");
        const card = container.closest(".project-card");
        const heading = card.querySelector("h3");

        if (!image || !heading) {
            return;
        }

        const trigger = document.createElement("button");

        trigger.type = "button";
        trigger.className = "project-trigger";

        trigger.setAttribute(
            "aria-label",
            `Enlarge ${heading.textContent.trim()}`
        );

        const zoomIcon = document.createElement("span");

        zoomIcon.className = "project-zoom-icon";
        zoomIcon.setAttribute("aria-hidden", "true");

        zoomIcon.innerHTML =
            '<i class="fa-solid fa-magnifying-glass-plus"></i>';

        container.appendChild(trigger);
        trigger.appendChild(image);
        trigger.appendChild(zoomIcon);

        trigger.addEventListener("click", () => {
            projectPreview.src = image.currentSrc || image.src;
            projectPreview.alt = image.alt;
            projectTitle.textContent = heading.textContent.trim();

            openProject(trigger);
        });
    });
}