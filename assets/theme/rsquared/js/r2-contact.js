/* Rsquared Construction — mail forms (Contact + Careers).
   The site is static, so each form validates in the browser and then opens the
   visitor's email app with a pre-filled message to the company inbox.

   Markup contract:
     <form class="r2-form" data-r2-mailform data-subject="[Topic] text {fieldId}">
     each field: <label for="id">, <input id="id">, <p class="r2-form__error" id="id-err" [data-msg]>
*/
(function () {
  'use strict';

  var TO = 'info@rsquared-construction.com';

  var defaults = {
    name: 'Please enter your name.',
    email: 'Please enter an email address, like name@company.com.',
    phone: 'Please enter a phone number we can reach you on.',
    topic: 'Please choose a topic.',
    message: 'Please tell us a little about your enquiry.',
  };

  document.querySelectorAll('form.r2-form[data-r2-mailform]').forEach(initForm);

  function initForm(form) {
    var status = form.querySelector('.r2-form__status');
    var fields = Array.prototype.slice.call(form.querySelectorAll('input, select, textarea'));

    function labelFor(field) {
      var l = form.querySelector('label[for="' + field.id + '"]');
      return l ? l.childNodes[0].textContent.trim() : field.id;
    }

    function validate(field) {
      var err = document.getElementById(field.id + '-err');
      if (!err) return true;
      var value = field.value.trim();
      var msg = '';
      if (field.required && !value) msg = err.getAttribute('data-msg') || defaults[field.id] || 'This field is required.';
      else if (field.type === 'email' && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) msg = defaults.email;
      else if (field.type === 'tel' && value && value.replace(/[^\d]/g, '').length < 7) msg = 'Please enter a valid phone number.';
      else if (field.type === 'url' && value && !/^https?:\/\/\S+\.\S+/.test(value)) msg = 'Please enter a full link starting with https://';
      err.textContent = msg;
      err.hidden = !msg;
      field.setAttribute('aria-invalid', msg ? 'true' : 'false');
      return !msg;
    }

    fields.forEach(function (field) {
      /* Validate on leaving a field, then live once an error is showing */
      field.addEventListener('blur', function () { if (field.value.trim()) validate(field); });
      field.addEventListener('input', function () { if (field.getAttribute('aria-invalid') === 'true') validate(field); });
      field.addEventListener('change', function () { if (field.getAttribute('aria-invalid') === 'true') validate(field); });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var firstBad = null;
      fields.forEach(function (field) {
        if (!validate(field) && !firstBad) firstBad = field;
      });
      if (firstBad) {
        status.textContent = 'Please fix the highlighted fields.';
        status.className = 'r2-form__status is-error';
        firstBad.focus();
        return;
      }

      var val = function (id) { var el = form.elements[id]; return el ? el.value.trim() : ''; };
      var template = form.getAttribute('data-subject') || '[{topic}] Website enquiry from {name}';
      var subject = template.replace(/\{(\w+)\}/g, function (m, id) { return val(id); });
      if (/\{company\}/.test(template) === false && val('company')) subject += ' (' + val('company') + ')';

      var lines = [];
      if (val('message')) lines.push(val('message'), '', '—');
      fields.forEach(function (field) {
        if (field.id === 'message' || !field.value.trim()) return;
        lines.push(labelFor(field) + ': ' + field.value.trim());
      });

      window.location.href = 'mailto:' + TO + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\n'));
      status.textContent = '';
      status.className = 'r2-form__status is-ok';
      status.appendChild(document.createTextNode('Your email app should open with everything filled in. If nothing happens, email us directly at '));
      var a = document.createElement('a');
      a.href = 'mailto:' + TO;
      a.textContent = TO;
      status.appendChild(a);
      status.appendChild(document.createTextNode('.'));
    });
  }
})();
