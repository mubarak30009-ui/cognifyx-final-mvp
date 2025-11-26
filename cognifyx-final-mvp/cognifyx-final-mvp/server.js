const express = require('express');
const app = express();
const http = require('http').createServer(app);
const io = require('socket.io')(http); 
const path = require('path');

const PORT = 3001;

// تقديم الملفات الثابتة من مجلد public
app.use(express.static(path.join(__dirname, 'public')));

// مسار الصفحة الرئيسية
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ==========================================================
// تهيئة Socket.io للاتصال المباشر
// ==========================================================
io.on('connection', (socket) => {
  console.log('A user connected');

  socket.on('disconnect', () => {
    console.log('User disconnected');
  });
});


// ==========================================================
// محاكاة إطلاق التنبيهات المباشرة وتتبع الوحدات (Simulation)
// ==========================================================

// قائمة لأنواع التنبيهات لاختبار جميع الفلاتر
const ALERT_TYPES = [
    { type: 'High', name: 'متفجرات', sensor: 'Detector A', unit: 'CX-Unit-001' },
    { type: 'Medium', name: 'مواد سامة', sensor: 'Detector B', unit: 'CX-Unit-002' },
    { type: 'Low', name: 'معدات مراقبة', sensor: 'Sensor X', unit: 'CX-Unit-003' },
    { type: 'High', name: 'مخدرات سائلة', sensor: 'Detector C', unit: 'CX-Unit-004' },
    { type: 'Medium', name: 'مواد مشعة', sensor: 'Detector D', unit: 'CX-Unit-005' },
    { type: 'Low', name: 'جهاز تخريب', sensor: 'Sensor Y', unit: 'CX-Unit-006' }
];

// الحالة الحالية للوحدة التي نتتبعها
let currentUnitLocation = {
    unitId: 'CX-Unit-001',
    lat: 24.7136, 
    lng: 46.6753
};

// وظيفة لتوليد بيانات تنبيه عشوائية
function generateRandomAlert() {
    const alertConfig = ALERT_TYPES[Math.floor(Math.random() * ALERT_TYPES.length)];
    
    // توليد إحداثيات عشوائية ضمن منطقة الرياض
    const baseLat = 24.7136; 
    const baseLng = 46.6753; 
    
    // انحراف بسيط (لجعل النقاط قريبة ولكن مختلفة)
    const latOffset = (Math.random() * 0.05) - 0.025; 
    const lngOffset = (Math.random() * 0.05) - 0.025; 

    const lat = (baseLat + latOffset).toFixed(4);
    const lng = (baseLng + lngOffset).toFixed(4);

    // توليد ثقة عشوائية بناءً على الخطورة
    let minConf, maxConf;
    if (alertConfig.type === 'High') {
        minConf = 80; maxConf = 98;
    } else if (alertConfig.type === 'Medium') {
        minConf = 60; maxConf = 85;
    } else {
        minConf = 45; maxConf = 70;
    }
    const confidence = Math.floor(Math.random() * (maxConf - minConf + 1)) + minConf;

    // توليد لوحات مركبات عشوائية
    const licensePlates = ['AAS-1020', 'BBH-3450', 'CCT-6780', 'DDR-9010', 'EEY-2340', 'FFZ-5678'];
    const randomPlate = licensePlates[Math.floor(Math.random() * licensePlates.length)];

    const now = new Date();
    const timestamp = `${now.toLocaleTimeString('ar-SA')} ${now.toLocaleDateString('ar-SA')}`;

    return {
        timestamp: timestamp,
        unitId: alertConfig.unit,
        severity: alertConfig.type, 
        sensorType: alertConfig.sensor,
        substanceName: alertConfig.name,
        confidenceScore: `${confidence}%`,
        licensePlate: randomPlate,
        location: `Lat: ${lat}, Lng: ${lng}`
    };
}

// إرسال تنبيه جديد وتحديث موقع الوحدة كل 3 ثوانٍ
setInterval(() => {
    // 1. إرسال التنبيه
    const newAlert = generateRandomAlert();
    io.emit('newAlert', newAlert); 
    console.log(`[SIMULATION] Alert Sent: ${newAlert.substanceName} (${newAlert.severity})`);

    // 2. محاكاة تحرك الوحدة CX-Unit-001
    currentUnitLocation.lat += (Math.random() * 0.0005) - 0.00025; 
    currentUnitLocation.lng += (Math.random() * 0.0005) - 0.00025; 

    // إرسال تحديث موقع الوحدة إلى العميل
    io.emit('unitLocationUpdate', currentUnitLocation); 
    
}, 3000);

// ==========================================================
// بدء تشغيل الخادم
// ==========================================================
http.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});