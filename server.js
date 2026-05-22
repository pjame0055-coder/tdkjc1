const express = require('express');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

// รองรับการรับส่งข้อมูลแบบ JSON และ Form
app.use(express.json());
const bodyParser = require('body-parser');
app.use(bodyParser.urlencoded({ extended: true }));

// ให้เซิร์ฟเวอร์เปิดไฟล์หน้าบ้าน (HTML, รูปภาพ) ในโฟลเดอร์ปัจจุบัน
app.use(express.static(__dirname));

// ฐานข้อมูลจำลอง (ในชีวิตจริงจะเปลี่ยนไปต่อกับ MongoDB หรือแชร์กับแอปอื่น)
let userCredits = {
    "TDKJC_USER": 0 // สมมุติชื่อผู้ใช้ตัวอย่าง มี 0 เครดิต
};

// 1. API สำหรับดึงคะแนนเครดิตปัจจุบันมาโชว์บนเว็บ
app.get('/api/get-credit/:username', (req, res) => {
    const username = req.params.username;
    const credit = userCredits[username] || 0;
    res.json({ username: username, credit: credit });
});

// 2. API สำหรับระบบเติมเงินจริง (เช็คซองของขวัญ TrueMoney Wallet)
app.post('/api/topup', async (req, res) => {
    const { username, walletLink } = req.body;

    if (!username || !walletLink) {
        return res.json({ success: false, message: "กรุณากรอกข้อมูลให้ครบถ้วน" });
    }

    // ตรวจสอบว่าเป็นลิงก์ซองของขวัญ TrueMoney Wallet จริงไหม
    if (!walletLink.includes("gift.truemoney.com/campaign/?v=")) {
        return res.json({ success: false, message: "ลิงก์ซองของขวัญไม่ถูกต้อง" });
    }

    try {
        /* 📌 ส่วนนี้คือจุดเชื่อมต่อระบบเช็คเงินจริง:
        ในความเป็นจริง คุณต้องส่ง walletLink นี้ไปเช็คกับ API ตัวกลาง (เช่น เติมดี, ค่ายสคริปต์) 
        เพื่อให้ระบบบอทวิ่งไปกดรับซองเงินเข้าบัญชีวอลเล็ตของคุณอัตโนมัติ
        */
        
        // สมมุติฐานคำนวณเงินจำลอง: ถ้าระบบตรวจสอบผ่าน (เงินเข้าวอลเล็ตคุณแล้ว)
        // เราจะสกัดเอาจำนวนเงินมาเพิ่มเครดิตให้ลูกค้า ในที่นี้ขอยกตัวอย่างให้ผ่านทันที +10 เครดิต
        const amountReceived = 10; 

        if (!userCredits[username]) {
            userCredits[username] = 0;
        }
        userCredits[username] += amountReceived; // เพิ่มเครดิตเข้าไปในระบบ

        res.json({ 
            success: true, 
            message: `เติมเงินสำเร็จ! ได้รับ ${amountReceived} เครดิต`,
            newCredit: userCredits[username] 
        });

    } catch (error) {
        res.json({ success: false, message: "เกิดข้อผิดพลาดในการตรวจสอบซองเงิน" });
    }
});

// เปิดหน้าแรกด้วยไฟล์ index.html เดิมของคุณ
app.get('*', (path, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Server TDKJC Shop รันแล้วที่พอร์ต ${PORT}`);
});