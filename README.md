# Shanthi Engineering Works Website

The main website is split across `index.html` (Home), `about.html` (About Us), `products.html` (Products and Applications), and `contact.html` (Contact and Enquiry). These pages share the same header and footer. `products.html` loads its catalog from Supabase, and `product.html` loads the selected product using its `id` query parameter. `login.html` and `admin.html` provide the existing admin entry points. Serve this folder through a local HTTP server or static hosting; module scripts may not work when opening the pages directly with `file://`.

## Project layout

- `assets/css/` ? page stylesheets.
- `assets/js/` ? site, product/enquiry modules, login, and admin scripts.
- `assets/images/` ? local website images.
- `assets/documents/` ? local documents.
- Font Awesome and Supabase/EmailJS libraries are loaded from their existing CDNs.

The preview snapshot and update ZIP are retained separately and are not used by the root pages.
