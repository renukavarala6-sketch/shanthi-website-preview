import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const supabase = window.supabase || createClient(
  "https://rmcmyrxeeqmifuqilyli.supabase.co",
  "sb_publishable_dpWNw7vljcsLJLVFTlOdcg_PgfP4_uw"
);

const enquiryForm = document.getElementById("enquiryForm");

if (enquiryForm) {
  const requestedProduct =
    new URLSearchParams(window.location.search).get("product");
  const enquiryProduct = document.querySelector(".enquiry-product-select");

  if (requestedProduct && enquiryProduct) {
    let option = Array.from(enquiryProduct.options).find(function(item) {
      return item.value === requestedProduct;
    });

    if (!option) {
      option = new Option(requestedProduct, requestedProduct);
      enquiryProduct.add(option);
    }

    enquiryProduct.value = requestedProduct;
  }


// MULTIPLE PRODUCT SELECTION START
const productList = document.getElementById("productSelectionList");
const addProductButton = document.getElementById("addProductButton");

const productOptions = `
  <option value="">Select a Product</option>
  <option value="100 kg Tonner Emergency Kit">100 kg Tonner Emergency Kit</option>
  <option value="900 kg Tonner Emergency Kit">900 kg Tonner Emergency Kit</option>
  <option value="Chlorine Leak Detector">Chlorine Leak Detector</option>
  <option value="Safety Shower">Safety Shower</option>
  <option value="100 kg Tonner Hood">100 kg Tonner Hood</option>
  <option value="900 kg Tonner Hood">900 kg Tonner Hood</option>
  <option value="Safety Breathing Apparatus (SCBA)">Safety Breathing Apparatus (SCBA)</option>
  <option value="Glass Fronted FRP Cabinet for Breathing Apparatus">Glass Fronted FRP Cabinet for Breathing Apparatus</option>
  <option value="Respiratory Mask">Respiratory Mask</option>
  <option value="Wind Sock">Wind Sock</option>
  <option value="PVC Apron">PVC Apron</option>
  <option value="PVC Suit">PVC Suit</option>
  <option value="Safety Gloves">Safety Gloves</option>
  <option value="Safety Helmet">Safety Helmet</option>
  <option value="Safety Goggles">Safety Goggles</option>
  <option value="Safety Shoes">Safety Shoes</option>
`;

if (productList && addProductButton) {
  addProductButton.addEventListener("click", function() {
    const row = document.createElement("div");
    row.className = "product-selection-row";
    row.style.display = "flex";
    row.style.gap = "10px";
    row.style.marginTop = "10px";

    const select = document.createElement("select");
    select.className = "enquiry-product-select";
    select.name = "Product[]";
    select.required = true;
    select.innerHTML = productOptions;
    select.style.flex = "1";
    select.style.minWidth = "0";

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.textContent = "×";
    removeButton.setAttribute("aria-label", "Remove product");
    removeButton.style.padding = "0 16px";
    removeButton.style.cursor = "pointer";
    removeButton.style.fontSize = "22px";

    removeButton.addEventListener("click", function() {
      row.remove();
    });

    row.appendChild(select);
    row.appendChild(removeButton);
    productList.appendChild(row);
  });
}
// MULTIPLE PRODUCT SELECTION END


  enquiryForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const submitButton = enquiryForm.querySelector(
      'button[type="submit"], input[type="submit"]'
    );

    if (submitButton) submitButton.disabled = true;

    const selectedProducts = Array.from(
  enquiryForm.querySelectorAll(".enquiry-product-select")
)
.map(select => select.value.trim())
.filter(Boolean);

if (selectedProducts.length === 0) {
  alert("Please select at least one product.");
  if (submitButton) submitButton.disabled = false;
  return;
}

    const enquiry = {
      name: document.getElementById("enquiryName").value.trim(),
      company: document.getElementById("enquiryCompany").value.trim(),
      phone: "+91" + document.getElementById("enquiryPhone").value.trim(),
      email: document.getElementById("enquiryEmail").value.trim(),
      
  product: selectedProducts.join(", "),
      message: document.getElementById("enquiryMessage").value.trim()
    };

    try {
      // STEP 1: SAVE ENQUIRY IN SUPABASE
      const { error } = await supabase
        .from("enquiries")
        .insert({
          ...enquiry,
          status: "New"
        });

      if (error) throw error;

      /// STEP 2: SEND EMAIL USING RESEND
try {
  const { data, error: emailError } =
    await supabase.functions.invoke("bright-responder", {
      body: enquiry
    });

  if (emailError) throw emailError;

  if (data?.success) {
    alert("Enquiry submitted successfully! Email notification sent.");
  } else {
    throw new Error(data?.error || "Email sending failed.");
  }

} catch (emailError) {
  console.error("Resend email notification error:", emailError);

  alert("Enquiry saved successfully, but email notification failed.");
}

      enquiryForm.reset();

    } catch (error) {
      console.error("Supabase enquiry save error:", error);
      alert("Enquiry could not be saved. Please try again.");

    } finally {
      if (submitButton) submitButton.disabled = false;
    }
  });
}

