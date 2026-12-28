# Shanthi Engineering Works Website

Static website entry points are `index.html`, `product.html`, `login.html`, and `admin.html`. `product.html` loads the Supabase product selected by its `id` query parameter. Serve this folder through a local HTTP server or static hosting; module scripts may not work when opening the pages directly with `file://`.

## Project layout

- `assets/css/` ? page stylesheets.
- `assets/js/` ? site, product/enquiry modules, login, and admin scripts.
- `assets/images/` ? local website images.
- `assets/documents/` ? local documents.
- Font Awesome and Supabase/EmailJS libraries are loaded from their existing CDNs.

The preview snapshot and update ZIP are retained separately and are not used by the root pages.
