
const productForm = document.getElementById("product-form");
const productsContainer = document.getElementById("products-container");

const productModal = document.getElementById("product-modal");

let products = [];
let categories = [];

// Load categories for the dropdown.
async function loadCategories() {
    try {
        categories = await apiRequest("/categories");

        const categoryOptions = categories.map(category => `
            <option value="${category.category_id}">
                ${escapeHTML(category.name)}
            </option>
        `).join("");

        document.getElementById("product-category").innerHTML =
            `<option value="">Select Category</option>${categoryOptions}`;

        document.getElementById("category-filter").innerHTML =
            `<option value="">All Categories</option>${categoryOptions}`;

    } catch (error) {
        console.error("Category loading failed:", error);
        showMessage(error.message, "error");
    }
}

// Load products from the database.
async function loadProducts(filters = {}) {
    productsContainer.innerHTML = `
        <div class="col-span-full text-center p-10">
            <span class="loading loading-spinner loading-lg text-success"></span>
            <p class="mt-3">Loading products...</p>
        </div>
    `;

    try {
        const params = new URLSearchParams({
            limit: "100",
            offset: "0"
        });

        if (filters.search) {
            params.set("search", filters.search);
        }

        if (filters.category_id) {
            params.set("category_id", filters.category_id);
        }

        if (
          filters.in_stock === "true" ||
           filters.in_stock === "false"
        ) {
      params.set("in_stock", filters.in_stock);
        }

        products = await apiRequest(`/products?${params}`);

        displayProducts(products);

    } catch (error) {
        console.error("Product loading failed:", error);

        productsContainer.innerHTML = `
            <div class="col-span-full alert alert-error">
                ${escapeHTML(error.message)}
            </div>
        `;
    }
}

// Display product cards.
function displayProducts(productList) {

    if (!productList.length) {
        productsContainer.innerHTML = `
            <div class="col-span-full text-center p-10">
                <h3 class="text-xl font-semibold">No products found</h3>
                <p class="text-base-content/60 mt-2">
                    Add a new product or change your filters.
                </p>
            </div>
        `;
        return;
    }

    productsContainer.innerHTML = productList.map(product => {

        const category = categories.find(
            item => item.category_id === product.category_id
        );

        const stockStatus = product.is_discontinued
            ? "Discontinued"
            : product.stock_quantity === 0
                ? "Out of Stock"
                : product.stock_quantity < 50
                    ? "Low Stock"
                    : "In Stock";

        const stockClass = product.is_discontinued || product.stock_quantity === 0
            ? "badge-error"
            : product.stock_quantity < 50
                ? "badge-warning"
                : "badge-success";

        const image = product.image_path
            ? `
                <img
                    src="${escapeHTML(getImageUrl(product.image_path))}"
                    alt="${escapeHTML(product.name)}"
                    class="product-image"
                    onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"
                >
                <div class="hidden product-image items-center justify-center bg-[#f0f3ec] text-sm font-medium text-[#879286]">
                    Image unavailable
                </div>
            `
            : `
                <div class="product-image flex items-center justify-center bg-[#f0f3ec] text-sm font-medium text-[#879286]">
                    Image coming soon
                </div>
            `;

        return `
            <article class="card product-card overflow-hidden">

                <figure class="overflow-hidden bg-[#f0f3ec]">
                    ${image}
                </figure>

                <div class="card-body gap-2 p-5">

                    <div class="flex items-start justify-between gap-3">
                    <h2 class="card-title min-h-12 text-base leading-6">
                        ${escapeHTML(product.name)}
                    </h2>
                    <span class="badge ${stockClass} badge-sm shrink-0">${stockStatus}</span>
                    </div>

                    <div class="flex items-center justify-between gap-2 text-xs text-[#738078]">
                        <span>${escapeHTML(category?.name || "Unknown category")}</span>
                        <span class="font-medium">SKU ${escapeHTML(product.sku)}</span>
                    </div>

                    <p class="mt-2 text-2xl font-extrabold tracking-tight text-[#23734d]">
                        Rs. ${Number(product.unit_price).toLocaleString("en-PK", {
                            minimumFractionDigits: 2
                        })}
                    </p>

                    <p class="text-sm text-[#738078]">
                        <span class="font-semibold text-[#35463a]">${product.stock_quantity}</span> units in stock
                    </p>

                    <div class="card-actions mt-3 grid grid-cols-2 border-t border-[#eef0ea] pt-4">

                        <button
                            class="btn btn-sm rounded-lg border-[#dfe8df] bg-[#f5f8f3] text-[#315d40] hover:bg-[#eaf3e9]"
                            onclick="editProduct(${product.product_id})"
                        >
                            Edit
                        </button>

                        <button
                            class="btn btn-sm rounded-lg border-[#f1dada] bg-white text-[#ab5750] hover:bg-[#fcf0ef]"
                            onclick="deleteProduct(${product.product_id})"
                        >
                            Delete
                        </button>

                    </div>

                </div>

            </article>
        `;

    }).join("");
}

