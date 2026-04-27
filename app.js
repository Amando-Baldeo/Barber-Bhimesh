let customers = JSON.parse(localStorage.getItem("customers")) || [];
let products = JSON.parse(localStorage.getItem("products")) || [];
let productPricing = JSON.parse(localStorage.getItem("productPricing")) || []; // ✅ new array

const formatter = new Intl.NumberFormat("en-MU", {
  style: "currency",
  currency: "MUR"
});

// Helper: Get today's date in YYYY-MM-DD format
function getTodayDate() {
  return new Date().toISOString().split('T')[0];
}

// Initial Setup: Set default filter to today
document.getElementById('dateFilter').value = getTodayDate();

// ------------------ PRODUCTS ------------------
function addProduct() {
  const name = document.getElementById("name").value.trim();
  const quantity = parseInt(document.getElementById("quantity").value);
  if (!name || isNaN(quantity)) {
    return alert("Please fill all product fields correctly");
  }

  products.push({ id: Date.now(), name, quantity });
  saveAndRender();
  
  document.getElementById("name").value = "";
  document.getElementById("quantity").value = "";
}

function renderProducts() {
  const list = document.getElementById("productList");
  list.replaceChildren();

  products.forEach((p) => {
    const li = document.createElement("li");
    li.innerHTML = `
      <span>${p.name} — Quantity: ${p.quantity}</span>
      <div>
        <button class="delete-btn" onclick="deleteItem('products', ${p.id})">❌</button>
      </div>
    `;
    list.appendChild(li);
  });
}

// ------------------ PRODUCT PRICING ------------------
function addProductPricing() {
  const name = document.getElementById("productName").value.trim();
  const buyPrice = parseFloat(document.getElementById("buyPrice").value);
  const sellPrice = parseFloat(document.getElementById("sellPrice").value);

  if (!name || isNaN(buyPrice) || isNaN(sellPrice)) {
    return alert("Please fill all product pricing fields correctly");
  }

  const profit = sellPrice - buyPrice;

  productPricing.push({
    id: Date.now(),
    name,
    buyPrice,
    sellPrice,
    profit
  });

  saveAndRenderProductPricing();

  document.getElementById("productName").value = "";
  document.getElementById("buyPrice").value = "";
  document.getElementById("sellPrice").value = "";
}

function renderProductPricing() {
  const list = document.getElementById("productPricingList");
  list.replaceChildren();

  let totalProfit = 0;

  productPricing.forEach(p => {
    totalProfit += p.profit;
    const li = document.createElement("li");
    li.innerHTML = `
      <span>${p.name} — Buy: ${formatter.format(p.buyPrice)} | Sell: ${formatter.format(p.sellPrice)} | Profit: ${formatter.format(p.profit)}</span>
      <div>
        <button class="delete-btn" onclick="deleteProductPricing(${p.id})">❌</button>
      </div>
    `;
    list.appendChild(li);
  });

  document.querySelector(".total-profit").textContent = `Total Profit: ${formatter.format(totalProfit)}`;
}

function deleteProductPricing(id) {
  productPricing = productPricing.filter(p => p.id !== id);
  saveAndRenderProductPricing();
}

function clearProductPricing() {
  if (confirm("Delete all product pricing data?")) {
    productPricing = [];
    saveAndRenderProductPricing();
  }
}

function saveAndRenderProductPricing() {
  localStorage.setItem("productPricing", JSON.stringify(productPricing));
  renderProductPricing();
}

// ✅ REPORT GENERATOR FOR PRODUCT PRICING
function downloadProductReport() {
  if (productPricing.length === 0) {
    return alert("No product pricing data to download.");
  }

  let reportContent = `PRODUCT PRICING REPORT\n\n`;

  let totalProfit = 0;
  productPricing.forEach(p => {
    reportContent += `${p.name} | Buy: ${formatter.format(p.buyPrice)} | Sell: ${formatter.format(p.sellPrice)} | Profit: ${formatter.format(p.profit)}\n`;
    totalProfit += p.profit;
  });

  reportContent += `\nTOTAL PROFIT: ${formatter.format(totalProfit)}\n`;

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  doc.setFont("courier", "normal");
  doc.setFontSize(12);
  doc.text(reportContent, 10, 20);

  doc.save(`Product_Pricing_Report.pdf`);
}

// ------------------ CUSTOMERS & SALES ------------------
function addCustomer() {
  const name = document.getElementById("customerName").value.trim();
  const service = document.getElementById("service").value;
  const price = parseFloat(document.getElementById("price").value);
  const phone = document.getElementById("phone").value.trim();
  const chosenDate = document.getElementById("dateFilter").value;

  if (!name || !service || isNaN(price) || !phone) {
    return alert("Please fill all customer fields correctly");
  }

  customers.unshift({
    id: Date.now(),
    name,
    service,
    price,
    phone,
    date: chosenDate || getTodayDate(),
    timestamp: new Date().toLocaleDateString("en-GB") + " " +
               new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })
  });

  saveAndRender();
  document.getElementById("customerName").value = "";
  document.getElementById("price").value = "";
  document.getElementById("phone").value = "";
}

