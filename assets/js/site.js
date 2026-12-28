
(function () {
  const lightbox = document.getElementById("imageLightbox");
  const lightboxImage = document.getElementById("lightboxImage");

  if (!lightbox || !lightboxImage) return;

  const closeButton = lightbox.querySelector(".lightbox-close");
  const prevButton = lightbox.querySelector(".lightbox-prev");
  const nextButton = lightbox.querySelector(".lightbox-next");

  let galleryImages = [];
  let currentIndex = 0;

  function showImage(index) {
    if (!galleryImages.length) return;

    currentIndex =
      (index + galleryImages.length) % galleryImages.length;

    lightboxImage.src = galleryImages[currentIndex].src;
    lightboxImage.alt =
      galleryImages[currentIndex].alt || "Product image";

    lightbox.classList.add("active");
    lightbox.style.display = "flex";
  }

  function closeLightbox() {
    lightbox.classList.remove("active");
    lightbox.style.display = "none";
  }

  document.addEventListener("click", function (event) {
    const image = event.target.closest("#modalThumbnails img");

    if (!image) return;

    const container = document.getElementById("modalThumbnails");
    galleryImages = Array.from(
      container.querySelectorAll("img")
    );

    currentIndex = galleryImages.indexOf(image);
    showImage(currentIndex);
  });

  if (closeButton) {
    closeButton.addEventListener("click", closeLightbox);
  }

  if (prevButton) {
    prevButton.addEventListener("click", function () {
      showImage(currentIndex - 1);
    });
  }

  if (nextButton) {
    nextButton.addEventListener("click", function () {
      showImage(currentIndex + 1);
    });
  }

  lightbox.addEventListener("click", function (event) {
    if (event.target === lightbox) {
      closeLightbox();
    }
  });

  document.addEventListener("keydown", function (event) {
    if (!lightbox.classList.contains("active")) return;

    if (event.key === "Escape") closeLightbox();
    if (event.key === "ArrowLeft") showImage(currentIndex - 1);
    if (event.key === "ArrowRight") showImage(currentIndex + 1);
  });
})();



(function () {
  const leftImage = document.getElementById("headingProductLeft");
  const rightImage = document.getElementById("headingProductRight");

  if (!leftImage || !rightImage) return;

  let index = 2;
  let changeRight = true;
function assetPath(path) {
  try {
    return encodeURI(decodeURIComponent(path));
  } catch (error) {
    return encodeURI(path);
  }
}
  function changeOneImage() {
    const productList = window.products || [];

if (!productList.length) return;

const product = productList[index % productList.length];

    if (changeRight) {
      rightImage.src = assetPath(product.image);
      rightImage.alt = product.name;
    } else {
      leftImage.src = assetPath(product.image);
      leftImage.alt = product.name;
    }

    index++;
    changeRight = !changeRight;
  }

  setInterval(changeOneImage, 1000);
})();

(function () {
  const leftImage = document.getElementById("headingProductLeft");
  const rightImage = document.getElementById("headingProductRight");

  if (!leftImage || !rightImage) return;

  let index = 2;
  let changeRight = true;
function assetPath(path) {
  try {
    return encodeURI(decodeURIComponent(path));
  } catch (error) {
    return encodeURI(path);
  }
}
  function changeOneImage() {
    const productList = window.products || [];

if (!productList.length) return;

const product = productList[index % productList.length];

    if (changeRight) {
      rightImage.src = assetPath(product.image);
      rightImage.alt = product.name;
    } else {
      leftImage.src = assetPath(product.image);
      leftImage.alt = product.name;
    }

    index++;
    changeRight = !changeRight;
  }

  setInterval(changeOneImage, 1000);
})();

(function () {
  const leftImage = document.getElementById("headingProductLeft");
  const rightImage = document.getElementById("headingProductRight");
  const bottomArea = document.getElementById("productImagesBottom");

  if (leftImage && rightImage && bottomArea) {
    bottomArea.appendChild(leftImage);
    bottomArea.appendChild(rightImage);
  }
})();