// Open an empty product form.
function openProductForm() {
    productForm.reset();

    document.getElementById("product-id").value = "";
    document.getElementById("product-sku").disabled = false;
    document.getElementById("product-image").disabled = false;

    document.getElementById("form-title").textContent = "Add Product";
    document.getElementById("save-product-btn").textContent = "Save Product";

    productModal.showModal();
}

// Close the form.
function closeProductForm() {
    productModal.close();
}

// Edit an existing product.
function editProduct(productId) {

    const product = products.find(
        item => item.product_id === productId
    );

    if (!product) {
        showMessage("Product not found.", "error");
        return;
    }

    document.getElementById("product-id").value = product.product_id;
    document.getElementById("product-name").value = product.name;
    document.getElementById("product-sku").value = product.sku;
    document.getElementById("product-price").value = product.unit_price;
    document.getElementById("product-category").value = product.category_id;
    document.getElementById("product-supplier").value = product.supplier_id;
    document.getElementById("product-quantity").value = product.stock_quantity;
    document.getElementById("product-image").value = product.image_path || "";
    document.getElementById("product-discontinued").checked =
        product.is_discontinued;

    document.getElementById("product-attributes").value =
        JSON.stringify(product.attributes || {}, null, 2);

    // SKU and image_path are not included in the current ProductUpdate schema.
    document.getElementById("product-sku").disabled = true;
    document.getElementById("product-image").disabled = true;

    document.getElementById("form-title").textContent = "Edit Product";
    document.getElementById("save-product-btn").textContent = "Update Product";

    productModal.showModal();
}

// Create or update a product.
productForm.addEventListener("submit", async event => {

    event.preventDefault();

    const productId = document.getElementById("product-id").value;

    let attributes;

    try {
        attributes = JSON.parse(
            document.getElementById("product-attributes").value || "{}"
        );

        if (
            attributes === null ||
            Array.isArray(attributes) ||
            typeof attributes !== "object"
        ) {
            throw new Error("Attributes must be a JSON object.");
        }

    } catch (error) {
        showMessage(`Invalid attributes JSON: ${error.message}`, "error");
        return;
    }

    const productData = {
        name: document.getElementById("product-name").value.trim(),
        category_id: Number(document.getElementById("product-category").value),
        supplier_id: Number(document.getElementById("product-supplier").value),
        unit_price: Number(document.getElementById("product-price").value),
        stock_quantity: Number(document.getElementById("product-quantity").value),
        is_discontinued: document.getElementById("product-discontinued").checked,
        attributes: attributes
    };

    if (!productId) {
        productData.sku = document.getElementById("product-sku").value.trim();
        productData.image_path =
            document.getElementById("product-image").value.trim() || null;
    }

    const saveButton = document.getElementById("save-product-btn");
    saveButton.disabled = true;
    saveButton.textContent = "Saving...";

    try {

        if (productId) {

            await apiRequest(`/products/${productId}`, {
                method: "PATCH",
                body: JSON.stringify(productData)
            });

            showMessage("Product updated successfully!", "success");

        } else {

            await apiRequest("/products", {
                method: "POST",
                body: JSON.stringify(productData)
            });

            showMessage("Product created successfully!", "success");
        }

        productModal.close();
        productForm.reset();

        await loadProducts();

    } catch (error) {

        console.error("Product save failed:", error);
        showMessage(error.message, "error");

    } finally {

        saveButton.disabled = false;
        saveButton.textContent = "Save Product";

    }

});

// Delete a product.
async function deleteProduct(productId) {

    const confirmed = confirm(
        "Remove this product from the catalog? Existing order history will be preserved."
    );

    if (!confirmed) return;

    try {

        await apiRequest(`/products/${productId}`, {
            method: "DELETE"
        });

        showMessage("Product removed from the catalog.", "success");

        await loadProducts();

    } catch (error) {

        console.error("Product deletion failed:", error);
        showMessage(error.message, "error");

    }
}

// Search and filter.
document.getElementById("search-btn").addEventListener("click", () => {

    loadProducts({
        search: document.getElementById("search-input").value.trim(),
        category_id: document.getElementById("category-filter").value,
        in_stock: document.getElementById("stock-filter").value
    });

});

// Load data when the page opens.
async function initializeProductsPage() {
    await loadCategories();
    await loadProducts();
}

initializeProductsPage();
