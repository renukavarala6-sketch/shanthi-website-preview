import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

// SUPABASE PRODUCT DETAILS VIEW START
const supabase = window.supabase || createClient(
  "https://rmcmyrxeeqmifuqilyli.supabase.co",
  "sb_publishable_dpWNw7vljcsLJLVFTlOdcg_PgfP4_uw"
);
window.supabase = supabase;

const errorMessage = document.getElementById("productDetailsError");
const detailsView = document.getElementById("productDetails");
// ADVANCED PRODUCT IMAGE VIEWER STATE START
const imageViewport = document.getElementById("productImageViewport");
const mainImage = document.getElementById("productMainImage");
const imageThumbnails = document.getElementById("productImageThumbnails");
const imageStatus = document.getElementById("productImageStatus");
const MAX_ZOOM = 5;

// PRODUCT IMAGE ARROW NAVIGATION START
const imageNavigation = document.createElement("div");
imageNavigation.className = "product-image-navigation";
imageNavigation.setAttribute("role", "group");
imageNavigation.setAttribute("aria-label", "Product image navigation");
imageNavigation.hidden = true;

const previousImageButton = document.createElement("button");
previousImageButton.type = "button";
previousImageButton.textContent = "‹";
previousImageButton.setAttribute("aria-label", "Previous product image");
previousImageButton.disabled = true;

const nextImageButton = document.createElement("button");
nextImageButton.type = "button";
nextImageButton.textContent = "›";
nextImageButton.setAttribute("aria-label", "Next product image");
nextImageButton.disabled = true;

imageNavigation.append(previousImageButton, nextImageButton);

const imageZoomControls = document.createElement("div");
imageZoomControls.className = "product-image-zoom-controls";
imageZoomControls.setAttribute("role", "group");
imageZoomControls.setAttribute("aria-label", "Product image zoom controls");

const zoomInButton = document.createElement("button");
zoomInButton.type = "button";
zoomInButton.textContent = "+";
zoomInButton.setAttribute("aria-label", "Zoom in");

const zoomOutButton = document.createElement("button");
zoomOutButton.type = "button";
zoomOutButton.textContent = "−";
zoomOutButton.setAttribute("aria-label", "Zoom out");

const resetZoomButton = document.createElement("button");
resetZoomButton.type = "button";
resetZoomButton.textContent = "Reset";
resetZoomButton.setAttribute("aria-label", "Reset image zoom");

imageZoomControls.append(zoomInButton, zoomOutButton, resetZoomButton);
imageViewport.append(imageNavigation, imageZoomControls);
// PRODUCT IMAGE ARROW NAVIGATION END

let productImages = [];
let currentImageIndex = 0;
let zoom = 1;
let panX = 0;
let panY = 0;
let dragStartX = 0;
let dragStartY = 0;
let dragStartPanX = 0;
let dragStartPanY = 0;
let isDragging = false;
// ADVANCED PRODUCT IMAGE VIEWER STATE END

function showError(message) {
  errorMessage.textContent = message;
  errorMessage.hidden = false;
}

const PRODUCT_IMAGE_FALLBACKS = new Map([
  [
    "https://raw.githubusercontent.com/renukavarala6-sketch/shanthi-website-preview/main/chlorin%20leak%20detector%201.jpeg",
    "assets/images/chlorin%20leak%20detector%20%201.jpeg"
  ],
  [
    "https://raw.githubusercontent.com/renukavarala6-sketch/shanthi-website-preview/main/chlorin%20leak%20detector%202.jpeg",
    "assets/images/chlorin%20leak%20detector%20%202.jpeg"
  ]
]);

function assetPath(path) {
  try {
    const source = path.trim();
    const fallback = PRODUCT_IMAGE_FALLBACKS.get(source) || source;
    return new URL(fallback, document.baseURI).href;
  } catch (error) {
    console.error("Invalid product image URL:", error);
    return "";
  }
}

function getProductImages(product) {
  let extraImages = product.extra_images || [];

  if (typeof extraImages === "string") {
    try {
      extraImages = JSON.parse(extraImages);
    } catch (error) {
      extraImages = [extraImages];
    }
  }

  if (!Array.isArray(extraImages)) {
    extraImages = [];
  }

  return [product.main_image, ...extraImages].filter(function (image) {
    return typeof image === "string" && image.trim();
  });
}

