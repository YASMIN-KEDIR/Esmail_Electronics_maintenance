// Load products
async function loadProducts() {
  const res = await fetch('http://localhost:5000/api/products');
  const products = await res.json();

  const container = document.getElementById('products');
  container.innerHTML = '';

  products.forEach(p => {
    const div = document.createElement('div');
    div.className = 'product';
    div.innerHTML = `
      <h3>${p.name}</h3>
      <p>Category: ${p.category || 'General'}</p>
      <p>Price: $${p.price}</p>
      <p>Stock: ${p.stock}</p>
      <input type="number" id="qty-${p.id}" min="1" max="${p.stock}" placeholder="Quantity" />
      <button onclick="buyProduct(${p.id})">Buy</button>
    `;
    container.appendChild(div);
  });
}

// Buy product
async function buyProduct(productId) {
  const qty = parseInt(document.getElementById(`qty-${productId}`).value);
  if (!qty) return alert('Enter quantity');

  const res = await fetch('http://localhost:5000/api/buy', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ productId, quantity: qty })
  });

  const result = await res.json();
  if (result.success) {
    alert(`Bought ${qty} item(s). Remaining stock: ${result.remainingStock}`);
    loadProducts();
  } else {
    alert(result.error);
  }
}

// Load repairs
async function loadRepairs() {
  const res = await fetch('http://localhost:5000/api/repairs');
  const repairs = await res.json();

  const container = document.getElementById('repairs');
  container.innerHTML = '';

  repairs.forEach(r => {
    const div = document.createElement('div');
    div.className = 'repair';
    div.innerHTML = `
      <h3>${r.customerName}</h3>
      <p>Device: ${r.device}</p>
      <p>Issue: ${r.issue}</p>
      <p>Service Type: ${r.serviceType}</p>
      <p>Status: ${r.status}</p>
    `;
    container.appendChild(div);
  });
}

// Submit repair
const form = document.getElementById('repairForm');
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const formData = new FormData(form);
  const data = Object.fromEntries(formData);

  const res = await fetch('http://localhost:5000/api/repairs', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });

  const result = await res.json();
  if (result.success) {
    alert('Repair request submitted!');
    form.reset();
    loadRepairs();
  } else {
    alert(result.error);
  }
});

// Initial load
loadProducts();
loadRepairs();
