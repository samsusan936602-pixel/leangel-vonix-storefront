# Catalog sourcing gate

The storefront currently uses 100 synthetic demo SKUs and generated product photography. No supplier product, trademark, review, or commercial availability is implied.

Before importing a real catalog:

1. Replace the example source with an origin whose terms or written permission explicitly allow commercial reuse of product data and images.
2. Record the exact license URL, attribution requirement, and permission date. Public accessibility and `robots.txt` permission do not grant copyright permission.
3. Run `node scripts/catalog-import.mjs config/catalog-sources.json`.
4. Review every entry in `license-audit.json`; manually inspect image resolution, watermarks, trademarks, model releases, and product accuracy.
5. Reject—not crop, retouch, or obscure—any watermarked asset.
6. Map only approved entries into the site catalog and retain the source audit for the life of the listing.

The importer deliberately fails closed when commercial reuse is not confirmed. The provided example domain is non-operational and exists only to document the required configuration shape.
