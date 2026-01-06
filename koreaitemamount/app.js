// Chicago Order 상품 목록
const PRODUCTS = [
    'Kimchi 5G',
    '사슴표 튀김만두',
    'CJ 물만두',
    '아씨 떡볶이떡',
    '아씨 떡국떡',
    '오징어',
    '부산 사각 어묵',
    '아씨 생우동 짜장국수',
    '도가니',
    '고등어',
    '사슴표 해물모듬',
    '무',
    '시금치',
    '호박',
    '고운 고추가루',
    '굵은 고추가루',
    '춘장',
    '고추장',
    '소고기 다시다',
    '혼다시',
    '튀김가루',
    '부침가루',
    '독일강초',
    '아씨 사과식초',
    'YH 소고기',
    'YH 돼지고기',
    '표고버섯',
    '물엿',
    '밀키스 오리지날',
    '밀키스 딸기',
    '밀키스 복숭아',
    '밀키스 멜론',
    '밀키스 사과',
    '밀키스 바나나',
    'SFC 망고 소다',
    'SFC 깔라만시 소다',
    'SFC 수박 소다',
    'SFC 복숭아 소다',
    'SFC 멜론 소다',
    'SFC 자두 소다',
    '미원',
    '감자전분',
    '당면',
    '몽고간장',
    '미림',
    '아씨 꽃소금 바다의 맛',
    '들깨가루',
    '볶음 통깨',
    '나무 젖가락',
    '순두부 두부',
    '육수용 멸치',
    '새우깡',
    '신라면',
    '박카스',
    '허니버터칩',
    '맥심 모카골드',
    '초코 터틀칩',
    '굵은 바다 소금',
    '된장'
];

// 데이터 저장 및 로드
function loadInventory() {
    const saved = localStorage.getItem('inventory');
    if (saved) {
        return JSON.parse(saved);
    }
    
    // 초기 데이터 생성
    const inventory = {};
    PRODUCTS.forEach(product => {
        inventory[product] = {
            quantity: 0,
            ordered: 0,
            memo: ''
        };
    });
    saveInventory(inventory);
    return inventory;
}

function saveInventory(inventory) {
    localStorage.setItem('inventory', JSON.stringify(inventory));
}

// 이력 데이터 로드 및 저장
function loadHistory() {
    const saved = localStorage.getItem('inventoryHistory');
    return saved ? JSON.parse(saved) : [];
}

function saveHistory(history) {
    localStorage.setItem('inventoryHistory', JSON.stringify(history));
}

function addHistoryEntry(productName, type, quantity, oldQuantity, newQuantity, memo = '') {
    const history = loadHistory();
    history.unshift({
        productName,
        type, // '입고', '출고', '수정'
        quantity,
        oldQuantity,
        newQuantity,
        memo,
        timestamp: new Date().toISOString(),
        date: new Date().toLocaleString('ko-KR')
    });
    // 최근 1000개만 유지
    if (history.length > 1000) {
        history.splice(1000);
    }
    saveHistory(history);
}

let inventory = loadInventory();
let currentEditingItem = null;

// DOM 요소
const inventoryList = document.getElementById('inventoryList');
const searchInput = document.getElementById('searchInput');
const lowStockFilter = document.getElementById('lowStockFilter');
const thresholdInput = document.getElementById('thresholdInput');
const orderModal = document.getElementById('orderModal');
const receivingModal = document.getElementById('receivingModal');
const itemModal = document.getElementById('itemModal');

// 이벤트 리스너
searchInput.addEventListener('input', renderInventory);
lowStockFilter.addEventListener('change', renderInventory);
thresholdInput.addEventListener('input', renderInventory);

