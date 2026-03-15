const CHARS = {
    uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    lowercase: 'abcdefghijklmnopqrstuvwxyz',
    numbers: '0123456789',
    symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?'
};

let history = [];

const $ = id => document.getElementById(id);

$('length').addEventListener('input', () => {
    $('length-val').textContent = $('length').value;
});

$('generate-btn').addEventListener('click', generate);
$('copy-btn').addEventListener('click', copyPassword);
$('clear-history').addEventListener('click', () => { history = []; renderHistory(); });

function generate() {
    let charset = '';
    if ($('uppercase').checked) charset += CHARS.uppercase;
    if ($('lowercase').checked) charset += CHARS.lowercase;
    if ($('numbers').checked) charset += CHARS.numbers;
    if ($('symbols').checked) charset += CHARS.symbols;

    if (!charset) { alert('Select at least one character type'); return; }

    const len = parseInt($('length').value);
    const array = new Uint32Array(len);
    crypto.getRandomValues(array);
    let password = '';
    for (let i = 0; i < len; i++) {
        password += charset[array[i] % charset.length];
    }

    $('password').textContent = password;
    updateStrength(password);

    history.unshift(password);
    if (history.length > 10) history.pop();
    renderHistory();
}

function copyPassword() {
    const pw = $('password').textContent;
    if (pw === 'Click Generate') return;
    navigator.clipboard.writeText(pw).then(() => {
        $('copy-btn').textContent = '✅';
        setTimeout(() => $('copy-btn').textContent = '📋', 1500);
    });
}

function updateStrength(pw) {
    let score = 0;
    if (pw.length >= 8) score++;
    if (pw.length >= 12) score++;
    if (pw.length >= 20) score++;
    if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
    if (/\d/.test(pw)) score++;
    if (/[^a-zA-Z0-9]/.test(pw)) score++;

    const levels = [
        { label: 'Very Weak', color: '#ef4444', width: 15 },
        { label: 'Weak', color: '#f97316', width: 30 },
        { label: 'Fair', color: '#eab308', width: 50 },
        { label: 'Good', color: '#22c55e', width: 70 },
        { label: 'Strong', color: '#10b981', width: 85 },
        { label: 'Very Strong', color: '#06b6d4', width: 100 }
    ];

    const level = levels[Math.min(score, levels.length - 1)];
    $('strength-fill').style.width = level.width + '%';
    $('strength-fill').style.background = level.color;
    $('strength-text').textContent = level.label;
    $('strength-text').style.color = level.color;
}

function renderHistory() {
    $('history-list').innerHTML = history.length === 0
        ? '<p style="color:var(--muted);text-align:center;font-size:0.85rem;padding:12px">No history yet</p>'
        : history.map(pw => `
            <div class="history-item">
                <span>${pw}</span>
                <button onclick="navigator.clipboard.writeText('${pw.replace(/'/g, "\\'")}')">📋</button>
            </div>
        `).join('');
}

generate();
