
(function () {
    var loader = document.getElementById("page-loader");
    function hideLoader() {
        document.body.classList.remove("is-loading");
        if (loader) loader.classList.add("is-done");
    }
    if (document.readyState === "complete") {
        setTimeout(hideLoader, 280);
    } else {
        window.addEventListener("load", function () { setTimeout(hideLoader, 280); });
    }
    setTimeout(hideLoader, 2200);

    document.addEventListener("click", function (e) {
        var a = e.target.closest("a[href]");
        if (!a) return;
        var href = a.getAttribute("href");
        if (!href) return;

        if (href.charAt(0) === "#" && href.length > 1) {
            var el = document.querySelector(href);
            if (el) {
                e.preventDefault();
                el.scrollIntoView({ behavior: "smooth", block: "start" });
                history.pushState(null, "", href);
            }
            return;
        }

        try {
            var url = new URL(a.href, location.href);
            if (url.origin === location.origin && !a.target && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
                var samePath = url.pathname === location.pathname;
                if (!samePath) {
                    e.preventDefault();
                    document.body.classList.add("is-leaving");
                    setTimeout(function () { location.href = a.href; }, 320);
                }
            }
        } catch (err) {}
    });
})();

(function () {
    var root = document.querySelector("[data-carousel]");
    if (root) {
        var view = root.querySelector("[data-viewport]");
        var track = root.querySelector("[data-track]");
        var cards = root.querySelectorAll("[data-card]");
        var prev = document.querySelector("[data-prev]");
        var next = document.querySelector("[data-next]");
        var countEl = document.querySelector("[data-count]");
        var dots = document.querySelectorAll("[data-dot]");
        var total = cards.length;
        var index = 0;
        var drag = null;

        function paint(i) {
            index = Math.max(0, Math.min(total - 1, i));
            track.style.transform = "translateX(-" + index * 100 + "%)";
            if (prev) prev.disabled = index === 0;
            if (next) next.disabled = index === total - 1;
            if (countEl) countEl.textContent = index + 1 + " / " + total;
            dots.forEach(function (d, n) {
                d.setAttribute("aria-selected", n === index ? "true" : "false");
            });
            cards.forEach(function (card) {
                var img = card.querySelector("img");
                if (!img || img.dataset.bound) return;
                img.dataset.bound = "1";
                img.addEventListener("error", function () {
                    var box = img.parentElement;
                    if (!box) return;
                    box.classList.add("shot-empty");
                    box.removeAttribute("href");
                    img.remove();
                });
            });
        }

        function go(i) {
            track.style.transition = window.matchMedia("(prefers-reduced-motion: reduce)").matches
                ? "none"
                : "transform .4s cubic-bezier(.22,.8,.28,1)";
            paint(i);
        }

        if (prev) prev.addEventListener("click", function () { go(index - 1); });
        if (next) next.addEventListener("click", function () { go(index + 1); });
        dots.forEach(function (d) {
            d.addEventListener("click", function () { go(+d.getAttribute("data-dot")); });
        });

        window.addEventListener("keydown", function (e) {
            var tag = e.target && e.target.tagName;
            if (tag === "INPUT" || tag === "TEXTAREA") return;
            var box = document.getElementById("interface");
            if (!box) return;
            var r = box.getBoundingClientRect();
            if (r.bottom < 0 || r.top > window.innerHeight) return;
            if (e.key === "ArrowRight") { e.preventDefault(); go(index + 1); }
            if (e.key === "ArrowLeft") { e.preventDefault(); go(index - 1); }
        });

        view.addEventListener("pointerdown", function (e) {
            if (e.button !== 0 && e.pointerType === "mouse") return;
            drag = { x: e.clientX, y: e.clientY, moved: false, locked: null };
            view.classList.add("is-drag");
            track.style.transition = "none";
            try { view.setPointerCapture(e.pointerId); } catch (err) {}
        });
        view.addEventListener("pointermove", function (e) {
            if (!drag) return;
            var dx = e.clientX - drag.x;
            var dy = e.clientY - drag.y;
            if (drag.locked === null && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) {
                drag.locked = Math.abs(dx) >= Math.abs(dy) ? "h" : "v";
            }
            if (drag.locked === "v") return;
            if (Math.abs(dx) > 5) drag.moved = true;
            if (e.cancelable) e.preventDefault();
            var w = view.clientWidth || 1;
            track.style.transform = "translateX(" + ((-index * w + dx) / w * 100) + "%)";
        });
        function endDrag(e) {
            if (!drag) return;
            var dx = e.clientX - drag.x;
            var moved = drag.moved;
            drag = null;
            view.classList.remove("is-drag");
            var w = view.clientWidth || 1;
            if (dx < -w * 0.15) go(index + 1);
            else if (dx > w * 0.15) go(index - 1);
            else go(index);
            if (moved) {
                var stop = function (ev) {
                    ev.preventDefault();
                    ev.stopPropagation();
                    view.removeEventListener("click", stop, true);
                };
                view.addEventListener("click", stop, true);
            }
        }
        view.addEventListener("pointerup", endDrag);
        view.addEventListener("pointercancel", endDrag);
        window.addEventListener("resize", function () { paint(index); });
        paint(0);
    }

    var faq = document.querySelector("[data-faq]");
    if (faq) {
        faq.querySelectorAll("details").forEach(function (d) {
            var body = d.querySelector(".faq-body");
            if (!body) return;

            function collapse(el, then) {
                var b = el.querySelector(".faq-body");
                if (!b) {
                    el.open = false;
                    if (then) then();
                    return;
                }
                if (b.style.height === "auto" || !b.style.height) {
                    b.style.height = b.scrollHeight + "px";
                }
                b.offsetHeight;
                b.style.height = "0px";
                b.style.opacity = "0";
                var onEnd = function (ev) {
                    if (ev.propertyName !== "height") return;
                    b.removeEventListener("transitionend", onEnd);
                    el.open = false;
                    if (then) then();
                };
                b.addEventListener("transitionend", onEnd);
            }

            function expand(el) {
                var b = el.querySelector(".faq-body");
                el.open = true;
                b.style.height = "0px";
                b.style.opacity = "0";
                b.offsetHeight;
                b.style.height = b.scrollHeight + "px";
                b.style.opacity = "1";
                var onEnd = function (ev) {
                    if (ev.propertyName !== "height") return;
                    b.removeEventListener("transitionend", onEnd);
                    if (el.open) b.style.height = "auto";
                };
                b.addEventListener("transitionend", onEnd);
            }

            d.querySelector("summary").addEventListener("click", function (e) {
                e.preventDefault();
                if (d.open) {
                    collapse(d);
                    return;
                }
                var openOnes = Array.prototype.filter.call(
                    faq.querySelectorAll("details"),
                    function (x) { return x.open && x !== d; }
                );
                if (!openOnes.length) {
                    expand(d);
                    return;
                }
                var left = openOnes.length;
                openOnes.forEach(function (other) {
                    collapse(other, function () {
                        left -= 1;
                        if (left === 0) expand(d);
                    });
                });
            });
        });
    }

})();
