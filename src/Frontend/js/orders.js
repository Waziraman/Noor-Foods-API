
const ordersContainer = document.getElementById("orders-container");
const orderForm = document.getElementById("order-form");

const orderModal = document.getElementById("order-modal");

const orderStatuses = [
    "pending",
    "confirmed",
    "out_for_delivery",
    "delivered",
    "cancelled"
];

let availableProducts = [];

// Load orders from the database.
async function loadOrders() {

    ordersContainer.innerHTML = `
        <tr>
            <td colspan="6">Loading orders...</td>
        </tr>
    `;

    try {

        const orders = await apiRequest("/orders?limit=100&offset=0");

        if (!orders.length) {
            ordersContainer.innerHTML = `
                <tr>
                    <td colspan="6">No orders found.</td>
                </tr>
            `;
            return;
        }

        ordersContainer.innerHTML = orders.map(order => `

            <tr>

                <td>
                    <span class="font-bold text-[#315d40]">#${order.order_id}</span>
                </td>

                <td class="font-semibold text-[#35463a]">${escapeHTML(order.customer_name)}</td>

                <td>
                    <span class="badge ${
                        order.status === "delivered" ? "badge-success" :
                        order.status === "cancelled" ? "badge-error" :
                        order.status === "out_for_delivery" ? "badge-info" :
                        "badge-warning"
                    } badge-sm whitespace-nowrap">
                        ${escapeHTML(order.status.replaceAll("_", " "))}
                    </span>
                </td>

                <td>
                    <span class="font-semibold text-[#35463a]">Rs. ${Number(order.delivery_fee).toLocaleString("en-PK", { minimumFractionDigits: 2 })}</span>
                </td>

                <td class="text-sm text-[#738078]">
                    ${new Date(order.ordered_at).toLocaleString()}
                </td>

                <td>
                    <div class="flex min-w-[19rem] flex-wrap items-center gap-2">

                    <button
                        class="btn btn-xs rounded-lg border-[#dfe8df] bg-white text-[#315d40] hover:bg-[#eaf3e9]"
                        onclick="viewOrder(${order.order_id})"
                    >
                        Details
                    </button>

                    <select
                        class="select select-bordered select-xs w-36 rounded-lg"
                        id="status-${order.order_id}"
                    >
                        ${orderStatuses.map(status => `
                            <option
                                value="${status}"
                                ${status === order.status ? "selected" : ""}
                            >
                                ${status}
                            </option>
                        `).join("")}
                    </select>

                    <button
                        class="btn btn-xs rounded-lg btn-success"
                        onclick="updateOrderStatus(${order.order_id})"
                    >
                        Update
                    </button>

                    </div>
                </td>

            </tr>

        `).join("");

    } catch (error) {

        console.error("Order loading failed:", error);

        ordersContainer.innerHTML = `
            <tr>
                <td colspan="6" class="text-error">
                    ${escapeHTML(error.message)}
                </td>
            </tr>
        `;

    }

}

// Load products for the order form.
async function loadAvailableProducts() {

    availableProducts = await apiRequest("/products?limit=100&offset=0");

    availableProducts = availableProducts.filter(product =>
        !product.is_discontinued && product.stock_quantity > 0
    );

}

// Generate a product selection dropdown.
function createProductOptions() {

    return `
        <option value="">Select Product</option>

        ${availableProducts.map(product => `
            <option value="${product.product_id}">
                ${escapeHTML(product.name)}
                (Stock: ${product.stock_quantity})
            </option>
        `).join("")}
    `;

}

// Add a product selection row.
function addOrderItem() {

    const container = document.getElementById("order-items-container");

    const row = document.createElement("div");

    row.className = "order-item grid grid-cols-1 items-center gap-3 rounded-xl border border-[#e7e9e2] bg-white p-3 md:grid-cols-5";

    row.innerHTML = `

        <div class="md:col-span-3">

            <select class="select select-bordered w-full rounded-xl product-select" required>
                ${createProductOptions()}
            </select>

        </div>

        <div class="md:col-span-1">

            <input
                type="number"
                class="input input-bordered w-full rounded-xl quantity-input"
                min="1"
                max="50"
                value="1"
                required
            >

        </div>

        <div class="md:col-span-1">

            <button
                type="button"
                class="btn btn-sm w-full rounded-xl border-[#f1dada] bg-white text-[#ab5750] hover:bg-[#fcf0ef]"
                onclick="this.closest('.order-item').remove()"
            >
                Remove
            </button>

        </div>

    `;

    container.appendChild(row);

}