function renderCustomers() {
  const list = document.getElementById("customerList");
  const filter = document.getElementById("dateFilter").value;
  list.replaceChildren();

  let total = 0;
  const filtered = customers.filter(c => !filter || c.date === filter);

  filtered.forEach((c) => {
    total += c.price;
    const li = document.createElement("li");
    li.innerHTML = `
      <span>${c.name} — ${c.service} (${formatter.format(c.price)}) — 📞 ${c.phone}</span>
      <div>
        <button class="delete-btn" onclick="deleteItem('customers', ${c.id})">❌</button>
        <button class="print-btn" onclick="printCustomerReceipt(${c.id})">🖨️</button>
      </div>
    `;
    list.appendChild(li);
  });

  document.querySelector(".total-sales").textContent = `Total Sales: ${formatter.format(total)}`;
  document.querySelector(".customer-count").textContent = `Number of Customers: ${filtered.length}`;
}

// ------------------ DOWNLOAD REPORTS ------------------
function downloadInventoryReport() {
  if (products.length === 0) {
    return alert("No inventory data to download.");
  }

  let reportContent = `INVENTORY REPORT\n\n`;

  products.forEach(p => {
    reportContent += `${p.name} | Qty: ${p.quantity}\n`;
  });

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  doc.setFont("courier", "normal");
  doc.setFontSize(12);
  doc.text(reportContent, 10, 20);

  doc.save(`Inventory_Report.pdf`);
}

function downloadSalesReport() {
  const filter = document.getElementById("dateFilter").value;
  const filteredSales = customers.filter(c => !filter || c.date === filter);

  if (filteredSales.length === 0) {
    return alert("No sales data to download for this date.");
  }

  let total = 0;
  let reportContent = `SALES REPORT - ${filter || "ALL TIME"}\n\n`;

  filteredSales.forEach(c => {
    reportContent += `${c.name} | ${c.phone} | ${c.service} | ${formatter.format(c.price)}\n`;
    total += c.price;
  });

  reportContent += `\nTOTAL: ${formatter.format(total)}\n`;
  reportContent += `Number of Customers: ${filteredSales.length}\n`;

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  doc.setFont("courier", "normal");
  doc.setFontSize(12);
  doc.text(reportContent, 10, 20);

  doc.save(`Salon_Report_${filter || "Full"}.pdf`);
}

// ------------------ RECEIPT ------------------
function printCustomerReceipt(id) {
  const customer = customers.find(c => c.id === id);
  if (!customer) return alert("Customer not found.");

  const shopName = document.querySelector('h1').textContent;

  const receiptHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Receipt</title>
      <style>
        body {
          font-family: 'Courier New', Courier, monospace;
          font-size: 14px;
          color: #000;
          background: #fff;
        }
        .receipt-container {
          max-width: 300px;
          margin: auto;
          padding: 20px;
          text-align: center;
        }
        .shop-logo {
          width: 80px;
          height: 80px;
          object-fit: cover;
          margin-bottom: 10px;
        }
        .shop-name {
          font-size: 18px;
          font-weight: bold;
          margin-bottom: 5px;
          text-transform: uppercase;
        }
        .divider {
          border-top: 1px dashed #000;
          margin: 10px 0;
        }
        .details { text-align: left; }
        .details p { margin: 4px 0; }
        .total {
          font-size: 18px;
          font-weight: bold;
          margin-top: 15px;
          text-align: right;
        }
        .footer {
          margin-top: 20px;
          font-size: 12px;
          text-align: center;
        }
      </style>
    </head>
    <body>
      <div class="receipt-container">
        <img src="logo1.jpeg" alt="Salon Logo" class="shop-logo" />
        <div class="shop-name">${shopName}</div>
        <p>${customer.timestamp}</p>
        <div class="divider"></div>
        <div class="details">
          <p><strong>Customer:</strong> ${customer.name}</p>
          <p><strong>Phone:</strong> ${customer.phone}</p>
          <p><strong>Service:</strong> ${customer.service}</p>
        </div>
        <div class="divider"></div>
        <p class="total">Total: ${formatter.format(customer.price)}</p>
        <div class="divider"></div>
        <p class="footer">Thank you for your business!</p>
      </div>
    </body>
    </html>
  `;

  const printWindow = window.open('', '', 'height=600,width=400');
  printWindow.document.open();
  printWindow.document.write(receiptHtml);
  printWindow.document.close();

  // ✅ Delay print until content is ready
  printWindow.onload = function() {
    printWindow.print();
  };
}


// --- SHARED FUNCTIONS ---
function deleteItem(type, id) {
  if (type === 'products') {
    products = products.filter(p => p.id !== id);
  } else {
    customers = customers.filter(c => c.id !== id);
  }
  saveAndRender();
}

function saveAndRender() {
  localStorage.setItem("products", JSON.stringify(products));
  localStorage.setItem("customers", JSON.stringify(customers));
  // This calls the specific render functions, so they should remain isolated
  renderProducts();
  renderCustomers();
}

function clearProducts() { if(confirm("Delete all products?")) { products = []; saveAndRender(); } }
function clearCustomers() { if(confirm("Delete all sales?")) { customers = []; saveAndRender(); } }

// Run on page load
renderProducts();
renderCustomers();