document.getElementById('orderListBtn').addEventListener('click', showOrderList);
document.getElementById('receivingBtn').addEventListener('click', showReceiving);
document.getElementById('dashboardBtn').addEventListener('click', showDashboard);
document.getElementById('historyBtn').addEventListener('click', showHistory);
document.getElementById('exportBtn').addEventListener('click', exportToCSV);
document.getElementById('importBtn').addEventListener('click', () => openModal(document.getElementById('importModal')));
document.getElementById('closeOrderModal').addEventListener('click', () => closeModal(orderModal));
document.getElementById('closeReceivingModal').addEventListener('click', () => closeModal(receivingModal));
document.getElementById('closeItemModal').addEventListener('click', () => closeModal(itemModal));
document.getElementById('closeDashboardModal').addEventListener('click', () => closeModal(document.getElementById('dashboardModal')));
document.getElementById('closeHistoryModal').addEventListener('click', () => closeModal(document.getElementById('historyModal')));
document.getElementById('closeImportModal').addEventListener('click', () => closeModal(document.getElementById('importModal')));
document.getElementById('printOrderBtn').addEventListener('click', printOrderList);
document.getElementById('exportOrderBtn').addEventListener('click', exportOrderList);
document.getElementById('saveItemBtn').addEventListener('click', saveItem);
document.getElementById('cancelItemBtn').addEventListener('click', () => closeModal(itemModal));
document.getElementById('confirmReceivingBtn').addEventListener('click', confirmReceiving);
document.getElementById('adjustInBtn').addEventListener('click', () => adjustQuantity('입고'));
document.getElementById('adjustOutBtn').addEventListener('click', () => adjustQuantity('출고'));
document.getElementById('importCsvBtn').addEventListener('click', importFromCSV);
document.getElementById('cancelImportBtn').addEventListener('click', () => closeModal(document.getElementById('importModal')));
document.getElementById('historyProductFilter').addEventListener('change', renderHistory);
document.getElementById('historyTypeFilter').addEventListener('change', renderHistory);

// 모달 외부 클릭 시 닫기
window.addEventListener('click', (e) => {
    if (e.target === orderModal) closeModal(orderModal);
    if (e.target === receivingModal) closeModal(receivingModal);
    if (e.target === itemModal) closeModal(itemModal);
    if (e.target === document.getElementById('dashboardModal')) closeModal(document.getElementById('dashboardModal'));
    if (e.target === document.getElementById('historyModal')) closeModal(document.getElementById('historyModal'));
    if (e.target === document.getElementById('importModal')) closeModal(document.getElementById('importModal'));
});

// 통계 업데이트
function updateStats() {
    const threshold = parseInt(thresholdInput.value) || 0;
    const totalItems = PRODUCTS.length;
    const lowStockCount = PRODUCTS.filter(p => inventory[p].quantity < threshold).length;
    const totalQuantity = PRODUCTS.reduce((sum, p) => sum + (inventory[p].quantity || 0), 0);
    const pendingOrders = PRODUCTS.filter(p => inventory[p].ordered > 0).length;
    
    document.getElementById('totalItems').textContent = totalItems;
    document.getElementById('lowStockCount').textContent = lowStockCount;
    document.getElementById('totalQuantity').textContent = totalQuantity.toLocaleString();
    document.getElementById('pendingOrders').textContent = pendingOrders;
}

// 대시보드 표시
function showDashboard() {
    const threshold = parseInt(thresholdInput.value) || 0;
    const totalItems = PRODUCTS.length;
    const lowStockCount = PRODUCTS.filter(p => inventory[p].quantity < threshold).length;
    const totalQuantity = PRODUCTS.reduce((sum, p) => sum + (inventory[p].quantity || 0), 0);
    const pendingOrders = PRODUCTS.filter(p => inventory[p].ordered > 0).length;
    const lowStockItems = PRODUCTS.filter(p => inventory[p].quantity < threshold);
    
    document.getElementById('dashboardTotalItems').textContent = totalItems;
    document.getElementById('dashboardLowStock').textContent = lowStockCount;
    document.getElementById('dashboardTotalQty').textContent = totalQuantity.toLocaleString();
    document.getElementById('dashboardPending').textContent = pendingOrders;
    
    const lowStockList = document.getElementById('dashboardLowStockList');
    if (lowStockItems.length === 0) {
        lowStockList.innerHTML = '<p class="empty-state">재고부족 물품이 없습니다.</p>';
    } else {
        lowStockList.innerHTML = lowStockItems.map(product => {
            const item = inventory[product];
            return `
                <div class="dashboard-item">
                    <div class="dashboard-item-name">${product}</div>
                    <div class="dashboard-item-qty">재고: ${item.quantity}개</div>
                </div>
            `;
        }).join('');
    }
    
    openModal(document.getElementById('dashboardModal'));
}

