document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("jobForm");

  /* ===============================
     PHOTO PREVIEW (FINAL FIX)
     - Keeps input below frame
     - Hides "Photo" text AFTER upload
     - Restores text if file removed
  =============================== */
  const photoInput = document.querySelector('input[name="photo"]');
  const photoBox = document.querySelector(".photo-box");

  if (photoInput && photoBox) {
    photoInput.addEventListener("change", () => {
      const file = photoInput.files[0];

      if (file && file.type.startsWith("image/")) {
        const reader = new FileReader();

        reader.onload = function (e) {
          photoBox.style.backgroundImage = `url(${e.target.result})`;
          photoBox.style.backgroundSize = "cover";
          photoBox.style.backgroundPosition = "center";
          photoBox.style.backgroundRepeat = "no-repeat";
          photoBox.classList.add("has-image"); // hides "Photo"
        };

        reader.readAsDataURL(file);
      } else {
        // Reset if image removed
        photoBox.style.backgroundImage = "none";
        photoBox.classList.remove("has-image");
        photoBox.textContent = "Photo";
      }
    });
  }

  /* ===============================
     FORM SUBMIT VALIDATION
  =============================== */
  form.addEventListener("submit", function (e) {
    let isValid = true;
    let messages = [];

    /* ===============================
       REQUIRED TEXT / DATE / EMAIL
    =============================== */
    const requiredFields = form.querySelectorAll(
      "input[required], textarea[required]"
    );

    requiredFields.forEach(field => {
      if (!field.value.trim()) {
        isValid = false;
        const label = getFieldLabel(field);
        messages.push(`${label} is required`);
        highlight(field);
      } else {
        removeHighlight(field);
      }
    });

    /* ===============================
       RADIO BUTTON VALIDATION
    =============================== */
    const radioGroups = ["empType", "marital"];

    radioGroups.forEach(groupName => {
      const radios = form.querySelectorAll(`input[name="${groupName}"]`);
      const checked = [...radios].some(r => r.checked);

      if (!checked) {
        isValid = false;
        messages.push(`${formatLabel(groupName)} must be selected`);
        radios.forEach(r => highlight(r));
      } else {
        radios.forEach(r => removeHighlight(r));
      }
    });

    /* ===============================
       PHONE VALIDATION (10 digits)
    =============================== */
    const phone = form.querySelector('input[name="phone"]');
    if (phone && !/^\d{10}$/.test(phone.value.trim())) {
      isValid = false;
      messages.push("Phone number must be 10 digits");
      highlight(phone);
    }

    /* ===============================
       AADHAR VALIDATION (12 digits)
    =============================== */
    const aadhar = form.querySelector('input[name="aadhar"]');
    if (aadhar && !/^\d{12}$/.test(aadhar.value.trim())) {
      isValid = false;
      messages.push("Aadhar number must be 12 digits");
      highlight(aadhar);
    }

    /* ===============================
       EMAIL VALIDATION
    =============================== */
    const email = form.querySelector('input[type="email"]');
    if (email && !email.validity.valid) {
      isValid = false;
      messages.push("Enter a valid email address");
      highlight(email);
    }

    /* ===============================
       PHOTO VALIDATION
    =============================== */
    const photo = form.querySelector('input[name="photo"]');
    if (!photo || photo.files.length === 0) {
      isValid = false;
      messages.push("Applicant photo is required");
      highlight(photo);
    }

    /* ===============================
       RESUME VALIDATION (PDF)
    =============================== */
    const resume = form.querySelector('input[name="resume"]');
    if (resume && resume.files.length > 0) {
      const file = resume.files[0];
      if (file.type !== "application/pdf") {
        isValid = false;
        messages.push("Resume must be a PDF file");
        highlight(resume);
      }
    } else {
      isValid = false;
      messages.push("Resume upload is required");
      highlight(resume);
    }

    /* ===============================
       FINAL RESULT
    =============================== */
    if (!isValid) {
      e.preventDefault();
      alert(
        "Please correct the following before submitting:\n\n" +
        messages.join("\n")
      );
    } else {
      alert("Job application submitted successfully!");
    }
  });

  /* ===============================
     HELPER FUNCTIONS
  =============================== */
  function highlight(el) {
    if (el) el.style.borderBottom = "1.5px solid red";
  }

  function removeHighlight(el) {
    if (el) el.style.borderBottom = "1.5px solid #c58b5f";
  }

  function getFieldLabel(field) {
    const td = field.closest("td");
    if (!td) return "This field";
    return td.childNodes[0].textContent.trim() || "This field";
  }

  function formatLabel(name) {
    return name
      .replace(/([A-Z])/g, " $1")
      .replace(/^./, str => str.toUpperCase());
  }
});
