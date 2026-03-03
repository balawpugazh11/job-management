const mysql = require('mysql2');
const pws = ['', 'root', 'mysql', 'admin', 'password', '1234', '12345', '123456', 'qwerty', 'Rebelitech', 'root123', 'admin123'];

async function test() {
  for (let pw of pws) {
    try {
      await new Promise((resolve, reject) => {
        const con = mysql.createConnection({
            host: 'localhost',
            user: 'root',
            password: pw
        });
        con.connect(err => {
            if (err) return reject(err);
            console.log('SUCCESS with password:', pw === '' ? '<empty>' : pw);
            con.end();
            resolve();
        });
      });
      return; 
    } catch (e) {
      if (!e.message.includes('Access denied')) {
        console.log('Error with', pw, ':', e.message);
      }
    }
  }
  console.log('Failed all passwords');
}
test();