// 이력 조회
function showHistory() {
    // 물품 필터 옵션 업데이트
    const productFilter = document.getElementById('historyProductFilter');
    productFilter.innerHTML = '<option value="">전체 물품</option>' + 
        PRODUCTS.map(p => `<option value="${p}">${p}</option>`).join('');
    
    renderHistory();
    openModal(document.getElementById('historyModal'));
}

function renderHistory() {
    const history = loadHistory();
    const productFilter = document.getElementById('historyProductFilter').value;
    const typeFilter = document.getElementById('historyTypeFilter').value;
    
    let filteredHistory = history;
    if (productFilter) {
        filteredHistory = filteredHistory.filter(h => h.productName === productFilter);
    }
    if (typeFilter) {
        filteredHistory = filteredHistory.filter(h => h.type === typeFilter);
    }
    
    const historyList = document.getElementById('historyListContent');
    if (filteredHistory.length === 0) {
        historyList.innerHTML = '<div class="empty-state"><p>이력이 없습니다.</p></div>';
        return;
    }
    
    historyList.innerHTML = filteredHistory.slice(0, 100).map(entry => {
        const typeClass = entry.type === '입고' ? 'history-in' : entry.type === '출고' ? 'history-out' : 'history-edit';
        return `
            <div class="history-item ${typeClass}">
                <div class="history-header">
                    <div class="history-product">${entry.productName}</div>
                    <div class="history-type">${entry.type}</div>
                </div>
                <div class="history-details">
                    <span>수량: ${entry.quantity}개</span>
                    <span>변동: ${entry.oldQuantity} → ${entry.newQuantity}</span>
                    <span>${entry.date}</span>
                </div>
                ${entry.memo ? `<div class="history-memo">${entry.memo}</div>` : ''}
            </div>
        `;
    }).join('');
}

// 입고/출고 조정
function adjustQuantity(type) {
    if (!currentEditingItem) return;
    
    const adjustQty = parseInt(document.getElementById('adjustQuantityInput').value) || 0;
    if (adjustQty <= 0) {
        alert('수량을 입력해주세요.');
        return;
    }
    
    const oldQuantity = inventory[currentEditingItem].quantity;
    let newQuantity = oldQuantity;
    
    if (type === '입고') {
        newQuantity = oldQuantity + adjustQty;
    } else if (type === '출고') {
        if (oldQuantity < adjustQty) {
            if (!confirm(`재고가 부족합니다. (현재: ${oldQuantity}개) 그래도 출고하시겠습니까?`)) {
                return;
            }
        }
        newQuantity = Math.max(0, oldQuantity - adjustQty);
    }
    
    inventory[currentEditingItem].quantity = newQuantity;
    addHistoryEntry(
        currentEditingItem,
        type,
        adjustQty,
        oldQuantity,
        newQuantity,
        `재고 ${type}: ${adjustQty}개`
    );
    
    document.getElementById('itemQuantityInput').value = newQuantity;
    document.getElementById('adjustQuantityInput').value = 0;
    
    saveInventory(inventory);
    updateStats();
}