// ADVANCED PRODUCT IMAGE VIEWER LOGIC START
function getPanLimits() {
  if (!mainImage.naturalWidth || !mainImage.naturalHeight) {
    return { x: 0, y: 0 };
  }

  const width = imageViewport.clientWidth;
  const height = imageViewport.clientHeight;
  const fitScale = Math.min(
    width / mainImage.naturalWidth,
    height / mainImage.naturalHeight
  );

  return {
    x: Math.max(0, (mainImage.naturalWidth * fitScale * zoom - width) / 2),
    y: Math.max(0, (mainImage.naturalHeight * fitScale * zoom - height) / 2)
  };
}

function clampPan() {
  const limits = getPanLimits();
  panX = Math.min(limits.x, Math.max(-limits.x, panX));
  panY = Math.min(limits.y, Math.max(-limits.y, panY));
}

function applyImageTransform() {
  clampPan();
  mainImage.style.transform =
    "translate3d(calc(-50% + " + panX + "px), calc(-50% + " +
    panY + "px), 0) scale(" + zoom + ")";
  imageViewport.classList.toggle("is-zoomed", zoom > 1);
  zoomInButton.disabled = zoom >= MAX_ZOOM;
  zoomOutButton.disabled = zoom <= 1;
  resetZoomButton.disabled = zoom <= 1;
}

function setZoom(nextZoom, focusX, focusY) {
  if (!mainImage.naturalWidth || !imageViewport.clientWidth) return;

  const next = Math.min(MAX_ZOOM, Math.max(1, nextZoom));
  const rect = imageViewport.getBoundingClientRect();
  const x = Number.isFinite(focusX) ? focusX : rect.width / 2;
  const y = Number.isFinite(focusY) ? focusY : rect.height / 2;
  const ratio = next / zoom;

  panX = x - rect.width / 2 - (x - rect.width / 2 - panX) * ratio;
  panY = y - rect.height / 2 - (y - rect.height / 2 - panY) * ratio;
  zoom = next;
  applyImageTransform();
}

function resetImageView() {
  zoom = 1;
  panX = 0;
  panY = 0;
  applyImageTransform();
}

function showProductImage(index) {
  if (!productImages.length) return;

  currentImageIndex =
    ((index % productImages.length) + productImages.length) %
    productImages.length;
  const source = productImages[currentImageIndex];
  const imageUrl = assetPath(source);

  imageStatus.textContent = "";
  if (!imageUrl) {
    mainImage.hidden = true;
    imageStatus.textContent = "This product image URL is invalid.";
    return;
  }

  imageThumbnails.querySelectorAll("button").forEach(function (button, index) {
    const isCurrent = index === currentImageIndex;
    button.classList.toggle("is-current", isCurrent);
    button.setAttribute("aria-pressed", String(isCurrent));
  });

  mainImage.hidden = false;
  mainImage.alt =
    document.getElementById("productDetailsName").textContent +
    " - image " + (currentImageIndex + 1);
  mainImage.src = imageUrl;
  resetImageView();
}

function renderImageGallery(images) {
  productImages = images;
  currentImageIndex = 0;
  imageThumbnails.replaceChildren();
  imageThumbnails.hidden = true;
  imageNavigation.hidden = images.length <= 1;
  previousImageButton.disabled = images.length <= 1;
  nextImageButton.disabled = images.length <= 1;

  if (!images.length) {
    mainImage.hidden = true;
    imageStatus.textContent = "Product images are not available.";
    return;
  }

  imageThumbnails.hidden = images.length <= 1;
  images.forEach(function (source, index) {
    const thumbnailButton = document.createElement("button");
    thumbnailButton.type = "button";
    thumbnailButton.className = "product-image-thumbnail";
    thumbnailButton.setAttribute(
      "aria-label",
      "Show product image " + (index + 1)
    );
    thumbnailButton.setAttribute("aria-pressed", "false");

    const thumbnailImage = document.createElement("img");
    thumbnailImage.src = assetPath(source);
    thumbnailImage.alt = "";
    thumbnailImage.loading = "lazy";
    thumbnailImage.decoding = "async";

    thumbnailButton.appendChild(thumbnailImage);
    thumbnailButton.addEventListener("click", function () {
      showProductImage(index);
    });
    imageThumbnails.appendChild(thumbnailButton);
  });

  showProductImage(0);
}

