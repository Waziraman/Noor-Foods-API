
const categoriesContainer = document.getElementById("categories-container");

async function loadCategories() {

    categoriesContainer.innerHTML = `
        <tr>
            <td colspan="2">Loading categories...</td>
        </tr>
    `;

    try {

        const categories = await apiRequest("/categories");

        if (!categories.length) {
            categoriesContainer.innerHTML = `
                <tr>
                    <td colspan="2">No categories found.</td>
                </tr>
            `;
            return;
        }

        categoriesContainer.innerHTML = categories.map(category => `
            <tr>
                <td><span class="badge badge-ghost font-mono text-xs">CAT-${String(category.category_id).padStart(3, "0")}</span></td>
                <td class="font-semibold text-[#35463a]">
                    ${escapeHTML(category.name)}
                </td>
            </tr>
        `).join("");

    } catch (error) {

        console.error("Category loading failed:", error);

        categoriesContainer.innerHTML = `
            <tr>
                <td colspan="2" class="text-error">
                    ${escapeHTML(error.message)}
                </td>
            </tr>
        `;

    }

}

loadCategories();
