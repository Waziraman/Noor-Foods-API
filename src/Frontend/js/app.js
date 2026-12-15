
document.addEventListener("DOMContentLoaded", () => {

    // Highlight the currently active navigation link.
    const currentPage = window.location.pathname
        .split("/")
        .pop() || "index.html";

    document.querySelectorAll("[data-page]").forEach(link => {
        if (link.dataset.page === currentPage) {
            link.classList.add("active");
        } else {
            link.classList.remove("active");
        }
    });

});
