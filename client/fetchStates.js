const https = require('https');
const fs = require('fs');

const url = 'https://raw.githubusercontent.com/sab99r/Indian-States-And-Districts/master/states-and-districts.json';
const dest = 'c:\\Users\\Pankaj Rao\\BloodBridge\\client\\src\\data\\states.json';

// Make sure data folder exists
const dir = 'c:\\Users\\Pankaj Rao\\BloodBridge\\client\\src\\data';
if (!fs.existsSync(dir)){
    fs.mkdirSync(dir, { recursive: true });
}

https.get(url, (res) => {
    let data = '';
    res.on('data', (chunk) => {
        data += chunk;
    });
    res.on('end', () => {
        // Quick validation before saving
        const parsed = JSON.parse(data);
        fs.writeFileSync(dest, JSON.stringify(parsed, null, 2));
        console.log('Successfully saved to states.json');
    });
}).on('error', (err) => {
    console.error('Error fetching:', err.message);
});
