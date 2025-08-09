class InvoiceCalculator {
  constructor() {
    this.products = [];
    this.productCounter = 0;
    this.init();
  }

  init() {
    this.setupEventListeners();
    this.setCurrentDate();
    this.addInitialProduct();
    this.updatePreview();
  }

  setupEventListeners() {
    // Boutons principaux
    document.getElementById('add-product').addEventListener('click', () => this.addProduct());
    document.getElementById('generate-pdf').addEventListener('click', () => this.generatePDF());
    document.getElementById('print-invoice').addEventListener('click', () => this.printInvoice());
    document.getElementById('reset-form').addEventListener('click', () => this.resetForm());

    // Écouter les changements dans les champs du formulaire
    document.addEventListener('input', (e) => {
      if (e.target.closest('.invoice-form')) {
        this.updateCalculations();
        this.updatePreview();
      }
    });
  }

  setCurrentDate() {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('invoice-date').value = today;
  }

  addProduct() {
    this.productCounter++;
    const productRow = this.createProductRow(this.productCounter);
    document.getElementById('products-list').appendChild(productRow);
    this.updateCalculations();
  }

  addInitialProduct() {
    this.addProduct();
  }

  createProductRow(id) {
    const row = document.createElement('div');
    row.className = 'product-row';
    row.dataset.productId = id;
    
    row.innerHTML = `
      <input type="text" placeholder="Plâtre traditionnel, Enduit, etc." class="product-name" />
      <input type="number" min="0" step="0.01" placeholder="0" class="product-quantity" />
      <input type="number" min="0" step="0.01" placeholder="0.00" class="product-price" />
      <select class="product-tva">
        <option value="20">20%</option>
        <option value="0">0%</option>
      </select>
      <span class="product-total">0.00 DH</span>
      <button type="button" class="btn-remove" onclick="invoiceCalc.removeProduct(${id})">🗑️</button>
    `;

    // Ajouter les écouteurs d'événements pour ce produit
    const inputs = row.querySelectorAll('input, select');
    inputs.forEach(input => {
      input.addEventListener('input', () => {
        this.updateProductTotal(row);
        this.updateCalculations();
        this.updatePreview();
      });
    });

    return row;
  }

  removeProduct(id) {
    const row = document.querySelector(`[data-product-id="${id}"]`);
    if (row) {
      row.remove();
      this.updateCalculations();
      this.updatePreview();
    }
  }

  updateProductTotal(row) {
    const quantity = parseFloat(row.querySelector('.product-quantity').value) || 0;
    const price = parseFloat(row.querySelector('.product-price').value) || 0;
    const total = quantity * price;
    
    row.querySelector('.product-total').textContent = `${total.toFixed(2)} DH`;
  }

  updateCalculations() {
    let totalHT = 0;
    let totalTVA20 = 0;
    let totalTVA0 = 0;

    const productRows = document.querySelectorAll('.product-row');
    
    productRows.forEach(row => {
      const quantity = parseFloat(row.querySelector('.product-quantity').value) || 0;
      const price = parseFloat(row.querySelector('.product-price').value) || 0;
      const tvaRate = parseFloat(row.querySelector('.product-tva').value) || 0;
      
      const subtotal = quantity * price;
      totalHT += subtotal;
      
      if (tvaRate === 20) {
        totalTVA20 += subtotal * 0.20;
      } else {
        totalTVA0 += subtotal * 0.00;
      }
      
      this.updateProductTotal(row);
    });

    const totalTTC = totalHT + totalTVA20 + totalTVA0;

    // Mettre à jour l'affichage
    document.getElementById('total-ht').textContent = `${totalHT.toFixed(2)} DH`;
    document.getElementById('total-tva-20').textContent = `${totalTVA20.toFixed(2)} DH`;
    document.getElementById('total-tva-0').textContent = `${totalTVA0.toFixed(2)} DH`;
    document.getElementById('total-ttc').textContent = `${totalTTC.toFixed(2)} DH`;
  }

  updatePreview() {
    const previewContent = document.getElementById('preview-content');
    
    // Récupérer les données du formulaire
    const invoiceNumber = document.getElementById('invoice-number').value || 'FAC-001';
    const invoiceDate = document.getElementById('invoice-date').value || new Date().toISOString().split('T')[0];
    const clientName = document.getElementById('client-name').value || 'Client';
    const clientAddress = document.getElementById('client-address').value || '';
    const clientPhone = document.getElementById('client-phone').value || '';

    // Récupérer les produits
    const productRows = document.querySelectorAll('.product-row');
    let productsHTML = '';
    let totalHT = 0;
    let totalTVA20 = 0;
    let totalTVA0 = 0;

    productRows.forEach(row => {
      const name = row.querySelector('.product-name').value || 'Article';
      const quantity = parseFloat(row.querySelector('.product-quantity').value) || 0;
      const price = parseFloat(row.querySelector('.product-price').value) || 0;
      const tvaRate = parseFloat(row.querySelector('.product-tva').value) || 0;
      const subtotal = quantity * price;
      
      totalHT += subtotal;
      
      if (tvaRate === 20) {
        totalTVA20 += subtotal * 0.20;
      }

      productsHTML += `
        <tr>
          <td>${name}</td>
          <td>${quantity}</td>
          <td>${price.toFixed(2)} DH</td>
          <td>${tvaRate}%</td>
          <td>${subtotal.toFixed(2)} DH</td>
        </tr>
      `;
    });

    const totalTTC = totalHT + totalTVA20 + totalTVA0;

    // Générer l'aperçu
    previewContent.innerHTML = `
      <div class="invoice-document">
        <div class="invoice-header">
          <div class="invoice-title">FACTURE</div>
          <div>Omar Plâtre - Maroc</div>
          <div>N° ${invoiceNumber} - ${new Date(invoiceDate).toLocaleDateString('fr-FR')}</div>
        </div>
        
        <div class="invoice-details">
          <div>
            <strong>Facturé à:</strong><br>
            ${clientName}<br>
            ${clientAddress}<br>
            ${clientPhone}
          </div>
          <div>
            <strong>Informations:</strong><br>
            Date: ${new Date(invoiceDate).toLocaleDateString('fr-FR')}<br>
            N° Facture: ${invoiceNumber}
          </div>
        </div>

        <table class="invoice-table">
          <thead>
            <tr>
              <th>Désignation</th>
              <th>Qté</th>
              <th>Prix Unit.</th>
              <th>TVA</th>
              <th>Total HT</th>
            </tr>
          </thead>
          <tbody>
            ${productsHTML}
          </tbody>
        </table>

        <div class="invoice-totals">
          <div>Total HT: ${totalHT.toFixed(2)} DH</div>
          <div>TVA 20%: ${totalTVA20.toFixed(2)} DH</div>
          <div>TVA 0%: ${totalTVA0.toFixed(2)} DH</div>
          <div class="total-final-invoice">Total TTC: ${totalTTC.toFixed(2)} DH</div>
        </div>
      </div>
    `;
  }

  generatePDF() {
    // Simuler la génération PDF (dans un vrai projet, vous utiliseriez une bibliothèque comme jsPDF)
    alert('Fonctionnalité PDF en cours de développement.\nPour l\'instant, utilisez l\'impression (Ctrl+P) pour sauvegarder en PDF.');
    this.printInvoice();
  }

  printInvoice() {
    window.print();
  }

  resetForm() {
    if (confirm('Êtes-vous sûr de vouloir créer une nouvelle facture ? Toutes les données actuelles seront perdues.')) {
      // Réinitialiser les champs
      document.getElementById('invoice-number').value = `FAC-${String(Date.now()).slice(-3)}`;
      document.getElementById('client-name').value = '';
      document.getElementById('client-address').value = '';
      document.getElementById('client-phone').value = '';
      
      // Supprimer tous les produits
      document.getElementById('products-list').innerHTML = '';
      this.productCounter = 0;
      
      // Ajouter un produit initial
      this.addInitialProduct();
      
      // Mettre à jour les calculs
      this.updateCalculations();
      this.updatePreview();
      
      this.setCurrentDate();
    }
  }
}