function setupImageViewer() {
  mainImage.addEventListener("load", applyImageTransform);
  mainImage.addEventListener("error", function () {
    imageStatus.textContent = "This product image could not be loaded.";
  });

  imageViewport.addEventListener("wheel", function (event) {
    if (!mainImage.naturalWidth) return;
    event.preventDefault();

    const rect = imageViewport.getBoundingClientRect();
    const factor = Math.exp(-event.deltaY * 0.0015);
    setZoom(
      zoom * factor,
      event.clientX - rect.left,
      event.clientY - rect.top
    );
  }, { passive: false });

  zoomInButton.addEventListener("click", function () {
    setZoom(zoom * 1.25);
  });

  zoomOutButton.addEventListener("click", function () {
    setZoom(zoom / 1.25);
  });

  resetZoomButton.addEventListener("click", resetImageView);

  imageViewport.addEventListener("pointerdown", function (event) {
    if (zoom <= 1 || (event.pointerType === "mouse" && event.button !== 0)) {
      return;
    }

    isDragging = true;
    dragStartX = event.clientX;
    dragStartY = event.clientY;
    dragStartPanX = panX;
    dragStartPanY = panY;
    imageViewport.setPointerCapture(event.pointerId);
    imageViewport.classList.add("is-dragging");
    event.preventDefault();
  });

  imageViewport.addEventListener("pointermove", function (event) {
    if (!isDragging) return;

    panX = dragStartPanX + event.clientX - dragStartX;
    panY = dragStartPanY + event.clientY - dragStartY;
    applyImageTransform();
  });

  function stopDragging() {
    isDragging = false;
    imageViewport.classList.remove("is-dragging");
  }

  imageViewport.addEventListener("pointerup", stopDragging);
  imageViewport.addEventListener("pointercancel", stopDragging);
  imageViewport.addEventListener("lostpointercapture", stopDragging);
  imageViewport.addEventListener("dragstart", function (event) {
    event.preventDefault();
  });

  // PRODUCT IMAGE ARROW NAVIGATION START
  imageNavigation.addEventListener("pointerdown", function (event) {
    event.stopPropagation();
  });
  imageZoomControls.addEventListener("pointerdown", function (event) {
    event.stopPropagation();
  });
  previousImageButton.addEventListener("click", function () {
    showProductImage(currentImageIndex - 1);
  });
  nextImageButton.addEventListener("click", function () {
    showProductImage(currentImageIndex + 1);
  });
  // PRODUCT IMAGE ARROW NAVIGATION END

  window.addEventListener("resize", applyImageTransform);
}
// ADVANCED PRODUCT IMAGE VIEWER LOGIC END

function renderProduct(product) {
  document.title =
    (product.name || "Product Details") + " | Shanthi Engineering Works";
  document.getElementById("productDetailsName").textContent =
    product.name || "Product";
  document.getElementById("productDetailsModel").textContent =
    product.model_number || "Not specified";
  document.getElementById("productDetailsDescription").textContent =
    product.description || "Description is not available.";

  const specificationsContainer = document.getElementById(
    "productDetailsSpecifications"
  );
  const specifications = Array.isArray(product.specifications)
    ? product.specifications
    : typeof product.specifications === "string"
      ? product.specifications.split(/\r?\n/)
      : [];
  const displayedSpecifications = specifications
    .map(item => String(item).trim())
    .filter(Boolean);

  specificationsContainer.replaceChildren();
  (displayedSpecifications.length
    ? displayedSpecifications
    : ["Contact us for technical specifications"]
  ).forEach(function (item) {
    const paragraph = document.createElement("p");
    paragraph.textContent = item;
    specificationsContainer.appendChild(paragraph);
  });

  const images = getProductImages(product);
  renderImageGallery(images);
  // PRODUCT DETAILS ENQUIRY URL START
  document.getElementById("productEnquiryButton").href =
    "contact.html?product=" + encodeURIComponent(product.name) + "#enquiry";
  // PRODUCT DETAILS ENQUIRY URL END

  detailsView.hidden = false;
}

async function loadProductDetails() {
  const productId = new URLSearchParams(window.location.search).get("id");

  if (!productId) {
    showError("A product ID was not provided. Return to the product catalog.");
    return;
  }

  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("id", productId)
    .single();

  if (error) {
    console.error("Product details loading error:", error);
    showError("Product details could not be loaded. Return to the product catalog and try again.");
    return;
  }

  renderProduct(data);
}

setupImageViewer();
loadProductDetails();
// SUPABASE PRODUCT DETAILS VIEW END
