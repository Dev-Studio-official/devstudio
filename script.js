// Optional: Paste a Discord Webhook URL below if you also want phone push alerts
const DISCORD_WEBHOOK_URL = "";

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("project-form");
  const totalDisplay = document.getElementById("total-price");
  const hiddenTotal = document.getElementById("hidden-total");
  const radios = document.querySelectorAll('input[name="Site_Type"]');
  const checkboxes = document.querySelectorAll('input[name="Features"]');
  const colorInput = document.getElementById("brand-color");
  const colorHexText = document.getElementById("color-hex-text");
  const swatches = document.querySelectorAll(".swatch");
  const submitBtn = document.getElementById("submit-btn");
  const statusMsg = document.getElementById("form-status");

  // 1. Live Price Calculator
  function calculateTotal() {
    let total = 0;

    radios.forEach((radio) => {
      if (radio.checked) {
        total += parseInt(radio.dataset.price, 10);
      }
    });

    checkboxes.forEach((box) => {
      if (box.checked) {
        total += parseInt(box.dataset.price, 10);
      }
    });

    totalDisplay.textContent = `$${total}`;
    hiddenTotal.value = `$${total}`;
  }

  radios.forEach((r) => r.addEventListener("change", calculateTotal));
  checkboxes.forEach((c) => c.addEventListener("change", calculateTotal));

  // 2. Interactive Color Picker
  function updateBrandColor(hex) {
    colorInput.value = hex;
    colorHexText.textContent = hex.toUpperCase();
    document.documentElement.style.setProperty("--accent", hex);
  }

  colorInput.addEventListener("input", (e) => updateBrandColor(e.target.value));

  swatches.forEach((swatch) => {
    swatch.addEventListener("click", () => {
      updateBrandColor(swatch.dataset.color);
    });
  });

  // 3. Submit Form -> Emails patr1ck6dr1scoll@gmail.com
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    submitBtn.disabled = true;
    submitBtn.textContent = "Sending...";

    const selectedSite = document.querySelector('input[name="Site_Type"]:checked').value;
    const selectedFeatures = Array.from(checkboxes)
      .filter((c) => c.checked)
      .map((c) => c.value)
      .join(", ") || "None selected";

    const clientName = document.getElementById("client-name").value;
    const clientContact = document.getElementById("client-contact").value;
    const clientNotes = document.getElementById("client-notes").value || "None";
    const totalEstimate = hiddenTotal.value;
    const chosenColor = colorInput.value.toUpperCase();

    const payload = {
      _subject: `New Website Request from ${clientName} (${totalEstimate})`,
      _template: "table",
      _captcha: "false",
      Client_Name: clientName,
      Contact_Info: clientContact,
      Estimated_Total: totalEstimate,
      Site_Type: selectedSite,
      Selected_Features: selectedFeatures,
      Brand_Color: chosenColor,
      Project_Ideas_and_Notes: clientNotes
    };

    try {
      const response = await fetch("https://formsubmit.co", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify(payload)
      });

      if (DISCORD_WEBHOOK_URL && DISCORD_WEBHOOK_URL.startsWith("https://discord.com")) {
        await fetch(DISCORD_WEBHOOK_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            embeds: [{
              title: "New Website Project Request!",
              color: parseInt(chosenColor.replace("#", ""), 16),
              fields: [
                { name: "Client", value: clientName, inline: true },
                { name: "Contact", value: clientContact, inline: true },
                { name: "Estimated Quote", value: totalEstimate, inline: true },
                { name: "Site Type", value: selectedSite, inline: false },
                { name: "Features", value: selectedFeatures, inline: false },
                { name: "Brand Color", value: chosenColor, inline: true },
                { name: "Notes", value: clientNotes, inline: false }
              ]
            }]
          })
        });
      }

      if (response.ok) {
        statusMsg.style.color = "#15803d";
        statusMsg.textContent = "Sent! I received your specs and will message you soon.";
        form.reset();
        updateBrandColor("#0284c7");
        calculateTotal();
      } else {
        throw new Error("Submission failed");
      }
    } catch (error) {
      statusMsg.style.color = "#b91c1c";
      statusMsg.textContent = "Something went wrong. Please try again.";
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Send My Website Specs";
    }
  });
});
