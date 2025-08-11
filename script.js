"use strict";

document.addEventListener("DOMContentLoaded", () => {
  // Elements
  const modeToggleBtn = document.getElementById("mode-toggle");
  const langToggleBtn = document.getElementById("lang-toggle");
  const html = document.documentElement;
  const body = document.body;
  let currentLang = localStorage.getItem('lang') || 'en';

  const iconMoon = document.getElementById("icon-moon");
  const iconSun = document.getElementById("icon-sun");

  // === Mode toggle ===
  modeToggleBtn.addEventListener("click", () => {
    body.classList.toggle("bright-mode");
    const isBright = body.classList.contains("bright-mode");
    modeToggleBtn.setAttribute("aria-pressed", isBright);

    if (isBright) {
      iconMoon.style.display = "none";
      iconSun.style.display = "inline-block";
    } else {
      iconMoon.style.display = "inline-block";
      iconSun.style.display = "none";
    }
  });

  // === Intersection Observer for sections ===
  const sections = document.querySelectorAll(".section");
  const observerOptions = { root: null, rootMargin: "0px", threshold: 0.1 };

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        obs.unobserve(entry.target);
      }
    });
  }, observerOptions);

  sections.forEach((section) => observer.observe(section));

  // === Smooth scrolling for nav ===
  document.querySelectorAll('nav a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const targetId = link.getAttribute("href").substring(1);
      const target = document.getElementById(targetId);
      if (target) target.scrollIntoView({ behavior: "smooth" });
    });
  });

  // === Contact form validation & Formspree submission ===
  const form = document.getElementById("contact-form");
  const successMsg = document.getElementById("form-success");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    form.querySelectorAll(".error-message").forEach((el) => (el.textContent = ""));
    successMsg.textContent = "";

    let valid = true;
    const nameInput = form.name;
    const emailInput = form.email;
    const messageInput = form.message;

    if (!nameInput.value.trim()) {
      valid = false;
      showError(nameInput, currentLang === "ar" ? "الاسم مطلوب." : "Name is required.");
    }
    if (!emailInput.value.trim()) {
      valid = false;
      showError(emailInput, currentLang === "ar" ? "البريد الإلكتروني مطلوب." : "Email is required.");
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput.value.trim())) {
      valid = false;
      showError(emailInput, currentLang === "ar" ? "البريد الإلكتروني غير صالح." : "Email is invalid.");
    }
    if (!messageInput.value.trim()) {
      valid = false;
      showError(messageInput, currentLang === "ar" ? "الرسالة مطلوبة." : "Message is required.");
    }

    if (valid) {
      fetch("https://formspree.io/f/myzpldap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: nameInput.value,
          email: emailInput.value,
          message: messageInput.value
        }),
      })
        .then((response) => {
          if (response.ok) {
            successMsg.textContent =
              currentLang === "ar"
                ? "تم إرسال رسالتك بنجاح، شكرًا لتواصلك!"
                : "Your message has been sent successfully, thank you!";
            form.reset();
          } else {
            successMsg.textContent =
              currentLang === "ar"
                ? "حدث خطأ أثناء الإرسال. حاول مجددًا."
                : "There was an error sending your message. Please try again.";
          }
        })
        .catch(() => {
          successMsg.textContent =
            currentLang === "ar"
              ? "تعذر الاتصال بالخادم."
              : "Unable to connect to the server.";
        });
    }
  });

  function showError(input, message) {
    const errorSpan = document.getElementById(input.id + "-error");
    if (errorSpan) errorSpan.textContent = message;
  }

  // === Language progress bars animation ===
  const langsSection = document.querySelector(".languages-container");
  if (langsSection) {
    const fills = langsSection.querySelectorAll(".progress-fill");
    fills.forEach((fill) => (fill.style.width = "0"));

    const progressObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            fills.forEach((fill) => {
              const progressValue = fill.style.getPropertyValue("--progress") || "0%";
              fill.style.width = progressValue;
            });
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    
     /*//robot anmation
    var animation = lottie.loadAnimation({
    container: document.getElementById('lottie-animation'),
    renderer: 'svg', 
    loop: true, 
    autoplay: true, 
    path: 'kdfHLBv0JS.json'
    });
    */

    progressObserver.observe(langsSection);
  }
});
