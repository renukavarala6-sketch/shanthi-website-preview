import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const supabase = window.supabase || createClient(
  "https://rmcmyrxeeqmifuqilyli.supabase.co",
  "sb_publishable_dpWNw7vljcsLJLVFTlOdcg_PgfP4_uw"
);

const enquiryForm = document.getElementById("enquiryForm");

if (enquiryForm) {
  const requestedProduct =
    new URLSearchParams(window.location.search).get("product");
  const enquiryProduct = document.getElementById("enquiryProductSelect");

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
const productSelect = document.getElementById("enquiryProductSelect");
const addProductButton = document.getElementById("addProductButton");
const selectedProductsList = document.getElementById("selectedProductsList");

let selectedProductNames = [];

function renderSelectedProducts() {
  selectedProductsList.innerHTML = "";

  selectedProductNames.forEach((product, index) => {
    const item = document.createElement("span");

    item.style.cssText =
      "display:inline-flex;align-items:center;gap:8px;padding:7px 10px;background:#eaf1f8;border:1px solid #cbd8e6;border-radius:6px;font-size:13px;color:#142943;";

    const name = document.createElement("span");
    name.textContent = product;

    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "×";
    remove.style.cssText =
      "border:0;background:transparent;color:#d22;font-size:18px;font-weight:bold;cursor:pointer;padding:0 2px;";

    remove.addEventListener("click", () => {
      selectedProductNames.splice(index, 1);
      renderSelectedProducts();
    });

    item.append(name, remove);
    selectedProductsList.appendChild(item);
  });
}
if (productSelect && addProductButton && selectedProductsList) {
addProductButton.addEventListener("click", () => {
  const product = productSelect.value;

  if (!product) {
    alert("Please select a product.");
    return;
  }

  if (selectedProductNames.includes(product)) {
    alert("This product is already added.");
    return;
  }

  selectedProductNames.push(product);
  renderSelectedProducts();
  productSelect.value = "";
});
}
// MULTIPLE PRODUCT SELECTION END



// WHATSAPP AUTOMATIC MESSAGE START
const whatsappLinks = document.querySelectorAll(
  ".whatsapp-prefill-link"
);

whatsappLinks.forEach(function(link) {
  link.addEventListener("click", function() {

    const name =
      document.getElementById("enquiryName")?.value.trim() || "";

    const company =
      document.getElementById("enquiryCompany")?.value.trim() || "";

    const phone =
      document.getElementById("enquiryPhone")?.value.trim() || "";

    const email =
      document.getElementById("enquiryEmail")?.value.trim() || "";

      const location =
  document.getElementById("enquiryLocation")?.value.trim() || "";
    const message =
      document.getElementById("enquiryMessage")?.value.trim() || "";

    const products = [...selectedProductNames];

    const currentProduct = productSelect?.value.trim();

    if (currentProduct && !products.includes(currentProduct)) {
      products.push(currentProduct);
    }

    const whatsappMessage =
      "Hello Shanthi Engineering Works,\n\n" +
      "I am interested in your products. Please share more details.\n\n" +
      "Name: " + (name || "-") + "\n" +
      "Company: " + (company || "-") + "\n" +
      "Phone: " + (phone ? "+91 " + phone : "-") + "\n" +
      "Email: " + (email || "-") + "\n" +
      "Location: " + (location || "-") + "\n" +
      "Products: " + (products.length ? products.join(", ") : "General Enquiry") + "\n" +
      "Additional Requirements: " + (message || "-") + "\n\n" +
      "Thank you.";

    link.href =
      "https://wa.me/919063133521?text=" +
      encodeURIComponent(whatsappMessage);

  });
});
// WHATSAPP AUTOMATIC MESSAGE END





  enquiryForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const submitButton = enquiryForm.querySelector(
      'button[type="submit"], input[type="submit"]'
    );

    if (submitButton) submitButton.disabled = true;
const selectedProducts = [...selectedProductNames];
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
      location: document.getElementById("enquiryLocation").value.trim(),
        product: selectedProducts.join(", "),
      message: document.getElementById("enquiryMessage").value.trim()
    };

    try {
      // STEP 1: SAVE ENQUIRY IN SUPABASE
     const { data: savedId, error } = await supabase.rpc(
  "submit_enquiry",
  { enquiry_data: enquiry }
);

if (error) throw error;

const enquiryId =
  "ENQ-" + String(savedId).padStart(6, "0");

      /// STEP 2: SEND EMAIL USING RESEND
try {
  const { data, error: emailError } =
    await supabase.functions.invoke("bright-responder", {
      body: {
  ...enquiry,
  enquiry_id: enquiryId
}
    });

  if (emailError) throw emailError;

  if (data?.success) {
alert(
  "Enquiry submitted successfully!\nYour Enquiry ID: " +
  enquiryId +
  "\nEmail notification sent."
);
  } else {
    throw new Error(data?.error || "Email sending failed.");
  }

} catch (emailError) {
  console.error("Resend email notification error:", emailError);

  alert(
  "Enquiry saved successfully!\nYour Enquiry ID: " +
  enquiryId +
  "\nEmail notification failed."
);
}

      enquiryForm.reset();
selectedProductNames = [];
renderSelectedProducts();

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
     const { data: savedId, error } = await supabase.rpc(
  "submit_enquiry",
  { enquiry_data: enquiry }
);

if (error) throw error;

const enquiryId =
  "ENQ-" + String(savedId).padStart(6, "0");

      if (brochureTab) {
        brochureTab.location.href = brochureUrl;
      } else {
        window.open(brochureUrl, "_blank", "noopener,noreferrer");
      }

      alert(
  "Enquiry submitted successfully!\nYour Enquiry ID: " + enquiryId
);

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
