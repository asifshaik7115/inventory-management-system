const STORE_KEY='stockflow-inventory-v1';
let state=JSON.parse(localStorage.getItem(STORE_KEY)||'null')||{products:[
{name:'Wireless Mouse',sku:'WM-001',category:'Accessories',price:29.99,stock:48,low:10},
{name:'USB-C Cable',sku:'UC-002',category:'Accessories',price:12.5,stock:8,low:10},
{name:'Mechanical Keyboard',sku:'MK-003',category:'Accessories',price:89,stock:22,low:5},
{name:'Laptop Stand',sku:'LS-004',category:'Office',price:45,stock:0,low:5},
{name:'Webcam HD',sku:'WC-005',category:'Electronics',price:65,stock:14,low:6}
],transactions:[]};
state.products=state.products.map((p,i)=>({...p,id:p.id||Date.now()+i}));
const $=id=>document.getElementById(id),money=n=>'$'+Number(n).toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2});
function save(){localStorage.setItem(STORE_KEY,JSON.stringify(state));render()}
function status(p){return p.stock===0?['Out of Stock','out']:p.stock<=p.low?['Low Stock','low']:['In Stock','in-stock']}
function render(){
  const total=state.products.reduce((n,p)=>n+p.stock*p.price,0),low=state.products.filter(p=>p.stock>0&&p.stock<=p.low).length,out=state.products.filter(p=>p.stock===0).length;
  $('total-products').textContent=state.products.length;$('inventory-value').textContent=money(total);$('low-stock').textContent=low;$('out-stock').textContent=out;
  $('recent-products').innerHTML=state.products.slice(-5).reverse().map(p=>`<div class="list-row"><div><strong>${escapeHtml(p.name)}</strong><br><small>${escapeHtml(p.sku)}</small></div><span>${p.stock} units</span></div>`).join('')||'<div class="list-row">No products</div>';
  $('alerts').innerHTML=state.products.filter(p=>p.stock<=p.low).map(p=>{const[s,c]=status(p);return `<div class="list-row"><strong>${escapeHtml(p.name)}</strong><span class="badge ${c}">${s}: ${p.stock}</span></div>`}).join('')||'<div class="list-row">No stock alerts</div>';
  const q=$('search').value.toLowerCase(),cat=$('category-filter').value;
  const filtered=state.products.filter(p=>(p.name+p.sku+p.category).toLowerCase().includes(q)&&(!cat||p.category===cat));
  $('product-table').innerHTML=filtered.map(p=>{const[s,c]=status(p);return `<tr><td><strong>${escapeHtml(p.name)}</strong></td><td>${escapeHtml(p.sku)}</td><td>${escapeHtml(p.category)}</td><td>${money(p.price)}</td><td>${p.stock}</td><td><span class="badge ${c}">${s}</span></td><td><div class="actions"><button class="icon-btn" title="Adjust stock" onclick="openTransaction('in',${p.id})">＋</button><button class="icon-btn" title="Edit" onclick="editProduct(${p.id})">✎</button><button class="icon-btn" title="Delete" onclick="deleteProduct(${p.id})">🗑</button></div></td></tr>`}).join('')||'<tr><td colspan="7">No products found</td></tr>';
  $('transaction-table').innerHTML=state.transactions.slice().reverse().map(t=>`<tr><td>${escapeHtml(t.name)}</td><td><span class="badge ${t.type==='in'?'in-stock':'out'}">${t.type==='in'?'Stock In':'Stock Out'}</span></td><td>${t.quantity}</td><td>${new Date(t.date).toLocaleString()}</td></tr>`).join('')||'<tr><td colspan="4">No transactions yet</td></tr>';
  const categories=[...new Set(state.products.map(p=>p.category))];$('category-filter').innerHTML='<option value="">All categories</option>'+categories.map(c=>`<option ${c===$('category-filter').value?'selected':''}>${escapeHtml(c)}</option>`).join('');
  $('transaction-product').innerHTML=state.products.map(p=>`<option value="${p.id}">${escapeHtml(p.name)} (${p.stock})</option>`).join('');
  $('report-summary').innerHTML=`<div class="summary-row"><span>Total Products</span><strong>${state.products.length}</strong></div><div class="summary-row"><span>Total Units</span><strong>${state.products.reduce((n,p)=>n+p.stock,0)}</strong></div><div class="summary-row"><span>Inventory Value</span><strong>${money(total)}</strong></div><div class="summary-row"><span>Low Stock Items</span><strong>${low}</strong></div>`;
  $('category-report').innerHTML=categories.map(c=>{const count=state.products.filter(p=>p.category===c).reduce((n,p)=>n+p.stock,0);return `<div class="summary-row"><span>${escapeHtml(c)}</span><strong>${count} units</strong></div>`}).join('')||'<div class="list-row">No categories</div>';
}
function escapeHtml(v){return String(v).replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]))}
function openProduct(p){$('product-modal-title').textContent=p?'Edit Product':'Add Product';$('product-id').value=p?.id||'';$('product-name').value=p?.name||'';$('product-sku').value=p?.sku||'';$('product-category').value=p?.category||'';$('product-price').value=p?.price||'';$('product-stock').value=p?.stock||0;$('product-low').value=p?.low||10;$('product-modal').showModal()}
function editProduct(id){openProduct(state.products.find(p=>p.id===id))}
function deleteProduct(id){if(confirm('Delete this product?')){state.products=state.products.filter(p=>p.id!==id);save()}}
function openTransaction(type,id){$('transaction-type').value=type;$('transaction-modal-title').textContent=type==='in'?'Stock In':'Stock Out';$('transaction-product').value=id||state.products[0]?.id||'';$('transaction-quantity').value='';$('transaction-modal').showModal()}

document.querySelectorAll('.nav-item').forEach(btn=>btn.onclick=()=>{document.querySelectorAll('.nav-item,.view').forEach(e=>e.classList.remove('active'));btn.classList.add('active');$(btn.dataset.view+'-view').classList.add('active');$('page-title').textContent=btn.textContent.trim()});
$('add-product-btn').onclick=()=>openProduct();$('stock-in-btn').onclick=()=>openTransaction('in');$('stock-out-btn').onclick=()=>openTransaction('out');
$('search').oninput=render;$('category-filter').onchange=render;document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
$('product-form').onsubmit=e=>{e.preventDefault();const id=$('product-id').value,p={id:id?Number(id):Date.now(),name:$('product-name').value.trim(),sku:$('product-sku').value.trim(),category:$('product-category').value.trim(),price:Number($('product-price').value),stock:Number($('product-stock').value),low:Number($('product-low').value)};const i=state.products.findIndex(x=>x.id===p.id);i>=0?state.products[i]=p:state.products.push(p);$('product-modal').close();save()};
$('transaction-form').onsubmit=e=>{e.preventEvent&&e.preventEvent();e.preventDefault();const id=Number($('transaction-product').value),q=Number($('transaction-quantity').value),type=$('transaction-type').value,p=state.products.find(x=>x.id===id);if(!p)return;if(type==='out'&&q>p.stock){alert('Cannot remove more than available stock');return}p.stock+=type==='in'?q:-q;state.transactions.push({name:p.name,type,quantity:q,date:new Date().toISOString()});$('transaction-modal').close();save()};
$('export-btn').onclick=()=>{const rows=[['Name','SKU','Category','Price','Stock','Status'],...state.products.map(p=>[p.name,p.sku,p.category,p.price,p.stock,status(p)[0]])];const csv=rows.map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\n'),a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='inventory.csv';a.click();URL.revokeObjectURL(a.href)};
render();
