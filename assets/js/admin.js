import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

/* SUPABASE CONNECTION START */
const supabase = createClient(
  "https://rmcmyrxeeqmifuqilyli.supabase.co",
  "sb_publishable_dpWNw7vljcsLJLVFTlOdcg_PgfP4_uw"
);


/* SUPABASE CONNECTION END */

const $ = id => document.getElementById(id);

const message = $("message");
const dashboard = $("dashboard");
const loginBtn = $("loginBtn");
const productForm = $("productForm");
const addBtn = $("addBtn");

const imageInput = $("image");
const extraImagesInput = $("extraImages");
const modelInput = $("model");
const descriptionInput = $("description");
const specificationsInput = $("specifications");

const preview = $("preview");
const imageCounter = $("imageCounter");
const productsContainer = $("productsContainer");
const enquiriesContainer = $("enquiriesContainer");

let currentUser = null;
let currentRole = null;
let editingProductId = null;
let galleryImages = [];
let currentImageIndex = 0;

function showMessage(text) {
  message.textContent = text;
}

function isAdminUser() {
  return currentUser &&
    ['owner', 'member'].includes(currentRole);
}

function isOwner() {
  return currentRole === 'owner';
}

function showAdmin(loggedIn) {
  dashboard.style.display = loggedIn ? "block" : "none";
  loginBtn.style.display = loggedIn ? "none" : "block";
  $("email").style.display = loggedIn ? "none" : "block";
  $("password").style.display = loggedIn ? "none" : "block";
}




/* AUTHENTICATION START */

async function handleSession(session) {
  currentUser = session?.user || null;
  currentRole = null;

  if (currentUser) {
    const { data, error } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', currentUser.id)
      .single();

    if (error || !data ||
        !['owner', 'member'].includes(data.role)) {
      await supabase.auth.signOut();
      currentUser = null;
      showAdmin(false);
      showMessage('Admin access denied.');
      return;
    }

    currentRole = data.role;
    showAdmin(true);

    showMessage(
      currentRole === 'owner'
        ? 'Owner logged in.'
        : 'Member logged in.'
    );

    await loadProducts();
  } else {
    showAdmin(false);
    productsContainer.replaceChildren();
    enquiriesContainer.replaceChildren();
  }
}

loginBtn.onclick = async () => {
  const email = $('email').value.trim();
  const password = $('password').value;

  if (!email || !password) {
    showMessage('Enter email and password.');
    return;
  }

  loginBtn.disabled = true;
  showMessage('Logging in...');

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) throw error;

    await handleSession(data.session);

    if (currentUser) {
      showMessage(
        currentRole === 'owner'
          ? 'Welcome Owner!'
          : 'Welcome Admin Member!'
      );
    }

  } catch (error) {
    console.error(error);
    showMessage('Login failed: ' + error.message);
  } finally {
    loginBtn.disabled = false;
  }
};

supabase.auth.onAuthStateChange((event, session) => {
  if (event === 'SIGNED_OUT') {
    currentUser = null;
    currentRole = null;
    showAdmin(false);
  }
});

// Restore existing login session
const { data: sessionData } =
  await supabase.auth.getSession();

await handleSession(sessionData.session);

$('logoutBtn').onclick = async () => {
  const { error } = await supabase.auth.signOut();

  if (error) {
    showMessage('Logout failed: ' + error.message);
    return;
  }

  currentUser = null;
  currentRole = null;
  resetProductForm();
  showAdmin(false);
  showMessage('Logged out.');
};

/* AUTHENTICATION END */


/* ADMIN NAVIGATION START */
$("productsTab").onclick = () => {
  $("productsPage").style.display = "block";
  $("enquiriesPage").style.display = "none";
  $("productsTab").classList.add("active");
  $("enquiriesTab").classList.remove("active");
};

$("enquiriesTab").onclick = async () => {
  $("productsPage").style.display = "none";
  $("enquiriesPage").style.display = "block";
  $("enquiriesTab").classList.add("active");
  $("productsTab").classList.remove("active");
  await loadEnquiries();
};
/* ADMIN NAVIGATION END */

/* IMAGE GALLERY START */
function updateGallery() {
  const main = imageInput.value.trim();

  const extras = extraImagesInput.value
    .split("\n")
    .map(x => x.trim())
    .filter(x => x.startsWith("https://"));

  galleryImages = [
    ...new Set([
      ...(main.startsWith("https://") ? [main] : []),
      ...extras
    ])
  ];

  currentImageIndex = 0;
  showGalleryImage();
}

