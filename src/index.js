function sendMail(event) {
  // 1. Prevent default form submission & page refresh
  if (event) event.preventDefault();

  const form = event ? event.target : document.querySelector("form");

  // 2. Check HTML5 validation (ensures required fields are filled)
  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  // 3. Disable submit button to prevent duplicate clicks while sending
  const submitBtn = form.querySelector('button[type="submit"]');
  if (submitBtn) submitBtn.disabled = true;

  // 4. Get exact visible text from the service dropdown
  const serviceSelect = document.getElementById("service");
  const selectedServiceText = serviceSelect
    ? serviceSelect.options[serviceSelect.selectedIndex]?.text || serviceSelect.value
    : "";

  // 5. Gather form data
  var params = {
    name: document.getElementById("full-name").value,
    email: document.getElementById("email").value,
    phone: document.getElementById("phone").value,
    service: selectedServiceText, // Sends clean title (e.g., "General Construction")
    message: document.getElementById("message").value,
  };

  const serviceID = "service_scyohi8";
  const templateID = "template_vnsd86e";

    // Send email via EmailJS
  emailjs
    .send(serviceID, templateID, params)
    .then((res) => {
      console.log("SUCCESS!", res.status, res.text);
      form.reset();

      // Show Success Popup
      const popup = document.getElementById("popup-message");
      if (popup) {
        popup.classList.add("show");
        setTimeout(() => popup.classList.remove("show"), 6000);
      }
    })
    .catch((err) => {
      console.error("FAILED...", err);

      // Show Custom Error Popup
      const errorPopup = document.getElementById("popup-error");
      if (errorPopup) {
        errorPopup.classList.add("show");
        setTimeout(() => errorPopup.classList.remove("show"), 6000);
      }
    })
    .finally(() => {
      if (submitBtn) submitBtn.disabled = false;
    });

}