(function () {
  const section = document.getElementById("products");
  if (!section) return;

  const showcase = section.querySelector(".product-heading-showcase");
  const intro = section.querySelector(".section-intro");
  const left = document.getElementById("headingProductLeft");
  const right = document.getElementById("headingProductRight");

  if (!showcase || !intro || !left || !right) return;

  const layout = document.createElement("div");
  layout.className = "product-feature-layout";

  const center = document.createElement("div");
  center.className = "product-feature-center";

  const heading = showcase.querySelector("h2");

  left.className = "product-feature-image";
  right.className = "product-feature-image";

  layout.appendChild(left);
  layout.appendChild(center);
  layout.appendChild(right);

  center.appendChild(heading);
  center.appendChild(intro);

  showcase.parentNode.insertBefore(layout, showcase);
  showcase.style.display = "none";

})();

document.addEventListener("DOMContentLoaded", function () {
  document.querySelectorAll('img[src*="product-"]').forEach(function (img) {
    function removeWhiteBackground() {
      if (!img.complete || !img.naturalWidth) return;

      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d", { willReadFrequently: true });

      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      ctx.drawImage(img, 0, 0);

      const imageData = ctx.getImageData(
        0, 0, canvas.width, canvas.height
      );
      const pixels = imageData.data;
      const width = canvas.width;
      const height = canvas.height;
      const visited = new Uint8Array(width * height);
      const queue = new Int32Array(width * height);
      let head = 0, tail = 0;

      function isBackground(i) {
        const p = i * 4;
        const r = pixels[p], g = pixels[p + 1], b = pixels[p + 2];
        return Math.min(r, g, b) > 225 &&
               Math.max(r, g, b) - Math.min(r, g, b) < 35;
      }

      function add(i) {
        if (!visited[i] && isBackground(i)) {
          visited[i] = 1;
          queue[tail++] = i;
        }
      }

      for (let x = 0; x < width; x++) {
        add(x);
        add((height - 1) * width + x);
      }

      for (let y = 0; y < height; y++) {
        add(y * width);
        add(y * width + width - 1);
      }

      while (head < tail) {
        const i = queue[head++];
        const x = i % width;
        const y = Math.floor(i / width);

        if (x > 0) add(i - 1);
        if (x < width - 1) add(i + 1);
        if (y > 0) add(i - width);
        if (y < height - 1) add(i + width);
      }

      for (let i = 0; i < visited.length; i++) {
        if (visited[i]) pixels[i * 4 + 3] = 0;
      }

      ctx.putImageData(imageData, 0, 0);
      img.src = canvas.toDataURL("image/png");
    }

    if (img.complete) removeWhiteBackground();
    else img.addEventListener("load", removeWhiteBackground, { once: true });
  });
});

document.addEventListener("DOMContentLoaded", function () {
  const grid = document.getElementById("productGrid");
  const searchInput = document.getElementById("productSearch");
  let activeCategory =
    new URLSearchParams(window.location.search).get("category");

  function applyProductFilters() {
    const cards = grid.querySelectorAll(".product-card");

    const searchText = searchInput
      ? searchInput.value.trim().toLowerCase()
      : "";

    cards.forEach(function (card) {
      const categoryMatch =
  activeCategory === null ||
  activeCategory === "all" ||
  card.dataset.category === activeCategory;

      const searchMatch =
        card.textContent.toLowerCase().includes(searchText);

      card.hidden = !(categoryMatch && searchMatch);
    });
  }

  document.addEventListener("click", function (event) {
    const target = event.target instanceof Element ? event.target : null;
    const button = target
      ? target.closest(".products-dropdown button[data-category]")
      : null;

    if (!button) return;

    activeCategory = button.dataset.category;

    if (!grid) {
      window.location.href =
        "products.html?category=" + encodeURIComponent(activeCategory);
      return;
    }

    if (searchInput) searchInput.value = "";

    applyProductFilters();

    document.getElementById("products").scrollIntoView({
      behavior: "smooth"
    });
  });

  if (!grid) return;

  if (searchInput) {
    searchInput.addEventListener("input", applyProductFilters);
  }

  // Hide products initially and apply filters after cards are created.
  const observer = new MutationObserver(applyProductFilters);
  observer.observe(grid, { childList: true });

  applyProductFilters();
});

document.addEventListener("DOMContentLoaded", function () {
  const phone = document.getElementById("enquiryPhone");

  if (!phone) return;

  phone.addEventListener("input", function () {
    this.value = this.value.replace(/\D/g, "").slice(0, 10);
  });
});
