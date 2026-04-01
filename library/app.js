let books = JSON.parse(localStorage.getItem('lib_books')) || [
    { id: 'b1', serial: 'BK-1001', name: 'The Guide', author: 'R.K. Narayan', status: 'Available', type: 'Book' },
    { id: 'b2', serial: 'BK-1002', name: 'The White Tiger', author: 'Aravind Adiga', status: 'Available', type: 'Book' }
];
let txns = JSON.parse(localStorage.getItem('lib_txns')) || [];
let members = JSON.parse(localStorage.getItem('lib_members')) || [];
let currentFineTxn = null;

function saveData() { 
    localStorage.setItem('lib_books', JSON.stringify(books));
    localStorage.setItem('lib_txns', JSON.stringify(txns));
    localStorage.setItem('lib_members', JSON.stringify(members));
}
saveData();

function getToday() { return new Date().toISOString().split('T')[0]; }
function addDays(dateStr, days) {
    let d = new Date(dateStr);
    d.setDate(d.getDate() + days);
    return d.toISOString().split('T')[0];
}

document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.onclick = function() {
        document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        document.querySelectorAll('.module').forEach(m => m.classList.add('hidden'));
        document.getElementById('sec-' + this.dataset.target).classList.remove('hidden');
        if (this.dataset.target === 'transactions') refreshDropdowns();
    };
});

document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.onclick = function() {
        let parent = this.closest('.module'); 
        parent.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        parent.querySelectorAll('.tab-content').forEach(c => c.classList.add('hidden'));
        document.getElementById('tab-' + this.dataset.tab).classList.remove('hidden');
    };
});

document.getElementById('login-form').onsubmit = function(e) {
    e.preventDefault();
    let role = document.querySelector('input[name="role"]:checked');
    if (!document.getElementById('username').value || !document.getElementById('password').value || !role) {
        return alert('Warning: All login fields required');
    }
    
    document.getElementById('current-user-role').innerText = role.value;
    document.getElementById('login-view').classList.add('hidden');
    document.getElementById('dashboard-view').classList.remove('hidden');
    
    document.querySelectorAll('.admin-only').forEach(el => el.classList.toggle('hidden', role.value === 'User'));
    document.querySelector('.nav-btn[data-target="' + (role.value === 'Admin' ? 'maintenance' : 'reports') + '"]').click();
};

document.getElementById('btn-logout').onclick = function() {
    document.getElementById('dashboard-view').classList.add('hidden');
    document.getElementById('login-view').classList.remove('hidden');
    document.getElementById('login-form').reset();
};

document.getElementById('form-membership').onsubmit = function(e) {
    e.preventDefault();
    let name = document.getElementById('member-name').value;
    let email = document.getElementById('member-email').value;
    if (!name || !email) return alert('Name and email required');
    
    members.push({ name: name, email: email, duration: document.querySelector('input[name="duration"]:checked').value });
    saveData();
    renderMembers();
    this.reset();
    alert('Membership updated!');
};

function renderMembers() {
    let tbody = document.getElementById('members-list');
    if (!tbody) return;
    tbody.innerHTML = '';
    members.forEach(m => {
        let tr = document.createElement('tr');
        tr.innerHTML = '<td>'+m.name+'</td><td>'+m.email+'</td><td>'+m.duration+' Months</td>';
        tbody.appendChild(tr);
    });
}
renderMembers();

document.getElementById('form-books').onsubmit = function(e) {
    e.preventDefault();
    let name = document.getElementById('book-name').value;
    let author = document.getElementById('book-author').value;
    let serial = document.getElementById('book-serial').value;
    if (!name || !author || !serial) return alert('All book fields required');
    
    books.push({ id: 'b'+Date.now(), name: name, author: author, serial: serial, type: 'Book', status: 'Available' });
    saveData();
    this.reset();
    alert('Book properly registered in database');
};

document.getElementById('form-users').onsubmit = function(e) {
    e.preventDefault();
    if (!document.getElementById('mng-user-name').value) return alert('Name required');
    this.reset();
    alert('User saved successfully');
};

document.getElementById('form-search').onsubmit = function(e) {
    e.preventDefault();
    let n = document.getElementById('search-name').value.toLowerCase();
    let a = document.getElementById('search-author').value.toLowerCase();
    let s = document.getElementById('search-serial').value.toLowerCase();
    
    if (!n && !a && !s) {
        document.getElementById('err-search').innerText = 'Please enter at least one criteria to search.';
        return;
    }
    document.getElementById('err-search').innerText = ''; 
    
    let res = books.filter(b => (n && b.name.toLowerCase().includes(n)) || (a && b.author.toLowerCase().includes(a)) || (s && b.serial.toLowerCase().includes(s)));
    
    let tbody = document.getElementById('search-results');
    tbody.innerHTML = '';
    
    if (res.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; padding: 20px;">No books matching your search were found.</td></tr>';
    } else {
        res.forEach((b, i) => {
            let tr = document.createElement('tr');
            tr.innerHTML = '<td><input type="radio" '+(i===0?'checked':'')+'></td>' +
                           '<td>'+b.serial+'</td><td>'+b.name+'</td><td>'+b.author+'</td><td>'+b.type+'</td><td>'+b.status+'</td>';
            tbody.appendChild(tr);
        });
    }
    document.getElementById('results-card').classList.remove('hidden');
};

