(() => {
    const toggle = document.getElementById("navToggle");
    const nav = document.getElementById("publicNav");

    toggle?.addEventListener("click", () => {
        nav?.classList.toggle("open");
    });

    nav?.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => nav.classList.remove("open"));
    });
})();