// CSV 내보내기
function exportToCSV() {
    const rows = [['물품명', '재고수량', '주문수량', '메모']];
    PRODUCTS.forEach(product => {
        const item = inventory[product];
        rows.push([
            product,
            item.quantity || 0,
            item.ordered || 0,
            (item.memo || '').replace(/,/g, ';')
        ]);
    });
    
    const csvContent = rows.map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `재고관리_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    alert('CSV 파일이 다운로드되었습니다.');
}

// CSV 가져오기
function importFromCSV() {
    const fileInput = document.getElementById('csvFileInput');
    const file = fileInput.files[0];
    
    if (!file) {
        alert('파일을 선택해주세요.');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
        const text = e.target.result;
        const lines = text.split('\n').filter(line => line.trim());
        
        if (lines.length < 2) {
            alert('CSV 파일 형식이 올바르지 않습니다.');
            return;
        }
        
        let imported = 0;
        for (let i = 1; i < lines.length; i++) {
            const cols = lines[i].split(',').map(col => col.replace(/^"|"$/g, ''));
            if (cols.length >= 2) {
                const productName = cols[0].trim();
                if (inventory[productName] !== undefined) {
                    const oldQty = inventory[productName].quantity;
                    inventory[productName].quantity = parseInt(cols[1]) || 0;
                    inventory[productName].ordered = parseInt(cols[2]) || 0;
                    inventory[productName].memo = (cols[3] || '').replace(/;/g, ',');
                    
                    if (oldQty !== inventory[productName].quantity) {
                        addHistoryEntry(
                            productName,
                            '수정',
                            Math.abs(inventory[productName].quantity - oldQty),
                            oldQty,
                            inventory[productName].quantity,
                            'CSV 가져오기'
                        );
                    }
                    imported++;
                }
            }
        }
        
        saveInventory(inventory);
        renderInventory();
        updateStats();
        closeModal(document.getElementById('importModal'));
        fileInput.value = '';
        alert(`${imported}개 물품이 가져와졌습니다.`);
    };
    
    reader.readAsText(file, 'UTF-8');
}

// 재고 목록 렌더링
function renderInventory() {
    const searchTerm = searchInput.value.toLowerCase();
    const showLowStockOnly = lowStockFilter.checked;
    const threshold = parseInt(thresholdInput.value) || 0;
    
    const filteredProducts = PRODUCTS.filter(product => {
        const matchesSearch = product.toLowerCase().includes(searchTerm);
        if (!matchesSearch) return false;
        
        if (showLowStockOnly) {
            return inventory[product].quantity < threshold;
        }
        return true;
    });
    
    if (filteredProducts.length === 0) {
        inventoryList.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📦</div>
                <p>표시할 물품이 없습니다.</p>
            </div>
        `;
        return;
    }
    
    inventoryList.innerHTML = filteredProducts.map(product => {
        const item = inventory[product];
        const isLowStock = item.quantity < threshold;
        const hasOrdered = item.ordered > 0;
        
        return `
            <div class="inventory-item ${isLowStock ? 'low-stock' : ''}">
                <div class="item-header">
                    <div class="item-name">${product}</div>
                    <div class="item-quantity ${isLowStock ? 'low' : ''}">
                        ${item.quantity}개
                    </div>
                </div>
                <div class="item-info">
                    ${hasOrdered ? `<div>주문수량: <strong>${item.ordered}개</strong></div>` : ''}
                    ${item.memo ? `<div class="item-memo">📝 ${item.memo}</div>` : ''}
                </div>
                <div class="item-actions">
                    <button class="btn btn-primary" onclick="editItem('${product}')">수정</button>
                </div>
            </div>
        `;
    }).join('');
}

// 물품 수정
function editItem(productName) {
    currentEditingItem = productName;
    const item = inventory[productName];
    
    document.getElementById('itemNameInput').value = productName;
    document.getElementById('itemQuantityInput').value = item.quantity;
    document.getElementById('itemOrderedInput').value = item.ordered;
    document.getElementById('itemMemoInput').value = item.memo;
    
    openModal(itemModal);
}

// 물품 저장
function saveItem() {
    if (!currentEditingItem) return;
    
    const oldQuantity = inventory[currentEditingItem].quantity;
    const quantity = parseInt(document.getElementById('itemQuantityInput').value) || 0;
    const ordered = parseInt(document.getElementById('itemOrderedInput').value) || 0;
    const memo = document.getElementById('itemMemoInput').value.trim();
    
    inventory[currentEditingItem] = {
        quantity: quantity,
        ordered: ordered,
        memo: memo
    };
    
    // 이력 기록
    if (oldQuantity !== quantity) {
        addHistoryEntry(
            currentEditingItem,
            '수정',
            Math.abs(quantity - oldQuantity),
            oldQuantity,
            quantity,
            memo || '재고 수정'
        );
    }
    
    saveInventory(inventory);
    renderInventory();
    updateStats();
    closeModal(itemModal);
    currentEditingItem = null;
}