function showGalleryImage() {
  if (!galleryImages.length) {
    preview.removeAttribute("src");
    preview.style.display = "none";
    imageCounter.textContent = "0 / 0";
    return;
  }

  preview.style.display = "block";
  preview.src = galleryImages[currentImageIndex];
  imageCounter.textContent =
    `${currentImageIndex + 1} / ${galleryImages.length}`;
}

imageInput.addEventListener("input", updateGallery);
extraImagesInput.addEventListener("input", updateGallery);

$("prevBtn").onclick = () => {
  if (!galleryImages.length) return;
  currentImageIndex =
    (currentImageIndex - 1 + galleryImages.length) % galleryImages.length;
  showGalleryImage();
};

$("nextBtn").onclick = () => {
  if (!galleryImages.length) return;
  currentImageIndex =
    (currentImageIndex + 1) % galleryImages.length;
  showGalleryImage();
};

preview.onerror = () => {
  preview.style.display = "none";
  showMessage("Image URL could not be opened.");
};
/* IMAGE GALLERY END */

/* PRODUCT FORM RESET START */
function resetProductForm() {
  productForm.reset();
  editingProductId = null;
  $("formHeading").textContent = "Add New Product";
  addBtn.textContent = "Add Product";
  $("cancelEditBtn").style.display = "none";
  galleryImages = [];
  currentImageIndex = 0;
  showGalleryImage();
}
/* PRODUCT FORM RESET END */

/* LOAD PRODUCTS FROM SUPABASE START */
async function loadProducts() {
  if (!isAdminUser()) return;

  productsContainer.textContent = "Loading products...";

  const { data, error } = await supabase
    .from("products")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    productsContainer.textContent = "Unable to load products: " + error.message;
    return;
  }

  productsContainer.replaceChildren();

  if (!data.length) {
    productsContainer.textContent = "No products found.";
    return;
  }

  data.forEach(product => {
    const item = document.createElement("div");
    item.className = "product-item";

    const image = document.createElement("img");
    image.alt = product.name || "Product image";
    image.src = product.main_image || "";

    const title = document.createElement("h3");
    title.textContent = product.name || "";

    const model = document.createElement("p");
    model.textContent = "Model Number: " + (product.model_number || "-");

    const description = document.createElement("p");
    description.textContent = "Description: " + (product.description || "-");

    const specs = document.createElement("p");
    specs.textContent = "Specifications: " +
      (Array.isArray(product.specifications)
        ? product.specifications.join("\n")
        : product.specifications || "-");

    const extras = Array.isArray(product.extra_images)
      ? product.extra_images : [];

    const count = document.createElement("p");
    count.textContent = "Extra images: " + extras.length;

    const actions = document.createElement("div");
    actions.className = "product-actions";

    const edit = document.createElement("button");
    edit.textContent = "Edit";
    edit.onclick = () => editProduct(product);

    const del = document.createElement("button");
    del.textContent = "Delete";
    del.className = "delete-btn";
    del.onclick = () => deleteProduct(product.id, product.name);

   if (isOwner()) {
  actions.append(edit, del);
} else {
  actions.append(edit);
}
    item.append(image, title, model, description, specs, count, actions);
    productsContainer.appendChild(item);
  });
}
/* LOAD PRODUCTS FROM SUPABASE END */

/* EDIT PRODUCT START */
function editProduct(product) {
  if (!isAdminUser()) return;

  editingProductId = product.id;

  $("name").value = product.name || "";
  imageInput.value = product.main_image || "";

  extraImagesInput.value = Array.isArray(product.extra_images)
    ? product.extra_images.join("\n") : "";

  modelInput.value = product.model_number || "";
  descriptionInput.value = product.description || "";

  specificationsInput.value = Array.isArray(product.specifications)
    ? product.specifications.join("\n")
    : product.specifications || "";

  $("formHeading").textContent = "Edit Product";
  addBtn.textContent = "Update Product";
  $("cancelEditBtn").style.display = "block";

  updateGallery();

  showMessage("Product loaded. Make changes and click Update Product.");
  window.scrollTo({ top: 0, behavior: "smooth" });
}
/* EDIT PRODUCT END */