// Open order form.
async function openOrderForm() {

    try {

        await loadAvailableProducts();

        if (!availableProducts.length) {
            showMessage("No products are currently available for ordering.", "error");
            return;
        }

        orderForm.reset();

        document.getElementById("order-items-container").innerHTML = "";

        addOrderItem();

        orderModal.showModal();

    } catch (error) {

        showMessage(error.message, "error");

    }

}

// Close order form.
function closeOrderForm() {
    orderModal.close();
}

// Create a new order.
orderForm.addEventListener("submit", async event => {

    event.preventDefault();

    const customerId = Number(
        document.getElementById("customer-id").value
    );

    const rows = document.querySelectorAll(".order-item");

    const items = [];

    for (const row of rows) {

        const productId = Number(
            row.querySelector(".product-select").value
        );

        const quantity = Number(
            row.querySelector(".quantity-input").value
        );

        if (!productId || !quantity || quantity < 1 || quantity > 50) {
            showMessage("Please select valid products and quantities.", "error");
            return;
        }

        const product = availableProducts.find(
            item => item.product_id === productId
        );

        if (!product || quantity > product.stock_quantity) {
            showMessage("Requested quantity exceeds available stock.", "error");
            return;
        }

        items.push({
            product_id: productId,
            quantity: quantity
        });

    }

    if (!items.length) {
        showMessage("Please add at least one product.", "error");
        return;
    }

    const button = document.getElementById("place-order-btn");

    button.disabled = true;
    button.textContent = "Placing Order...";

    try {

        await apiRequest(`/customers/${customerId}/orders`, {
            method: "POST",
            body: JSON.stringify({ items })
        });

        orderModal.close();

        showMessage("Order placed successfully!", "success");

        await loadOrders();

    } catch (error) {

        console.error("Order creation failed:", error);

        showMessage(error.message, "error");

    } finally {

        button.disabled = false;
        button.textContent = "Place Order";

    }

});

// View order details.
async function viewOrder(orderId) {

    try {

        const order = await apiRequest(`/orders/${orderId}`);

        const container = document.getElementById("order-details-container");

        const itemRows = order.items.map(item => `

            <tr>

                <td>${escapeHTML(item.product_name)}</td>

                <td>${item.quantity}</td>

                <td>Rs. ${Number(item.unit_price).toFixed(2)}</td>

                <td>Rs. ${Number(item.line_total).toFixed(2)}</td>

            </tr>

        `).join("");

        container.innerHTML = `

            <div class="space-y-2 mb-5">

                <p><strong>Order ID:</strong> ${order.order_id}</p>

                <p><strong>Customer:</strong> ${escapeHTML(order.customer_name)}</p>

                <p><strong>Status:</strong> ${escapeHTML(order.status)}</p>

                <p><strong>Order Date:</strong>
                    ${new Date(order.ordered_at).toLocaleString()}
                </p>

            </div>

            <div class="overflow-x-auto">

                <table class="table table-zebra">

                    <thead>
                        <tr>
                            <th>Product</th>
                            <th>Qty</th>
                            <th>Unit Price</th>
                            <th>Total</th>
                        </tr>
                    </thead>

                    <tbody>
                        ${itemRows}
                    </tbody>

                </table>

            </div>

            <div class="mt-5 space-y-2 text-right">

                <p>
                    Items Total:
                    <strong>
                        Rs. ${Number(order.items_total).toFixed(2)}
                    </strong>
                </p>

                <p>
                    Delivery Fee:
                    <strong>
                        Rs. ${Number(order.delivery_fee).toFixed(2)}
                    </strong>
                </p>

                <p class="text-xl text-success font-bold">
                    Grand Total:
                    Rs. ${(
                        Number(order.items_total) +
                        Number(order.delivery_fee)
                    ).toFixed(2)}
                </p>

            </div>

        `;

        document.getElementById("order-details-modal").showModal();

    } catch (error) {

        console.error("Order details failed:", error);

        showMessage(error.message, "error");

    }

}

// Update order status.
async function updateOrderStatus(orderId) {

    const newStatus = document.getElementById(
        `status-${orderId}`
    ).value;

    try {

        await apiRequest(`/orders/${orderId}`, {
            method: "PATCH",
            body: JSON.stringify({
                status: newStatus
            })
        });

        showMessage("Order status updated successfully!", "success");

        await loadOrders();

    } catch (error) {

        console.error("Order status update failed:", error);

        showMessage(error.message, "error");

    }

}

// Initialize the page.
loadOrders();
