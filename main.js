/* main.js — shared behaviour across every page:
   - mobile navigation toggle (event handling + DOM manipulation)
   - active navigation link highlighting based on current page
   - dynamic footer year
   - animated skill bars on the About page (progressive reveal)
*/

document.addEventListener("DOMContentLoaded", function () {
  // ---- Mobile nav toggle -------------------------------------------------
  var toggleBtn = document.querySelector(".nav-toggle");
  var nav = document.querySelector(".main-nav");

  if (toggleBtn && nav) {
    toggleBtn.addEventListener("click", function () {
      var isOpen = nav.classList.toggle("open");
      toggleBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });

    // Close the menu whenever a link is chosen (better small-screen UX)
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        nav.classList.remove("open");
        toggleBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // ---- Active link highlighting -----------------------------------------
  var currentPage = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".main-nav a").forEach(function (link) {
    var linkPage = link.getAttribute("href");
    if (linkPage === currentPage) {
      link.classList.add("active");
      link.setAttribute("aria-current", "page");
    }
  });

  // ---- Footer year --------------------------------------------------------
  var yearSpan = document.getElementById("current-year");
  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }

  // ---- Animate skill bars (About page) ------------------------------------
  var skillFills = document.querySelectorAll(".skillbar-fill");
  if (skillFills.length) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var target = entry.target;
            target.style.width = target.dataset.level + "%";
            observer.unobserve(target);
          }
        });
      },
      { threshold: 0.4 }
    );
    skillFills.forEach(function (fill) {
      observer.observe(fill);
    });
  }
});