// Initialiser l'application
const invoiceCalc = new InvoiceCalculator();

// Produits prédéfinis pour le magasin de plâtre
const predefinedProducts = [
  { name: 'Plâtre traditionnel (sac 25kg)', price: 45.00 },
  { name: 'Plâtre de Paris (sac 25kg)', price: 55.00 },
  { name: 'Enduit de lissage (sac 20kg)', price: 85.00 },
  { name: 'Bande à joint (rouleau)', price: 12.00 },
  { name: 'Cornière PVC (2.5m)', price: 8.50 },
  { name: 'Grillage plâtre (rouleau 50m)', price: 120.00 },
  { name: 'Colle carrelage (sac 25kg)', price: 65.00 },
  { name: 'Mortier colle (sac 25kg)', price: 70.00 }
];

// Ajouter l'autocomplétion pour les noms de produits
document.addEventListener('DOMContentLoaded', function() {
  // Créer une datalist pour l'autocomplétion
  const datalist = document.createElement('datalist');
  datalist.id = 'products-suggestions';
  
  predefinedProducts.forEach(product => {
    const option = document.createElement('option');
    option.value = product.name;
    option.dataset.price = product.price;
    datalist.appendChild(option);
  });
  
  document.body.appendChild(datalist);
  
  // Ajouter l'autocomplétion aux champs de nom de produit
  document.addEventListener('input', function(e) {
    if (e.target.classList.contains('product-name')) {
      e.target.setAttribute('list', 'products-suggestions');
      
      // Auto-remplir le prix si un produit prédéfini est sélectionné
      const selectedProduct = predefinedProducts.find(p => p.name === e.target.value);
      if (selectedProduct) {
        const row = e.target.closest('.product-row');
        const priceInput = row.querySelector('.product-price');
        if (priceInput.value === '' || priceInput.value === '0') {
          priceInput.value = selectedProduct.price;
          priceInput.dispatchEvent(new Event('input'));
        }
      }
    }
  });
});

console.log('Système de facturation Omar Plâtre initialisé ✅');