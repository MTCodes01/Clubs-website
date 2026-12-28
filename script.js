document.addEventListener("DOMContentLoaded", () => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cards = document.querySelectorAll(".card");

    // 3D Tilt Effect on Cards (disabled for reduced-motion preference)
    if (!prefersReducedMotion) {
        cards.forEach((card) => {
            card.addEventListener("mousemove", handleMouseMove);
            card.addEventListener("mouseleave", handleMouseLeave);
        });
    }

    function handleMouseMove(e) {
        const card = this;
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = ((y - centerY) / centerY) * -6;
        const rotateY = ((x - centerX) / centerX) * 6;

        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
        card.style.transition = "none";
        card.style.zIndex = "10";
    }

    function handleMouseLeave() {
        const card = this;
        card.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)";
        card.style.transition = "all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1)";
        card.style.zIndex = "1";
    }

    // Long-press navigation to organization overview pages
    const LONG_PRESS_MS = 650;
    const MOVE_THRESHOLD_PX = 10;
    const overviewLinks = document.querySelectorAll(".card-main-link[data-overview]");

    overviewLinks.forEach((link) => {
        const card = link.closest(".card-has-overview");
        const overviewUrl = link.dataset.overview;
        if (!overviewUrl) return;

        let pressTimer = null;
        let startX = 0;
        let startY = 0;
        let longPressTriggered = false;

        function clearPress() {
            if (pressTimer !== null) {
                clearTimeout(pressTimer);
                pressTimer = null;
            }
            if (card) {
                card.classList.remove("is-pressing");
            }
        }

        link.addEventListener("pointerdown", (e) => {
            // Only primary mouse button, touch, or pen
            if (e.pointerType === "mouse" && e.button !== 0) return;

            longPressTriggered = false;
            startX = e.clientX;
            startY = e.clientY;

            if (card) {
                card.classList.add("is-pressing");
            }

            pressTimer = setTimeout(() => {
                longPressTriggered = true;
                clearPress();
                window.location.assign(overviewUrl);
            }, LONG_PRESS_MS);
        });

        link.addEventListener("pointermove", (e) => {
            if (pressTimer === null) return;
            const dx = Math.abs(e.clientX - startX);
            const dy = Math.abs(e.clientY - startY);
            if (dx > MOVE_THRESHOLD_PX || dy > MOVE_THRESHOLD_PX) {
                clearPress();
            }
        });

        link.addEventListener("pointerup", clearPress);
        link.addEventListener("pointercancel", clearPress);
        link.addEventListener("pointerleave", clearPress);

        // Prevent external navigation if long-press already triggered
        link.addEventListener("click", (e) => {
            if (longPressTriggered) {
                e.preventDefault();
                longPressTriggered = false;
            }
        });

        // Prevent mobile context menu during long-press hold
        link.addEventListener("contextmenu", (e) => {
            if (pressTimer !== null || longPressTriggered) {
                e.preventDefault();
            }
        });
    });
});
