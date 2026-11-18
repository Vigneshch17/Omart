(() => {
  const form = document.querySelector('#buyerOrderForm');
  const backdrop = document.querySelector('#paymentBackdrop');
  const paymentLink = document.querySelector('#upiPayLink');
  const message = document.querySelector('#buyerOrderMessage');
  const submitButton = document.querySelector('#submitBuyerOrder');
  if (!form || !backdrop || !paymentLink) return;

  document.querySelector('#cartBtn')?.addEventListener('click', () => {
    delete backdrop.dataset.orderId;
    form.reset();
    form.querySelectorAll('input,button').forEach(control => { control.disabled = false; });
    submitButton.textContent = 'Save details & continue';
    message.textContent = 'Save your details to record this order before opening UPI.';
    document.querySelectorAll('#billItems button').forEach(button => { button.disabled = false; });
  });

  paymentLink.addEventListener('click', event => {
    if (!backdrop.dataset.orderId) {
      event.preventDefault();
      message.textContent = 'Save your name and phone number first so the order appears in admin.';
      document.querySelector('#orderBuyerName').focus();
    }
  });

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    let cart;
    try { cart = JSON.parse(localStorage.getItem('omart-cart-v1') || '[]'); }
    catch { cart = []; }
    if (!Array.isArray(cart) || !cart.length) {
      message.textContent = 'Your cart is empty. Add products and try again.';
      return;
    }

    submitButton.disabled = true;
    submitButton.textContent = 'Saving order…';
    message.textContent = '';
    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: document.querySelector('#orderBuyerName').value,
          phone: document.querySelector('#orderBuyerPhone').value,
          items: cart.map(item => ({ id: Number(item.id), quantity: Number(item.quantity) }))
        })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not save your order.');
      backdrop.dataset.orderId = result.orderId;
      message.textContent = `Order #${result.orderId} saved. Payment is still unverified; complete the UPI payment and contact OMart to confirm it.`;
      form.querySelectorAll('input').forEach(input => { input.disabled = true; });
      submitButton.textContent = 'Order saved';
      document.querySelectorAll('#billItems button').forEach(button => { button.disabled = true; });
    } catch (error) {
      message.textContent = error.message;
      submitButton.disabled = false;
      submitButton.textContent = 'Save details & continue';
    }
  });
})();
