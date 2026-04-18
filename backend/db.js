const low = require('lowdb');
const FileSync = require('lowdb/adapters/FileSync');
const path = require('path');

const adapter = new FileSync(path.join(__dirname, 'data', 'db.json'));
const db = low(adapter);

// Initial database setup
db.defaults({ 
    users: [], 
    habits: [
        { id: 'tumbler', name: 'Bawa Tumbler', icon: '🥤', co2: 0.15 },
        { id: 'transport', name: 'Naik Angkutan Umum', icon: '🚌', co2: 1.00 },
        { id: 'lights', name: 'Matikan Lampu', icon: '💡', co2: 0.05 },
        { id: 'bag', name: 'Bawa Tas Belanja', icon: '🛍️', co2: 0.10 },
        { id: 'meal', name: 'Makan Sayur (No Meat)', icon: '🥗', co2: 1.50 },
        { id: 'dryer', name: 'Jemur Pakaian (No Dryer)', icon: '🧺', co2: 1.00 },
        { id: 'shower', name: 'Mandi Singkat (<5 min)', icon: '🚿', co2: 0.50 }
    ],
    logs: [] 
}).write();

module.exports = db;
