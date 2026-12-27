// Promo codes (keep ALL CAPS):
const SECRET_FREE_CODE = "FREEVIP";
const HOLIDAY_CODE = "HOLIDAYFREE";

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("project-form");
  const totalDisplay = document.getElementById("total-price");
  const hiddenTotal = document.getElementById("hidden-total");
  const radios = document.querySelectorAll('input[name="Site_Type"]');
  const checkboxes = document.querySelectorAll('input[name="Features"]');
  const colorInput = document.getElementById("brand-color");
  const colorHexText = document.getElementById("color-hex-text");
  const secondaryColorInput = document.getElementById("secondary-color");
  const secondaryHexText = document.getElementById("secondary-hex-text");
  const swatches = document.querySelectorAll(".swatch");
  const promoInput = document.getElementById("promo-code");
  const promoMsg = document.getElementById("promo-msg");
  const submitBtn = document.getElementById("submit-btn");
  const statusMsg = document.getElementById("form-status");

  let displayedAmount = 0;
  let rollFrame = null;

  // Smooth Number-Wheel Counter Animation
  function animatePriceWheel(targetAmount, suffix = "") {
    if (rollFrame) cancelAnimationFrame(rollFrame);

    const startAmount = displayedAmount;
    const duration = 380; // milliseconds
    const startTime = performance.now();

    function step(now) {
      const progress = Math.min((now - startTime) / duration, 1);
      // Ease-out cubic so digits decelerate like a real mechanical wheel
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(startAmount + (targetAmount - startAmount) * eased);

      displayedAmount = current;
      totalDisplay.textContent = `$${current}${progress === 1 ? suffix : ""}`;

      if (progress < 1) {
        rollFrame = requestAnimationFrame(step);
      }
    }

    rollFrame = requestAnimationFrame(step);
  }

  // 1. Live Price Calculator + Promo Code Check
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

    const enteredCode = promoInput.value.trim().toUpperCase();

    if (enteredCode === SECRET_FREE_CODE || enteredCode === HOLIDAY_CODE) {
      animatePriceWheel(0, " (FREE)");
      hiddenTotal.value = `$0 (Used Code: ${enteredCode} — Was $${total})`;
      promoMsg.style.color = "#15803d";
      promoMsg.textContent = "✓ Promo Applied! Your website build is 100% FREE.";
    } else {
      animatePriceWheel(total);
      hiddenTotal.value = `$${total}`;
      if (enteredCode.length > 0) {
        promoMsg.style.color = "#b91c1c";
        promoMsg.textContent = "Invalid code";
      } else {
        promoMsg.textContent = "";
      }
    }
  }

  radios.forEach((r) => r.addEventListener("change", calculateTotal));
  checkboxes.forEach((c) => c.addEventListener("change", calculateTotal));
  promoInput.addEventListener("input", calculateTotal);

  // Set initial price wheel on page load
  calculateTotal();

  // 2. Interactive Color Pickers (Main + Secondary)
  function updateBrandColor(hex) {
    if (!colorInput) return;
    colorInput.value = hex;
    colorHexText.textContent = hex.toUpperCase();
    document.documentElement.style.setProperty("--accent", hex);
  }

  function updateSecondaryColor(hex) {
    if (!secondaryColorInput) return;
    secondaryColorInput.value = hex;
    secondaryHexText.textContent = hex.toUpperCase();
  }

  if (colorInput) {
    colorInput.addEventListener("input", (e) => updateBrandColor(e.target.value));
  }
  if (secondaryColorInput) {
    secondaryColorInput.addEventListener("input", (e) => updateSecondaryColor(e.target.value));
  }

  swatches.forEach((swatch) => {
    swatch.addEventListener("click", () => {
      if (swatch.classList.contains("secondary-swatch")) {
        updateSecondaryColor(swatch.dataset.color);
      } else {
        updateBrandColor(swatch.dataset.color);
      }
    });
  });

  // 3. Submit Form via Web3Forms API
  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending...";
      statusMsg.textContent = "";

      const formData = new FormData(form);

      try {
        const endpoint = "https://api." + "web3forms.com" + "/submit";
        const response = await fetch(endpoint, {
          method: "POST",
          body: formData
        });
        const result = await response.json();

        if (result.success) {
          statusMsg.style.color = "#15803d";
          statusMsg.textContent = "✓ Sent! I received your website specs and will reach out soon.";
          form.reset();
          promoMsg.textContent = "";
          updateBrandColor("#0284c7");
          updateSecondaryColor("#1e293b");
          calculateTotal();
        } else {
          throw new Error(result.message || "Submission failed");
        }
      } catch (error) {
        statusMsg.style.color = "#b91c1c";
        statusMsg.textContent = "Something went wrong. Please email devstudio149@gmail.com directly.";
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Send My Website Specs";
      }
    });
  }

  // 4. Clean Tab Switching
  const tabBtns = document.querySelectorAll(".tab-btn");
  const tabPanels = document.querySelectorAll(".tab-panel");

  function openTab(tabId) {
    tabBtns.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === tabId);
    });
    tabPanels.forEach((panel) => {
      panel.classList.toggle("active", panel.id === tabId);
    });
  }

  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => openTab(btn.dataset.tab));
  });

  document.querySelectorAll('a[href="#build"]').forEach((link) => {
    link.addEventListener("click", () => openTab("tab-build"));
  });

  document.querySelectorAll('a[href="#work"]').forEach((link) => {
    link.addEventListener("click", () => openTab("tab-work"));
  });
});