/* SAVE PRODUCT TO SUPABASE START */
productForm.onsubmit = async event => {
  event.preventDefault();

  if (!isAdminUser()) {
    showMessage("Please login as admin first.");
    return;
  }

  const name = $("name").value.trim();
  const imageURL = imageInput.value.trim();
  const description = descriptionInput.value.trim();

  const extraImages = extraImagesInput.value
    .split("\n")
    .map(x => x.trim())
    .filter(Boolean);

  if (!name || !description || !imageURL.startsWith("https://")) {
    showMessage("Enter product name, description and HTTPS image URL.");
    return;
  }

  if (extraImages.some(x => !x.startsWith("https://"))) {
    showMessage("Extra image URLs must start with https://");
    return;
  }

  const productData = {
    name,
    main_image: imageURL,
    extra_images: [...new Set(extraImages.filter(x => x !== imageURL))],
    model_number: modelInput.value.trim(),
    description,
    specifications: specificationsInput.value
      .split("\n")
      .map(x => x.trim())
      .filter(Boolean)
  };

  addBtn.disabled = true;
  showMessage(editingProductId ? "Updating product..." : "Saving product...");

  try {
    let result;

    if (editingProductId) {
      result = await supabase
        .from("products")
        .update(productData)
        .eq("id", editingProductId);
    } else {
      result = await supabase
        .from("products")
        .insert(productData);
    }

    if (result.error) throw result.error;

    showMessage(editingProductId
      ? "Product updated successfully!"
      : "Product added successfully!");

    resetProductForm();
    await loadProducts();

  } catch (error) {
    console.error(error);
    showMessage("Product save failed: " + error.message);
  } finally {
    addBtn.disabled = false;
  }
};
/* SAVE PRODUCT TO SUPABASE END */

/* DELETE PRODUCT START */
async function deleteProduct(id, name) {
  if (!isOwner()) {
    showMessage("Only Owner can delete products.");
    return;
  }

  if (!confirm(`Are you sure you want to delete "${name}"?`)) return;

  const { error } = await supabase
    .from("products")
    .delete()
    .eq("id", id);

  if (error) {
    showMessage("Delete failed: " + error.message);
    return;
  }

  if (editingProductId === id) resetProductForm();

  showMessage("Product deleted successfully!");
  await loadProducts();
}
/* DELETE PRODUCT END */

$("cancelEditBtn").onclick = () => {
  resetProductForm();
  showMessage("Edit cancelled.");
};

$("refreshBtn").onclick = loadProducts;

/* WEBSITE ENQUIRIES START */
async function loadEnquiries() {
  if (!isAdminUser()) {
    enquiriesContainer.textContent = "Please login as admin first.";
    return;
  }

  enquiriesContainer.textContent = "Loading enquiries...";

  const { data, error } = await supabase
    .from("enquiries")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    enquiriesContainer.textContent =
      "Unable to load enquiries: " + error.message;
    return;
  }

  enquiriesContainer.replaceChildren();

  if (!data.length) {
    enquiriesContainer.textContent = "No website enquiries found.";
    return;
  }

  data.forEach(enquiry => {
    const item = document.createElement("div");
    item.className = "enquiry-item";

    const heading = document.createElement("h3");
    heading.textContent = enquiry.name || "Unnamed customer";

    const details = document.createElement("p");
    details.textContent =
      `Phone: ${enquiry.phone || "-"}\n` +
      `Email: ${enquiry.email || "-"}\n` +
      `Product: ${enquiry.product || "-"}\n` +
      `Quantity: ${enquiry.quantity || "-"}\n` +
      `City: ${enquiry.city || "-"}\n` +
      `Date: ${enquiry.created_at
        ? new Date(enquiry.created_at).toLocaleString() : "-"}\n` +
      `Message: ${enquiry.message || "-"}`;

    const label = document.createElement("label");
    label.textContent = "Enquiry Status";

    const select = document.createElement("select");

    ["New", "Contacted", "In Progress", "Completed"].forEach(status => {
      const option = document.createElement("option");
      option.value = status;
      option.textContent = status;
      select.appendChild(option);
    });

    select.value = enquiry.status || "New";

    select.onchange = async () => {
      const { error } = await supabase
        .from("enquiries")
        .update({ status: select.value })
        .eq("id", enquiry.id);

      if (error) {
        showMessage("Status update failed: " + error.message);
        select.value = enquiry.status || "New";
      } else {
        enquiry.status = select.value;
        showMessage("Enquiry status updated.");
      }
    };

    item.append(heading, details, label, select);
    enquiriesContainer.appendChild(item);
  });
}

$("refreshEnquiriesBtn").onclick = loadEnquiries;
/* WEBSITE ENQUIRIES END */