function refreshDropdowns() {
    let issueDrop = document.getElementById('issue-book-sel');
    let retDrop = document.getElementById('return-book-sel');
    issueDrop.innerHTML = '<option value="">Select available book...</option>';
    retDrop.innerHTML = '<option value="">Select issued book...</option>';
    
    books.filter(b => b.status === 'Available').forEach(b => {
        let opt = document.createElement('option');
        opt.value = b.id; opt.innerText = b.serial + ' - ' + b.name;
        opt.dataset.author = b.author;
        issueDrop.appendChild(opt);
    });
    txns.filter(t => t.status === 'Issued').forEach(t => {
        let opt = document.createElement('option');
        opt.value = t.id; opt.innerText = t.serial + ' - ' + t.title;
        opt.dataset.fullObj = JSON.stringify(t); 
        retDrop.appendChild(opt);
    });
}

document.getElementById('issue-book-sel').onchange = function() {
    document.getElementById('issue-author').value = this.options[this.selectedIndex].dataset.author || '';
    document.getElementById('issue-date').value = getToday();
    document.getElementById('return-date').value = addDays(getToday(), 15);
};

document.getElementById('form-issue').onsubmit = function(e) {
    e.preventDefault();
    let id = document.getElementById('issue-book-sel').value;
    let iDate = document.getElementById('issue-date').value;
    let rDate = document.getElementById('return-date').value;
    
    if (!id || !iDate || !rDate) return alert('All issue selections required');
    if (new Date(iDate) < new Date(getToday())) return alert('Cannot be past date');
    if (Math.ceil((new Date(rDate) - new Date(iDate))/86400000) > 15) return alert('Limit 15 days');
    
    let b = books.find(x => x.id === id);
    if (b) b.status = 'Issued';
    
    txns.push({ id: 't'+Date.now(), bookId: id, serial: b.serial, title: b.name, author: b.author, issueDate: iDate, returnDate: rDate, status: 'Issued' });
    saveData();
    this.reset();
    refreshDropdowns();
    alert('Issued successfully');
};

document.getElementById('return-book-sel').onchange = function() {
    let t = JSON.parse(this.options[this.selectedIndex].dataset.fullObj || '{}');
    document.getElementById('return-serial').value = t.serial || '';
    document.getElementById('return-author').value = t.author || '';
    document.getElementById('ret-issue-date').value = t.issueDate || '';
    document.getElementById('actual-return-date').value = getToday();
};

document.getElementById('form-return').onsubmit = function(e) {
    e.preventDefault();
    let sel = document.getElementById('return-book-sel');
    let actualDate = document.getElementById('actual-return-date').value;
    
    if (!sel.value || !actualDate) return alert('Select book and date');
    
    let t = JSON.parse(sel.options[sel.selectedIndex].dataset.fullObj);
    if (new Date(actualDate) < new Date(t.issueDate)) return alert('Return cannot be before issue date');
    
    let fine = Math.max(0, Math.ceil((new Date(actualDate) - new Date(t.returnDate)) / 86400000) * 5); 
    
    currentFineTxn = t;
    currentFineTxn.actualReturnDate = actualDate;
    currentFineTxn.fine = fine;
    
    document.querySelector('.tab-btn[data-tab="fine"]').click();
    document.getElementById('fine-no-selection').classList.add('hidden');
    document.getElementById('fine-content-area').classList.remove('hidden');
    document.getElementById('fine-book-name').value = t.title;
    document.getElementById('fine-amount').value = fine;
    
    document.getElementById('fine-paid-group').classList.toggle('hidden', fine <= 0);
    document.getElementById('fine-paid').checked = (fine <= 0); 
};

document.getElementById('form-fine').onsubmit = function(e) {
    e.preventDefault();
    if (!document.getElementById('fine-paid').checked) return alert('Confirm fine payment in checkbox');
    
    let t = txns.find(x => x.id === currentFineTxn.id);
    if (t) { 
        t.status = 'Returned'; 
        t.fine = currentFineTxn.fine; 
    }
    
    let b = books.find(x => x.id === currentFineTxn.bookId);
    if (b) b.status = 'Available';
    
    saveData();
    alert('Book returned cleanly into the Library Database');
    
    document.getElementById('form-return').reset();
    this.reset();
    document.getElementById('fine-no-selection').classList.remove('hidden');
    document.getElementById('fine-content-area').classList.add('hidden');
    refreshDropdowns();
    document.querySelector('.tab-btn[data-tab="return"]').click(); 
};
