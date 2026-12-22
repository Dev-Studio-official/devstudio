// Change your secret free promo code here (keep it ALL CAPS):
const SECRET_FREE_CODE = "FREEVIP";

document.addEventListener("DOMContentLoaded", () => {
  const totalDisplay = document.getElementById("total-price");
  const hiddenTotal = document.getElementById("hidden-total");
  const radios = document.querySelectorAll('input[name="Site_Type"]');
  const checkboxes = document.querySelectorAll('input[name="Features"]');
  const colorInput = document.getElementById("brand-color");
  const colorHexText = document.getElementById("color-hex-text");
  const swatches = document.querySelectorAll(".swatch");
  const promoInput = document.getElementById("promo-code");
  const promoMsg = document.getElementById("promo-msg");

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

    if (enteredCode === SECRET_FREE_CODE) {
      totalDisplay.textContent = "$0 (FREE)";
      hiddenTotal.value = `$0 (Used Code: ${SECRET_FREE_CODE} — Was $${total})`;
      promoMsg.style.color = "#15803d";
      promoMsg.textContent = "✓ VIP Code Applied! Your website build is 100% FREE.";
    } else {
      totalDisplay.textContent = `$${total}`;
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
});
