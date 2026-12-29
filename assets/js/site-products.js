import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

// PRODUCT CATALOG AND FULL-PAGE DETAILS NAVIGATION START
window.supabase = createClient(
  "https://rmcmyrxeeqmifuqilyli.supabase.co",
  "sb_publishable_dpWNw7vljcsLJLVFTlOdcg_PgfP4_uw"
);

const productGrid = document.getElementById("productGrid");
const productError = document.getElementById("productError");
const enquiryProduct = document.getElementById("enquiryProduct");

const productCategories = {
  "100 kg Tonner Emergency Kit": "chlorine",
  "900 kg Tonner Emergency Kit": "chlorine",
  "Chlorine Leak Detector": "chlorine",
  "100 kg Tonner Hood": "chlorine",
  "900 kg Tonner Hood": "chlorine",
  "Safety Breathing Apparatus (SCBA)": "personal",
  "Canister Type Respiratory Mask": "personal",
  "PVC Apron": "personal",
  "PVC Full Suit": "personal",
  "Safety Gloves": "personal",
  "Safety Helmet": "personal",
  "Safety Goggles": "personal",
  "Safety Shoes": "personal",
  "Safety Shower": "emergency",
  "Glass Fronted FRP Cabinet for Breathing Apparatus": "emergency",
  "Wind Sock": "emergency"
};

function assetPath(path) {
  try {
    return encodeURI(decodeURIComponent(path));
  } catch (error) {
    return encodeURI(path);
  }
}

function selectProductForEnquiry(productName) {
  if (!enquiryProduct) {
    window.location.href =
      "contact.html?product=" + encodeURIComponent(productName) + "#enquiry";
    return;
  }

  let option = Array.from(enquiryProduct.options).find(function (item) {
    return item.value === productName;
  });

  if (!option) {
    option = new Option(productName, productName);
    enquiryProduct.add(option);
  }

  enquiryProduct.value = productName;
  document.getElementById("enquiry").scrollIntoView({ behavior: "smooth" });
}

function createProductCard(product) {
  const card = document.createElement("article");
  card.className = "product-card";
  card.dataset.category = productCategories[product.name] || "other";

  const image = document.createElement("img");
  image.src = assetPath(product.main_image || "");
  image.alt = product.name || "Product image";
  image.loading = "lazy";
  image.addEventListener("error", function () {
    image.alt = (product.name || "Product") + " image could not be loaded";
    image.hidden = true;
    productError.hidden = false;
    productError.textContent =
      "Some product images could not be loaded. Check the image filenames in Supabase.";
  });

  const title = document.createElement("h3");
  title.textContent = product.name || "Unnamed product";

  const model = document.createElement("p");
  model.className = "product-model";
  model.textContent = "Model: " + (product.model_number || "Not specified");

  const actions = document.createElement("div");
  actions.className = "product-card-actions";

  const detailsLink = document.createElement("a");
  detailsLink.className = "product-action product-details-link";
  detailsLink.textContent = "View Details";
  detailsLink.href = "product.html?id=" + encodeURIComponent(product.id);
  detailsLink.setAttribute(
    "aria-label",
    "View details for " + (product.name || "product")
  );

  const enquiryButton = document.createElement("button");
  enquiryButton.className = "product-action product-enquiry-button";
  enquiryButton.type = "button";
  enquiryButton.textContent = "Enquiry";
  enquiryButton.addEventListener("click", function () {
    selectProductForEnquiry(product.name);
  });

  actions.append(detailsLink, enquiryButton);
  card.append(image, title, model, actions);
  return card;
}

/* APPROVED PRODUCTS ONLY - START */
async function loadProducts() {
  const { data, error } = await window.supabase
    .from("products")
    .select("*")
    .eq("status", "Approved")
    .order("created_at", { ascending: false });
/* APPROVED PRODUCTS ONLY - END */

  if (error) {
    console.error("Products loading error:", error);
    productError.hidden = false;
    productError.textContent = "Products could not be loaded. Please try again.";
    return;
  }

  window.products = (data || []).map(function (item) {
    return {
      id: item.id,
      name: item.name,
      image: item.main_image,
      main_image: item.main_image,
      extraImages: item.extra_images || [],
      extra_images: item.extra_images || [],
      model: item.model_number,
      model_number: item.model_number,
      description: item.description,
      specifications: item.specifications
    };
  });
  productGrid.replaceChildren();

  window.products.forEach(function (product) {
    productGrid.appendChild(createProductCard(product));
  });

  // PRODUCT DETAILS ENQUIRY URL PRESELECTION START
  const enquiryProductId = new URLSearchParams(window.location.search)
    .get("productId");
  if (enquiryProductId) {
    const requestedProduct = window.products.find(function (product) {
      return String(product.id) === enquiryProductId;
    });

    if (requestedProduct) {
      selectProductForEnquiry(requestedProduct.name);
    }
  }
  // PRODUCT DETAILS ENQUIRY URL PRESELECTION END
}

loadProducts();
// PRODUCT CATALOG AND FULL-PAGE DETAILS NAVIGATION END
