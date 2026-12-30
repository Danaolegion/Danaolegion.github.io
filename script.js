const hamburger = document.querySelector(".hamburger");
const navMenu = document.querySelector(".nav-links");
const mobileQuery = window.matchMedia("(max-width: 768px)");

// Hamburger toggle
if (hamburger && navMenu) {
    hamburger.addEventListener("click", () => {
        hamburger.classList.toggle("active");
        navMenu.classList.toggle("active");
    });

    document.querySelectorAll(".nav-links a").forEach(link => {
        link.addEventListener("click", () => {
            hamburger.classList.remove("active");
            navMenu.classList.remove("active");
        });
    });
}

// --- MOBILE SINGLE-PAGE LOADER ---
const projectsSlot = document.getElementById("projects-section");
const contactSlot = document.getElementById("contact-section");
const isHomePage = Boolean(projectsSlot && contactSlot);

// Redirect mobile users opening projects.html or contact.html directly
if (!isHomePage && mobileQuery.matches && window.location.protocol !== "file:") {
    const path = window.location.pathname.toLowerCase();
    if (path.endsWith("projects.html") || path.endsWith("/projects")) {
        window.location.replace("index.html#projects-section");
    } else if (path.endsWith("contact.html") || path.endsWith("/contact")) {
        window.location.replace("index.html#contact-section");
    }
}

let loadPromise = null;
let scrollSpyAttached = false;

function updateActiveMobileLink() {
    if (!mobileQuery.matches || !isHomePage) return;

    const scrollPos = window.scrollY + 120;
    let activeId = "home-section";

    if (
        scrollPos >= contactSlot.offsetTop ||
        (window.innerHeight + window.scrollY) >= document.body.offsetHeight - 50
    ) {
        activeId = "contact-section";
    } else if (scrollPos >= projectsSlot.offsetTop) {
        activeId = "projects-section";
    }

    document.querySelectorAll(".nav-links a").forEach(link => {
        link.classList.toggle("active", link.dataset.section === activeId);
    });
}

function loadMobileSections() {
    if (!isHomePage) return Promise.resolve();
    if (loadPromise) return loadPromise;

    loadPromise = Promise.all([
        fetch("projects.html").then(res => {
            if (!res.ok) throw new Error("Failed to load projects.html");
            return res.text();
        }),
        fetch("contact.html").then(res => {
            if (!res.ok) throw new Error("Failed to load contact.html");
            return res.text();
        })
    ])
    .then(([projectsHTML, contactHTML]) => {
        const parser = new DOMParser();

        // Inject Projects section
        const projectsDoc = parser.parseFromString(projectsHTML, "text/html");
        const projectsContent = projectsDoc.querySelector("#projects");

        if (projectsContent) {
            projectsSlot.innerHTML = `
                <header class="mini-header">
                    <div class="content">
                        <h1>Projects</h1>
                        <p>Gameplay Systems, C++ Architecture &amp; Shipped Titles</p>
                    </div>
                </header>
            `;
            projectsSlot.appendChild(document.importNode(projectsContent, true));
        }

        // Inject Contact section
        const contactDoc = parser.parseFromString(contactHTML, "text/html");
        const contactHeader = contactDoc.querySelector(".mini-header");
        const contactBody = contactDoc.querySelector(".about-container");

        contactSlot.innerHTML = "";
        if (contactHeader) {
            contactSlot.appendChild(document.importNode(contactHeader, true));
        }
        if (contactBody) {
            contactSlot.appendChild(document.importNode(contactBody, true));
        }

        if (!scrollSpyAttached) {
            window.addEventListener("scroll", updateActiveMobileLink, { passive: true });
            scrollSpyAttached = true;
        }
        updateActiveMobileLink();

        // Scroll to hash target if redirected from projects.html or contact.html
        if (window.location.hash) {
            const target = document.querySelector(window.location.hash);
            if (target) {
                setTimeout(() => target.scrollIntoView({ behavior: "smooth" }), 50);
            }
        }
    })
    .catch(err => {
        console.error("Could not load mobile sections:", err);
        loadPromise = null;
    });

    return loadPromise;
}

if (isHomePage) {
    // Load sections immediately on mobile
    if (mobileQuery.matches) {
        loadMobileSections();
    }

    // Handle resizing between desktop and mobile viewports
    mobileQuery.addEventListener("change", (e) => {
        if (e.matches) {
            loadMobileSections();
        } else {
            document.querySelectorAll(".nav-links a").forEach(link => {
                link.classList.toggle("active", link.dataset.section === "home-section");
            });
        }
    });

    // Smooth-scroll nav links on mobile; keep normal page links on desktop
    document.querySelectorAll(".nav-links a").forEach(link => {
        link.addEventListener("click", async (e) => {
            if (!mobileQuery.matches) return;

            const targetId = link.dataset.section;
            if (!targetId) return;

            e.preventDefault();
            await loadMobileSections();

            const targetEl = document.getElementById(targetId);
            if (targetEl) {
                targetEl.scrollIntoView({ behavior: "smooth" });
            }
        });
    });

    // Clicking logo on mobile scrolls to top smoothly
    const logo = document.querySelector(".logo");
    if (logo) {
        logo.addEventListener("click", (e) => {
            if (!mobileQuery.matches) return;
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
    }
}
