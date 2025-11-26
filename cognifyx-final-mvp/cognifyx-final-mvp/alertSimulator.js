// alertSimulator.js

const io = require('socket.io-client');
const socket = io('http://localhost:3001'); // تأكد من استخدام المنفذ الصحيح (3001)

// قائمة بالمواد التي يكشفها CognifyX (لتكون أكثر دقة)
const substances = [
    { name: 'كوكايين', severity: 'High', sensor: 'كيميائي' },
    { name: 'متفجرات (RDX)', severity: 'High', sensor: 'طيفي' },
    { name: 'ميثامفيتامين', severity: 'High', sensor: 'كيميائي' },
    { name: 'مواد مشعة', severity: 'Medium', sensor: 'طيفي' },
    { name: 'مواد حارقة', severity: 'Medium', sensor: 'كيميائي' },
    { name: 'أجسام غريبة', severity: 'Low', sensor: 'بصري' },
    { name: 'حركة غير طبيعية', severity: 'Low', sensor: 'بصري' }
];

// دالة لتوليد رقم لوحة مركبة سعودي عشوائي (وهمي)
function generateLicensePlate() {
    const letters = 'أبجدهوزحطيكلمنسعفصقرشتثخذضظغ';
    const num = Math.floor(1000 + Math.random() * 9000); // 4 أرقام
    const char1 = letters[Math.floor(Math.random() * letters.length)];
    const char2 = letters[Math.floor(Math.random() * letters.length)];
    const char3 = letters[Math.floor(Math.random() * letters.length)];
    return `${char1}${char2}${char3} ${num}`;
}

function generateRandomAlert() {
    const unitId = `Unit-${Math.floor(Math.random() * 5) + 1}`; // وحدات من 1 إلى 5
    const alertType = substances[Math.floor(Math.random() * substances.length)];
    
    // إحداثيات وهمية في حدود مدينة الرياض
    const baseLat = 24.7136;
    const baseLng = 46.6753;
    const lat = (baseLat + (Math.random() * 0.05 - 0.025)).toFixed(5);
    const lng = (baseLng + (Math.random() * 0.05 - 0.025)).toFixed(5);

    const alert = {
        unitId: unitId,
        substanceName: alertType.name,
        severity: alertType.severity,
        confidenceScore: (Math.random() * 0.2 + 0.8).toFixed(2), // ثقة عالية (80% - 100%)
        timestamp: new Date().toLocaleTimeString('ar-SA', { timeStyle: 'medium', hour12: false }) + ' ' + new Date().toLocaleDateString('ar-SA'),
        location: `Lat: ${lat}, Lng: ${lng}`,
        
        // **البيانات الجديدة**
        sensorType: alertType.sensor,
        licensePlate: generateLicensePlate()
    };
    
    console.log(`[SIMULATOR] Sending alert from ${alert.unitId}: ${alert.substanceName}`);
    return alert;
}

// إرسال تنبيه كل 3 ثوانٍ
setInterval(() => {
    const alert = generateRandomAlert();
    socket.emit('newAlert', alert);
}, 3000); 

socket.on('connect', () => {
    console.log('[SIMULATOR] Connected to server.');
});

socket.on('disconnect', () => {
    console.warn('[SIMULATOR] Disconnected from server.');
});