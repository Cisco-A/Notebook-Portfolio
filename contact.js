/* contact.js — Contact form validation
   Demonstrates: event handling, form validation, DOM manipulation,
   dynamic content updates (inline error messages + status banner).
*/

(function () {
  "use strict";

  var form = document.getElementById("contact-form");
  if (!form) return;

  var fields = {
    name: document.getElementById("cf-name"),
    email: document.getElementById("cf-email"),
    phone: document.getElementById("cf-phone"),
    message: document.getElementById("cf-message")
  };

  var errorEls = {
    name: document.getElementById("err-name"),
    email: document.getElementById("err-email"),
    phone: document.getElementById("err-phone"),
    message: document.getElementById("err-message")
  };

  var status = document.getElementById("form-status");

  var EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  var PHONE_PATTERN = /^[0-9]+$/;

  function setError(fieldKey, message) {
    var input = fields[fieldKey];
    var errorEl = errorEls[fieldKey];
    if (message) {
      input.classList.add("invalid");
      input.setAttribute("aria-invalid", "true");
      errorEl.textContent = message;
      return false;
    }
    input.classList.remove("invalid");
    input.removeAttribute("aria-invalid");
    errorEl.textContent = "";
    return true;
  }

  function validateName() {
    var value = fields.name.value.trim();
    if (!value) return setError("name", "Please enter your name.");
    if (value.length < 2) return setError("name", "Name looks too short.");
    return setError("name", "");
  }

  function validateEmail() {
    var value = fields.email.value.trim();
    if (!value) return setError("email", "Please enter an email address.");
    if (!EMAIL_PATTERN.test(value)) return setError("email", "Enter a valid email, like name@example.com.");
    return setError("email", "");
  }

  function validatePhone() {
    var value = fields.phone.value.trim();
    if (!value) return setError("phone", "Please enter a phone number.");
    if (!PHONE_PATTERN.test(value)) return setError("phone", "Digits only, no spaces or symbols.");
    return setError("phone", "");
  }

  function validateMessage() {
    var value = fields.message.value.trim();
    if (!value) return setError("message", "Please add a short message.");
    if (value.length < 10) return setError("message", "Say a little more (10+ characters).");
    return setError("message", "");
  }

  var validators = {
    name: validateName,
    email: validateEmail,
    phone: validatePhone,
    message: validateMessage
  };

  // Validate a field as the person leaves it, and re-validate live once
  // they've already seen an error (so the message clears as soon as it's fixed).
  Object.keys(fields).forEach(function (key) {
    fields[key].addEventListener("blur", validators[key]);
    fields[key].addEventListener("input", function () {
      if (fields[key].classList.contains("invalid")) {
        validators[key]();
      }
    });
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    var results = [
      validateName(),
      validateEmail(),
      validatePhone(),
      validateMessage()
    ];

    var allValid = results.every(Boolean);

    status.classList.remove("show", "success", "fail");

    if (!allValid) {
      status.textContent = "Please fix the highlighted fields before sending.";
      status.classList.add("show", "fail");
      var firstInvalid = form.querySelector(".invalid");
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    // Simulated send — no backend is wired up, so we confirm locally.
    status.textContent = "Thanks, " + fields.name.value.trim().split(" ")[0] + "! Your message has been noted. I'll reply within a couple of days.";
    status.classList.add("show", "success");
    form.reset();
    Object.keys(fields).forEach(function (key) { setError(key, ""); });
  });
})();