// 주문리스트 표시
function showOrderList() {
    const threshold = parseInt(thresholdInput.value) || 0;
    const lowStockItems = PRODUCTS.filter(product => {
        return inventory[product].quantity < threshold;
    });
    
    if (lowStockItems.length === 0) {
        document.getElementById('orderListContent').innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">✅</div>
                <p>재고부족 물품이 없습니다.</p>
            </div>
        `;
    } else {
        document.getElementById('orderListContent').innerHTML = `
            <div class="order-header">
                <h3>주문리스트 (${lowStockItems.length}개)</h3>
                <p>재고 기준: ${threshold}개 미만</p>
            </div>
            ${lowStockItems.map(product => {
                const item = inventory[product];
                const orderQty = Math.max(threshold - item.quantity, 10); // 최소 10개 주문
                return `
                    <div class="order-item">
                        <div class="order-item-name">${product}</div>
                        <div class="order-item-quantity">${orderQty}개</div>
                    </div>
                `;
            }).join('')}
        `;
    }
    
    openModal(orderModal);
}

// 입고확인 표시
function showReceiving() {
    const itemsWithOrders = PRODUCTS.filter(product => {
        return inventory[product].ordered > 0;
    });
    
    if (itemsWithOrders.length === 0) {
        document.getElementById('receivingListContent').innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📋</div>
                <p>입고확인할 주문이 없습니다.</p>
            </div>
        `;
    } else {
        document.getElementById('receivingListContent').innerHTML = itemsWithOrders.map(product => {
            const item = inventory[product];
            const receivingId = `receiving_${product.replace(/\s+/g, '_')}`;
            return `
                <div class="receiving-item">
                    <div class="receiving-item-header">
                        <div class="receiving-item-name">${product}</div>
                    </div>
                    <div class="receiving-item-info">
                        <span>주문수량: <strong>${item.ordered}개</strong></span>
                        <span>현재재고: <strong>${item.quantity}개</strong></span>
                    </div>
                    <div class="receiving-input-group">
                        <label>입고수량:</label>
                        <input type="number" id="${receivingId}" min="0" value="${item.ordered}" placeholder="입고된 수량 입력">
                    </div>
                </div>
            `;
        }).join('');
    }
    
    openModal(receivingModal);
}

// 입고확인 완료
function confirmReceiving() {
    const itemsWithOrders = PRODUCTS.filter(product => {
        return inventory[product].ordered > 0;
    });
    
    itemsWithOrders.forEach(product => {
        const receivingId = `receiving_${product.replace(/\s+/g, '_')}`;
        const input = document.getElementById(receivingId);
        if (input) {
            const receivedQty = parseInt(input.value) || 0;
            if (receivedQty > 0) {
                const oldQuantity = inventory[product].quantity;
                inventory[product].quantity += receivedQty;
                addHistoryEntry(
                    product,
                    '입고',
                    receivedQty,
                    oldQuantity,
                    inventory[product].quantity,
                    `주문입고 (주문: ${inventory[product].ordered}개)`
                );
                inventory[product].ordered = 0; // 주문수량 초기화
            }
        }
    });
    
    saveInventory(inventory);
    renderInventory();
    updateStats();
    closeModal(receivingModal);
    alert('입고확인이 완료되었습니다.');
}

// 주문리스트 인쇄
function printOrderList() {
    window.print();
}

// 주문리스트 문서로 저장
function exportOrderList() {
    const threshold = parseInt(thresholdInput.value) || 0;
    const lowStockItems = PRODUCTS.filter(product => {
        return inventory[product].quantity < threshold;
    });
    
    if (lowStockItems.length === 0) {
        alert('저장할 주문리스트가 없습니다.');
        return;
    }
    
    let content = `코리아 물품재고관리 - 주문리스트\n`;
    content += `생성일: ${new Date().toLocaleString('ko-KR')}\n`;
    content += `재고 기준: ${threshold}개 미만\n`;
    content += `\n========================================\n\n`;
    
    lowStockItems.forEach((product, index) => {
        const item = inventory[product];
        const orderQty = Math.max(threshold - item.quantity, 10);
        content += `${index + 1}. ${product}: ${orderQty}개\n`;
    });
    
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `주문리스트_${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// 모달 열기/닫기
function openModal(modal) {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeModal(modal) {
    modal.classList.remove('active');
    document.body.style.overflow = 'auto';
}

// 전역 함수로 등록 (인라인 이벤트 핸들러용)
window.editItem = editItem;

// 초기 렌더링
renderInventory();
updateStats();
setInterval(updateStats, 5000); // 5초마다 통계 업데이트