const brochureLink = document.getElementById("viewBrochureLink");
const brochureModal = document.getElementById("brochureEnquiryModal");
const brochureForm = document.getElementById("brochureEnquiryForm");

if (brochureLink && brochureModal && brochureForm) {
  const brochureCloseButton = brochureModal.querySelector(
    ".brochure-enquiry-close"
  );
  const brochureSubmitButton = brochureForm.querySelector(
    'button[type="submit"]'
  );
  const brochureError = document.getElementById("brochureEnquiryError");
  const brochureMobile = document.getElementById("brochureMobile");
  const brochureUrl =
    "https://rmcmyrxeeqmifuqilyli.supabase.co/storage/v1/object/public/company-brochures/Safety_Equipment_Details.pdf";

  function closeBrochureModal() {
    brochureModal.classList.remove("is-open");
    brochureModal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("brochure-dialog-open");
    brochureLink.focus();
  }

  brochureLink.addEventListener("click", function(event) {
    event.preventDefault();
    brochureModal.classList.add("is-open");
    brochureModal.setAttribute("aria-hidden", "false");
    document.body.classList.add("brochure-dialog-open");
    brochureError.textContent = "";
    document.getElementById("brochureName").focus();
  });

  brochureCloseButton.addEventListener("click", closeBrochureModal);

  brochureModal.addEventListener("click", function(event) {
    if (
      event.target === brochureModal &&
      !brochureSubmitButton.disabled
    ) {
      closeBrochureModal();
    }
  });

  brochureMobile.addEventListener("input", function() {
    this.value = this.value.replace(/\D/g, "").slice(0, 10);
  });

  document.addEventListener("keydown", function(event) {
    if (
      event.key === "Escape" &&
      brochureModal.classList.contains("is-open") &&
      !brochureSubmitButton.disabled
    ) {
      closeBrochureModal();
    }
  });

  brochureForm.addEventListener("submit", async function(event) {
    event.preventDefault();
    brochureError.textContent = "";

    [
      document.getElementById("brochureName"),
      document.getElementById("brochureCompany"),
      document.getElementById("brochureEmail")
    ].forEach(function(field) {
      field.setCustomValidity(
        field.value.trim() ? "" : "Please fill out this field."
      );
    });

    if (!brochureForm.reportValidity()) return;

    brochureSubmitButton.disabled = true;
    brochureCloseButton.disabled = true;
    brochureSubmitButton.textContent = "Submitting...";

    const brochureTab = window.open("about:blank", "_blank");
    if (brochureTab) brochureTab.document.title = "Opening brochure...";

    const enquiry = {
      name: document.getElementById("brochureName").value.trim(),
      company: document.getElementById("brochureCompany").value.trim(),
      phone: "+91" + brochureMobile.value.trim(),
      email: document.getElementById("brochureEmail").value.trim(),
      product: "Company Brochure",
      message: "Requested company brochure."
    };

    try {
      const { error } = await supabase
        .from("enquiries")
        .insert({
          ...enquiry,
          status: "New"
        });

      if (error) throw error;

      if (brochureTab) {
        brochureTab.location.href = brochureUrl;
      } else {
        window.open(brochureUrl, "_blank", "noopener,noreferrer");
      }

      brochureForm.reset();
      closeBrochureModal();
    } catch (error) {
      if (brochureTab) brochureTab.close();
      console.error("Supabase brochure enquiry save error:", error);
      brochureError.textContent =
        "Your enquiry could not be saved. Please try again.";
    } finally {
      brochureSubmitButton.disabled = false;
      brochureCloseButton.disabled = false;
      brochureSubmitButton.textContent = "Submit & View Brochure";
    }
  });
}
