(function () {
    "use strict";

    /* =========================
       شاشة الترحيب (مرة واحدة في الجلسة على الرئيسية)
    ========================= */
    const loader = document.getElementById("loader");
    if (loader) {
        let alreadySeen = false;
        try {
            alreadySeen = sessionStorage.getItem("mahmoud-loader-seen") === "1";
        } catch (e) {
            alreadySeen = false;
        }

        if (alreadySeen) {
            loader.remove();
        } else {
            let loaderClosed = false;
            const hideLoader = function () {
                if (loaderClosed) return;
                loaderClosed = true;
                try {
                    sessionStorage.setItem("mahmoud-loader-seen", "1");
                } catch (e) {
                    // تجاهل الخطأ إذا كان التخزين غير متاح
                }
                loader.classList.add("hidden");
                setTimeout(function () {
                    loader.remove();
                }, 480);
            };

            window.addEventListener("load", function () {
                setTimeout(hideLoader, 320);
            });
            setTimeout(hideLoader, 1400);
        }
    }

    /* =========================
       بديل الصورة الشخصية عند عدم توفرها
    ========================= */
    const profileImg = document.getElementById("profileImg");
    const profileFallback = document.getElementById("profileFallback");

    function showFallback() {
        if (profileImg) profileImg.style.display = "none";
        if (profileFallback) profileFallback.style.display = "flex";
    }

    if (profileImg) {
        profileImg.addEventListener("error", showFallback);
        if (profileImg.complete && profileImg.naturalWidth === 0) {
            showFallback();
        }
    }

    /* =========================
       الوضع الليلي والنهاري مع حفظ الاختيار
    ========================= */
    const themeBtn = document.getElementById("themeBtn");
    const sunIcon = document.getElementById("themeIconSun");
    const moonIcon = document.getElementById("themeIconMoon");
    const themeMeta = document.querySelector('meta[name="theme-color"]');

    function applyTheme(mode) {
        const isLight = mode === "light";
        document.body.classList.toggle("light", isLight);
        if (sunIcon) sunIcon.style.display = isLight ? "none" : "block";
        if (moonIcon) moonIcon.style.display = isLight ? "block" : "none";
        if (themeBtn) {
            themeBtn.setAttribute(
                "aria-label",
                isLight ? "التبديل إلى الوضع الليلي" : "التبديل إلى الوضع النهاري"
            );
        }
        if (themeMeta) {
            themeMeta.setAttribute("content", isLight ? "#f4f7fb" : "#070b14");
        }
    }

    let savedTheme = null;
    try {
        savedTheme = localStorage.getItem("mahmoud-theme");
    } catch (e) {
        savedTheme = null;
    }
    applyTheme(savedTheme || "dark");

    if (themeBtn) {
        themeBtn.addEventListener("click", function () {
            const nextTheme = document.body.classList.contains("light") ? "dark" : "light";
            applyTheme(nextTheme);
            try {
                localStorage.setItem("mahmoud-theme", nextTheme);
            } catch (e) {
                // تجاهل الخطأ إذا كان التخزين غير متاح
            }
        });
    }

    /* =========================
       قائمة الموبايل
    ========================= */
    const menuToggle = document.getElementById("menuToggle");
    const mobileDrawer = document.getElementById("mobileDrawer");
    const menuIconOpen = document.getElementById("menuIconOpen");
    const menuIconClose = document.getElementById("menuIconClose");

    function setMenuOpen(open) {
        if (!mobileDrawer || !menuToggle) return;
        mobileDrawer.classList.toggle("open", open);
        mobileDrawer.setAttribute("aria-hidden", String(!open));
        menuToggle.setAttribute("aria-expanded", String(open));
        if (menuIconOpen) menuIconOpen.style.display = open ? "none" : "block";
        if (menuIconClose) menuIconClose.style.display = open ? "block" : "none";
        if (typeof updateNavbarVisibility === "function") {
            updateNavbarVisibility();
        }
    }

    if (menuToggle && mobileDrawer) {
        menuToggle.addEventListener("click", function () {
            setMenuOpen(!mobileDrawer.classList.contains("open"));
        });

        mobileDrawer.querySelectorAll("a").forEach(function (link) {
            link.addEventListener("click", function () {
                setMenuOpen(false);
            });
        });

        document.addEventListener("keydown", function (e) {
            if (e.key === "Escape" && mobileDrawer.classList.contains("open")) {
                setMenuOpen(false);
            }
        });
    }

    /* =========================
       تأثير الكتابة التلقائية (في الرئيسية فقط)
    ========================= */
    const typingEl = document.getElementById("typing");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!reduceMotion && typingEl) {
        const phrases = [
            "طالب تمريض",
            "بتعلم تطوير الويب",
            "أول خطوة في رحلة البرمجة",
            "أهلاً بك في موقعي الشخصي"
        ];
        let phraseIdx = 0;
        let charIdx = phrases[0].length;
        let isDeleting = true;

        function tick() {
            const current = phrases[phraseIdx];
            charIdx += isDeleting ? -1 : 1;
            typingEl.textContent = current.slice(0, charIdx);

            let delay = isDeleting ? 45 : 85;
            if (!isDeleting && charIdx === current.length) {
                isDeleting = true;
                delay = 1800;
            } else if (isDeleting && charIdx === 0) {
                isDeleting = false;
                phraseIdx = (phraseIdx + 1) % phrases.length;
                delay = 350;
            }
            setTimeout(tick, delay);
        }

        setTimeout(tick, 1800);
    }

    /* =========================
       إضاءة الماوس الناعمة وتفاعل الكروت
    ========================= */
    const cursorGlow = document.getElementById("cursor-glow");
    const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    if (canHover && cursorGlow && !reduceMotion) {
        document.addEventListener("mousemove", function (e) {
            cursorGlow.classList.add("visible");
            cursorGlow.style.left = e.clientX + "px";
            cursorGlow.style.top = e.clientY + "px";
        });
        document.addEventListener("mouseleave", function () {
            cursorGlow.classList.remove("visible");
        });
    }

    document.querySelectorAll(".spotlight-card").forEach(function (card) {
        card.addEventListener("mousemove", function (e) {
            const rect = card.getBoundingClientRect();
            card.style.setProperty("--mx", e.clientX - rect.left + "px");
            card.style.setProperty("--my", e.clientY - rect.top + "px");
        });
    });

    /* =========================
       شريط التقدم وإخفاء/إظهار الشريط العلوي
    ========================= */
    const navbar = document.querySelector(".navbar");
    const floatingStack = document.querySelector(".floating-stack");
    const scrollProgress = document.getElementById("scrollProgress");
    const TOP_THRESHOLD = 60;
    const HOVER_ZONE_PX = 80;
    const SCROLL_DELTA_MIN = 8;
    let isPointerNearTop = false;
    let isPointerOnNav = false;
    let lastScrollY = window.scrollY;
    let mobileShowOnScrollUp = true;

    function isNavKeyboardFocused() {
        if (!navbar) return false;
        try {
            return Boolean(navbar.querySelector(":focus-visible"));
        } catch (e) {
            return false;
        }
    }

    function updateNavbarVisibility() {
        if (!navbar) return;
        const atTop = window.scrollY <= TOP_THRESHOLD;
        const drawerOpen = mobileDrawer && mobileDrawer.classList.contains("open");
        const shouldShow = canHover
            ? (atTop || isPointerNearTop || isPointerOnNav || drawerOpen || isNavKeyboardFocused())
            : (atTop || mobileShowOnScrollUp || drawerOpen || isNavKeyboardFocused());
        navbar.classList.toggle("nav-hidden", !shouldShow);
    }

    function updateFabVisibility() {
        if (!floatingStack) return;
        const atTop = window.scrollY <= TOP_THRESHOLD;
        const nearBottom =
            window.scrollY + window.innerHeight >=
            document.documentElement.scrollHeight - 90;
        const drawerOpen = mobileDrawer && mobileDrawer.classList.contains("open");
        const shouldShow =
            atTop || nearBottom || mobileShowOnScrollUp || drawerOpen;
        floatingStack.classList.toggle("fab-hidden", !shouldShow);
    }

    function onScroll() {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = docHeight > 0 ? Math.min(Math.max(scrollTop / docHeight, 0), 1) : 0;

        if (!canHover) {
            const delta = scrollTop - lastScrollY;
            if (scrollTop <= TOP_THRESHOLD) {
                mobileShowOnScrollUp = true;
            } else if (delta > SCROLL_DELTA_MIN) {
                mobileShowOnScrollUp = false;
            } else if (delta < -SCROLL_DELTA_MIN) {
                mobileShowOnScrollUp = true;
            }
        }
        lastScrollY = scrollTop;

        if (scrollProgress) {
            scrollProgress.style.width = ratio * 100 + "%";
        }
        updateNavbarVisibility();
        updateFabVisibility();
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    if (navbar) {
        if (canHover) {
            document.addEventListener("mousemove", function (e) {
                const nearTop = e.clientY <= HOVER_ZONE_PX;
                if (nearTop !== isPointerNearTop) {
                    isPointerNearTop = nearTop;
                    updateNavbarVisibility();
                }
            });

            navbar.addEventListener("mouseenter", function () {
                isPointerOnNav = true;
                updateNavbarVisibility();
            });

            navbar.addEventListener("mouseleave", function () {
                isPointerOnNav = false;
                updateNavbarVisibility();
            });
        }

        navbar.addEventListener("focusin", updateNavbarVisibility);
        navbar.addEventListener("focusout", function () {
            setTimeout(updateNavbarVisibility, 0);
        });
    }

    /* =========================
       ظهور العناصر وشريط المهارات
    ========================= */
    const revealEls = document.querySelectorAll(".reveal");
    const skillList = document.getElementById("skillList");
    let skillsAnimated = false;

    function animateSkills() {
        if (skillsAnimated || !skillList) return;
        skillsAnimated = true;
        skillList.querySelectorAll(".skill-fill").forEach(function (bar) {
            bar.style.width = (bar.dataset.width || 0) + "%";
        });
    }

    if ("IntersectionObserver" in window && !reduceMotion) {
        const observer = new IntersectionObserver(
            function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("active");
                        if (skillList && (entry.target.contains(skillList) || entry.target === skillList)) {
                            animateSkills();
                        }
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.1 }
        );

        revealEls.forEach(function (el) {
            observer.observe(el);
        });
    } else {
        revealEls.forEach(function (el) {
            el.classList.add("active");
        });
        animateSkills();
    }

    /* =========================
       إشعار منبثق
    ========================= */
    const toast = document.getElementById("toast");
    const toastText = document.getElementById("toastText");
    let toastTimer = null;

    function showToast(message) {
        if (!toast || !toastText) return;
        toastText.textContent = message;
        toast.classList.add("show");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () {
            toast.classList.remove("show");
        }, 2600);
    }

    /* =========================
       نموذج إرسال رسالة عبر واتساب + اختيار الموضوع
    ========================= */
    const whatsappForm = document.getElementById("whatsappForm");
    const topicButtons = document.querySelectorAll("[data-topic]");
    let selectedTopic = "رسالة عامة";

    topicButtons.forEach(function (btn) {
        btn.addEventListener("click", function () {
            topicButtons.forEach(function (b) {
                b.classList.remove("active");
                b.setAttribute("aria-pressed", "false");
            });
            btn.classList.add("active");
            btn.setAttribute("aria-pressed", "true");
            selectedTopic = btn.getAttribute("data-topic") || "رسالة عامة";
        });
    });

    if (whatsappForm) {
        whatsappForm.addEventListener("submit", function (e) {
            e.preventDefault();
            const nameInput = document.getElementById("senderName");
            const messageInput = document.getElementById("senderMessage");
            const name = nameInput ? nameInput.value.trim() : "";
            const message = messageInput ? messageInput.value.trim() : "";
            if (!name || !message) return;

            const text =
                "أهلاً يا محمود، أنا " + name + ".\n" +
                "الموضوع: " + selectedTopic + "\n\n" +
                message;
            const url = "https://wa.me/201556908913?text=" + encodeURIComponent(text);
            window.open(url, "_blank", "noopener,noreferrer");
            showToast("جاري فتح محادثة واتساب...");
            whatsappForm.reset();
        });
    }

    /* =========================
       تحديث السنة تلقائياً
    ========================= */
    const yearEl = document.getElementById("year");
    if (yearEl) {
        yearEl.textContent = new Date().getFullYear();
    }
})();
