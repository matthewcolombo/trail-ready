const equipmentCatalog = [
  { id: 'daypacks', label: 'Daypacks', dailyRateCents: 1000 },
  { id: 'poles', label: 'Trekking pole pairs', dailyRateCents: 500 },
  { id: 'jackets', label: 'Rain jackets', dailyRateCents: 800 }
];

function calculateOrder(days, quantities) {
  if (!Number.isInteger(days) || days < 1 || days > 14) {
    throw new Error('Enter rental days as a whole number from 1 to 14.');
  }
  let itemCount = 0;
  let subtotalCents = 0;
  const items = [];
  for (const item of equipmentCatalog) {
    const quantity = quantities[item.id];
    if (!Number.isInteger(quantity) || quantity < 0 || quantity > 20) {
      throw new Error('Enter each equipment quantity as a whole number from 0 to 20.');
    }
    const lineTotalCents = quantity * item.dailyRateCents * days;
    itemCount += quantity;
    subtotalCents += lineTotalCents;
    if (quantity > 0) items.push({ ...item, quantity, lineTotalCents });
  }
  const discountCents = subtotalCents > 10000 ? Math.round(subtotalCents * 0.10) : 0;
  return { days, items, itemCount, subtotalCents, discountCents, totalCents: subtotalCents - discountCents };
}

if (typeof document !== 'undefined') {
  const form = document.querySelector('#order-form');
  const summary = document.querySelector('#order-summary');
  const daysField = document.querySelector('#days');
  const quantityFields = equipmentCatalog.map(item => document.getElementById(item.id));
  const estimateFields = [daysField, ...quantityFields];
  const calculationStatus = document.querySelector('#order-calculation-status');
  const formStatus = document.querySelector('#order-form-status');
  const itemsList = document.querySelector('#order-items');
  const money = cents => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100);

  function clearSummary() {
    itemsList.replaceChildren();
    document.querySelector('#order-duration').textContent = '';
    document.querySelector('#order-count').textContent = '0';
    for (const id of ['order-subtotal', 'order-discount']) document.getElementById(id).textContent = '—';
    document.querySelector('#order-total').value = 'Not calculated';
    summary.classList.remove('is-updated');
  }

  function updateSummary(animate = false) {
    formStatus.textContent = '';
    if (estimateFields.some(field => !field.checkValidity())) {
      clearSummary();
      calculationStatus.textContent = 'Use 1–14 whole rental days and 0–20 whole items per equipment type.';
      return null;
    }
    const quantities = Object.fromEntries(equipmentCatalog.map(item => [item.id, document.getElementById(item.id).valueAsNumber]));
    const order = calculateOrder(daysField.valueAsNumber, quantities);
    itemsList.replaceChildren();
    for (const item of order.items) {
      const line = document.createElement('li');
      line.textContent = `${item.label}: ${item.quantity} × ${money(item.dailyRateCents)} per day × ${order.days} ${order.days === 1 ? 'day' : 'days'} = ${money(item.lineTotalCents)}`;
      itemsList.append(line);
    }
    document.querySelector('#order-duration').textContent = `Rental duration: ${order.days} ${order.days === 1 ? 'day' : 'days'}. Pole quantities count pairs.`;
    document.querySelector('#order-count').textContent = String(order.itemCount);
    document.querySelector('#order-subtotal').textContent = money(order.subtotalCents);
    document.querySelector('#order-discount').textContent = money(order.discountCents);
    document.querySelector('#order-total').value = money(order.totalCents);
    calculationStatus.textContent = order.itemCount === 0
      ? 'Choose at least one piece of equipment.'
      : order.discountCents > 0
        ? `10% discount applied. Total for ${order.itemCount} equipment items: ${money(order.totalCents)}.`
        : `Total for ${order.itemCount} equipment items: ${money(order.totalCents)}. A 10% discount applies above $100.`;
    if (animate) {
      summary.classList.remove('is-updated');
      void summary.offsetWidth;
      summary.classList.add('is-updated');
    }
    return order;
  }

  document.querySelector('#calculate-order').addEventListener('click', () => {
    for (const field of estimateFields) {
      if (!field.reportValidity()) { updateSummary(); return; }
    }
    updateSummary(true);
  });
  for (const field of estimateFields) {
    field.addEventListener('input', () => updateSummary());
    field.addEventListener('change', () => updateSummary());
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    const order = updateSummary(true);
    if (!order || order.itemCount === 0) {
      formStatus.textContent = 'Select at least one piece of equipment before checking your practice order.';
      return;
    }
    formStatus.textContent = `Your practice order is complete. Estimated total: ${money(order.totalCents)}. No order was placed and no information was sent or saved.`;
  });
  form.addEventListener('input', () => { formStatus.textContent = ''; });
  form.addEventListener('reset', () => {
    clearSummary();
    calculationStatus.textContent = 'Form cleared.';
    formStatus.textContent = '';
    setTimeout(() => updateSummary(), 0);
  });
  updateSummary();
  document.querySelector('#calculate-order').disabled = false;
  document.querySelector('#check-order').disabled = false;
}
