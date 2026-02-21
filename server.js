// =========================================
// MULTI-BANK SERVER - 10 BANKS
// Kết nối API thứ 3 để find bank
// =========================================

const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const axios = require('axios');
const cors = require('cors');
const dotenv = require('dotenv');
const jwt = require('jsonwebtoken');

// Load environment variables
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// =========================================
// CẤU HÌNH API THỨ 3 (THAY ĐỔI THEO API CỦA BẠN)
// =========================================
const THIRD_PARTY_API = {
    baseURL: process.env.THIRD_PARTY_URL || 'https://api.banklookup.vn',
    token: process.env.THIRD_PARTY_TOKEN || 'your_api_token_here',
    timeout: parseInt(process.env.THIRD_PARTY_TIMEOUT) || 10000,
    endpoints: {
        lookup: process.env.THIRD_PARTY_LOOKUP_ENDPOINT || '/api/v1/find-bank-account'
    }
};

// =========================================
// 10 NGÂN HÀNG VỚI PORTS CHUẨN
// =========================================
const BANKS = {
    // 1. ACB
    ACB: {
        id: 'ACB',
        name: 'ACB',
        apiPort: parseInt(process.env.ACB_API_PORT) || 1234,
        wsPort: parseInt(process.env.ACB_WS_PORT) || 4321,
        bin: process.env.ACB_BIN || '970416',
        shortName: 'ACB',
        users: {
            '1': { 
                phone: '1', 
                password: '1', 
                name: 'ACB User', 
                balance: 1000000000,
                accountNo: '0606'
            }
        }
    },
    // 2. MB
    MB: {
        id: 'MB',
        name: 'MB Bank',
        apiPort: parseInt(process.env.MB_API_PORT) || 1235,
        wsPort: parseInt(process.env.MB_WS_PORT) || 4322,
        bin: process.env.MB_BIN || '970422',
        shortName: 'MB',
        users: {
            '1': { 
                phone: '1', 
                password: '1', 
                name: 'MB User', 
                balance: 2000000000,
                accountNo: '123456'
            }
        }
    },
    // 3. Techcombank
    TCB: {
        id: 'TCB',
        name: 'Techcombank',
        apiPort: parseInt(process.env.TCB_API_PORT) || 1236,
        wsPort: parseInt(process.env.TCB_WS_PORT) || 4323,
        bin: process.env.TCB_BIN || '970407',
        shortName: 'TCB',
        users: {
            '1': { 
                phone: '1', 
                password: '1', 
                name: 'Techcombank User', 
                balance: 1500000000,
                accountNo: '888888'
            }
        }
    },
    // 4. Vietcombank
    VCB: {
        id: 'VCB',
        name: 'Vietcombank',
        apiPort: parseInt(process.env.VCB_API_PORT) || 1237,
        wsPort: parseInt(process.env.VCB_WS_PORT) || 4324,
        bin: process.env.VCB_BIN || '970436',
        shortName: 'VCB',
        users: {
            '1': { 
                phone: '1', 
                password: '1', 
                name: 'Vietcombank User', 
                balance: 3000000000,
                accountNo: '999999'
            }
        }
    },
    // 5. VietinBank
    VTB: {
        id: 'VTB',
        name: 'VietinBank',
        apiPort: parseInt(process.env.VTB_API_PORT) || 1238,
        wsPort: parseInt(process.env.VTB_WS_PORT) || 4325,
        bin: process.env.VTB_BIN || '970415',
        shortName: 'VTB',
        users: {
            '1': { 
                phone: '1', 
                password: '1', 
                name: 'VietinBank User', 
                balance: 2500000000,
                accountNo: '777777'
            }
        }
    },
    // 6. BIDV
    BIDV: {
        id: 'BIDV',
        name: 'BIDV',
        apiPort: parseInt(process.env.BIDV_API_PORT) || 1239,
        wsPort: parseInt(process.env.BIDV_WS_PORT) || 4326,
        bin: process.env.BIDV_BIN || '970418',
        shortName: 'BIDV',
        users: {
            '1': { 
                phone: '1', 
                password: '1', 
                name: 'BIDV User', 
                balance: 1800000000,
                accountNo: '555555'
            }
        }
    },
    // 7. Sacombank
    STB: {
        id: 'STB',
        name: 'Sacombank',
        apiPort: parseInt(process.env.STB_API_PORT) || 1240,
        wsPort: parseInt(process.env.STB_WS_PORT) || 4327,
        bin: process.env.STB_BIN || '970403',
        shortName: 'STB',
        users: {
            '1': { 
                phone: '1', 
                password: '1', 
                name: 'Sacombank User', 
                balance: 1200000000,
                accountNo: '444444'
            }
        }
    },
    // 8. VIB
    VIB: {
        id: 'VIB',
        name: 'VIB',
        apiPort: parseInt(process.env.VIB_API_PORT) || 1241,
        wsPort: parseInt(process.env.VIB_WS_PORT) || 4328,
        bin: process.env.VIB_BIN || '970441',
        shortName: 'VIB',
        users: {
            '1': { 
                phone: '1', 
                password: '1', 
                name: 'VIB User', 
                balance: 900000000,
                accountNo: '111111'
            }
        }
    },
    // 9. HDBank
    HDB: {
        id: 'HDB',
        name: 'HDBank',
        apiPort: parseInt(process.env.HDB_API_PORT) || 1242,
        wsPort: parseInt(process.env.HDB_WS_PORT) || 4329,
        bin: process.env.HDB_BIN || '970437',
        shortName: 'HDB',
        users: {
            '1': { 
                phone: '1', 
                password: '1', 
                name: 'HDBank User', 
                balance: 1100000000,
                accountNo: '222222'
            }
        }
    },
    // 10. SHB
    SHB: {
        id: 'SHB',
        name: 'SHB',
        apiPort: parseInt(process.env.SHB_API_PORT) || 1243,
        wsPort: parseInt(process.env.SHB_WS_PORT) || 4330,
        bin: process.env.SHB_BIN || '970443',
        shortName: 'SHB',
        users: {
            '1': { 
                phone: '1', 
                password: '1', 
                name: 'SHB User', 
                balance: 950000000,
                accountNo: '333333'
            }
        }
    }
};

// =========================================
// MIDDLEWARE XÁC THỰC TOKEN
// =========================================
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (!token) {
        return res.status(401).json({ error: 'No token provided' });
    }
    
    try {
        // Trong thực tế, verify JWT ở đây
        // const decoded = jwt.verify(token, process.env.JWT_SECRET);
        // req.user = decoded;
        
        // Tạm thời cho phép tất cả token
        next();
    } catch (err) {
        return res.status(403).json({ error: 'Invalid token' });
    }
}

// =========================================
// MAIN API - PORT 80
// =========================================

// Settings (giống Python)
app.post('/settings', (req, res) => {
    res.json({
        "status": "success",
        "payload": {
            "ts": 1766312829
        }
    });
});

// Login
app.post('/api/:bankId/auth/login', (req, res) => {
    const { bankId } = req.params;
    const { phone, password, type, name, otp } = req.body;
    
    // Tìm bank theo ID (không phân biệt hoa thường)
    const bankKey = Object.keys(BANKS).find(key => 
        key.toLowerCase() === bankId.toLowerCase() || 
        BANKS[key].shortName.toLowerCase() === bankId.toLowerCase()
    );
    
    if (!bankKey) {
        return res.status(404).json({ error: 'Bank not found' });
    }
    
    const bank = BANKS[bankKey];
    const user = bank.users[phone];
    
    if (user && user.password === password) {
        // Tạo token
        const token = jwt.sign(
            { 
                id: phone, 
                bankId: bankKey,
                name: user.name 
            },
            process.env.JWT_SECRET || 'your-secret-key',
            { expiresIn: '24h' }
        );
        
        res.json({
            "authorization": {
                "token": token
            },
            "data": {
                "id": parseInt(phone),
                "user_name": user.name,
                "active_bank_acount": {
                    "account_balance": user.balance,
                    "account_number": user.accountNo
                }
            }
        });
    } else {
        res.status(401).json({ error: 'Invalid credentials' });
    }
});

// User bank account
app.get('/api/:bankId/app/user-bank-account', authenticateToken, (req, res) => {
    const { bankId } = req.params;
    
    const bankKey = Object.keys(BANKS).find(key => 
        key.toLowerCase() === bankId.toLowerCase() || 
        BANKS[key].shortName.toLowerCase() === bankId.toLowerCase()
    );
    
    if (!bankKey) {
        return res.status(404).json({ error: 'Bank not found' });
    }
    
    const bank = BANKS[bankKey];
    
    res.json({
        "data": {
            "name": bank.name,
            "bank_number": bank.users['1'].accountNo,
            "account_balance": bank.users['1'].balance
        }
    });
});

// Transfer
app.post('/api/:bankId/app/transfer', authenticateToken, (req, res) => {
    const { bankId } = req.params;
    const { recipient_name, recipient_account_number, amount, note } = req.body;
    
    const bankKey = Object.keys(BANKS).find(key => 
        key.toLowerCase() === bankId.toLowerCase() || 
        BANKS[key].shortName.toLowerCase() === bankId.toLowerCase()
    );
    
    if (!bankKey) {
        return res.status(404).json({ error: 'Bank not found' });
    }
    
    const bank = BANKS[bankKey];
    
    // Trừ tiền
    bank.users['1'].balance -= amount;
    
    res.json({
        "data": {
            "transaction_info": {
                "transaction_code": `${bankKey}${Date.now()}`,
                "amount": amount,
                "account_balance": bank.users['1'].balance,
                "recipient_name": recipient_name,
                "recipient_account": recipient_account_number,
                "note": note,
                "time": new Date().toISOString()
            }
        }
    });
});

// =========================================
// FIND BANK SERVERS - MỖI BANK 1 PORT RIÊNG
// =========================================
Object.keys(BANKS).forEach(bankKey => {
    const bank = BANKS[bankKey];
    
    // Tạo server riêng cho mỗi bank
    const bankApp = express();
    bankApp.use(express.json());
    
    // Auth middleware cho find_bank
    bankApp.use((req, res, next) => {
        const auth = req.headers['authorization'];
        if (!auth || !auth.startsWith('Bearer ')) {
            return res.status(401).json({ error: 'Unauthorized' });
        }
        req.bank = bank;
        next();
    });
    
    // FIND BANK - Gọi API thứ 3
    bankApp.post('/api/app/find_bank', async (req, res) => {
        const { bin, accountNumber } = req.body;
        
        console.log(`\n🔍 [${bank.name}] Find bank request:`);
        console.log(`   Bin: ${bin}, Account: ${accountNumber}`);
        console.log(`   Calling 3rd party API: ${THIRD_PARTY_API.baseURL}`);
        
        try {
            // Gọi API thứ 3
            const response = await axios({
                method: 'post',
                url: THIRD_PARTY_API.baseURL + THIRD_PARTY_API.endpoints.lookup,
                data: {
                    bin: bin,
                    account_number: accountNumber
                },
                headers: {
                    'Authorization': `Bearer ${THIRD_PARTY_API.token}`,
                    'Content-Type': 'application/json'
                },
                timeout: THIRD_PARTY_API.timeout
            });
            
            // API thứ 3 trả về
            const { account_name, fee } = response.data;
            
            console.log(`✅ ${bank.name} found: ${account_name}`);
            
            // Trả về cho app theo format Python
            res.json({
                "data": {
                    "accountName": account_name,
                    "fee": fee || 5000
                }
            });
            
        } catch (error) {
            console.error(`❌ Error calling 3rd party API:`, error.message);
            
            // FALLBACK: Dùng mock data nếu API lỗi
            const mockAccounts = {
                '970416': { // ACB
                    '0606': 'MAT TRAN TO QUOC VIET NAM - BAN VAN DONG CUU TRO TRUNG UONG',
                    'default': 'ACB ACCOUNT'
                },
                '970422': { // MB
                    '123456': 'CONG TY CO PHAN DAU TU VA PHAT TRIEN',
                    'default': 'MB ACCOUNT'
                },
                '970407': { // TCB
                    '888888': 'CONG TY TNHH TECHCOMBANK',
                    'default': 'TECHCOMBANK ACCOUNT'
                },
                '970436': { // VCB
                    '999999': 'CONG TY CO PHAN VIETCOMBANK',
                    'default': 'VIETCOMBANK ACCOUNT'
                },
                'default': 'CHU TAI KHOAN'
            };
            
            const accountName = mockAccounts[bin]?.[accountNumber] || 
                               mockAccounts[bin]?.default || 
                               mockAccounts.default;
            
            res.json({
                "data": {
                    "accountName": accountName,
                    "fee": 5000
                }
            });
        }
    });
    
    // Start server trên port riêng
    const bankServer = http.createServer(bankApp);
    bankServer.listen(bank.apiPort, '0.0.0.0', () => {
        console.log(`✅ ${bank.name} Find Bank API: http://0.0.0.0:${bank.apiPort}`);
    });
    
    // Xử lý lỗi
    bankServer.on('error', (err) => {
        if (err.code === 'EADDRINUSE') {
            console.error(`❌ Port ${bank.apiPort} already in use for ${bank.name}`);
        } else {
            console.error(`❌ Error on port ${bank.apiPort}:`, err.message);
        }
    });
});

// =========================================
// WEBSOCKET SERVERS - MỖI BANK 1 PORT RIÊNG
// =========================================
Object.keys(BANKS).forEach(bankKey => {
    const bank = BANKS[bankKey];
    
    const wss = new WebSocket.Server({ port: bank.wsPort });
    
    wss.on('connection', (ws, req) => {
        const clientIp = req.socket.remoteAddress;
        console.log(`🔵 [${bank.name}] WebSocket connected from ${clientIp} on port ${bank.wsPort}`);
        
        // Gửi welcome message
        ws.send(JSON.stringify({
            type: 'connected',
            bank: bank.name,
            bankId: bankKey,
            port: bank.wsPort,
            time: Date.now(),
            message: `Connected to ${bank.name} WebSocket Server`
        }));
        
        // Xử lý message từ client
        ws.on('message', (message) => {
            try {
                const data = JSON.parse(message.toString());
                console.log(`📨 [${bank.name}] Received:`, data);
                
                // Xử lý các loại message
                if (data.type === 'ping') {
                    ws.send(JSON.stringify({
                        type: 'pong',
                        time: Date.now()
                    }));
                } else if (data.type === 'get_balance') {
                    ws.send(JSON.stringify({
                        type: 'balance',
                        balance: bank.users['1'].balance,
                        accountNo: bank.users['1'].accountNo
                    }));
                } else {
                    // Echo message
                    ws.send(JSON.stringify({
                        type: 'echo',
                        original: data,
                        bank: bank.name,
                        received: Date.now()
                    }));
                }
            } catch (e) {
                // Nếu không phải JSON, gửi echo text
                console.log(`📨 [${bank.name}] Raw message:`, message.toString());
                ws.send(`Echo from ${bank.name}: ${message}`);
            }
        });
        
        ws.on('close', () => {
            console.log(`🔴 [${bank.name}] WebSocket disconnected from port ${bank.wsPort}`);
        });
        
        ws.on('error', (error) => {
            console.error(`❌ [${bank.name}] WebSocket error:`, error.message);
        });
    });
    
    console.log(`✅ ${bank.name} WebSocket: ws://0.0.0.0:${bank.wsPort}`);
});

// =========================================
// HEALTH CHECK ENDPOINT
// =========================================
app.get('/health', (req, res) => {
    res.json({
        status: 'OK',
        time: Date.now(),
        banks: Object.keys(BANKS).length,
        thirdPartyAPI: THIRD_PARTY_API.baseURL
    });
});

// =========================================
// START MAIN SERVER (PORT 80)
// =========================================
const MAIN_PORT = process.env.PORT || 80;
const mainServer = http.createServer(app);

mainServer.listen(MAIN_PORT, '0.0.0.0', () => {
    console.log('\n' + '='.repeat(70));
    console.log('🚀 MULTI-BANK SERVER STARTED SUCCESSFULLY');
    console.log('='.repeat(70));
    console.log(`📡 Main API: http://0.0.0.0:${MAIN_PORT}`);
    console.log(`🔌 3rd Party API: ${THIRD_PARTY_API.baseURL}`);
    console.log(`🕒 Time: ${new Date().toLocaleString()}`);
    console.log('='.repeat(70));
    
    console.log('\n📋 DANH SÁCH 10 NGÂN HÀNG:');
    console.log('='.repeat(70));
    console.log('STT | Bank         | Find Bank Port | WebSocket Port | Bin');
    console.log('-' .repeat(70));
    
    let index = 1;
    Object.keys(BANKS).forEach(bankKey => {
        const bank = BANKS[bankKey];
        console.log(`${index.toString().padEnd(3)} | ${bank.name.padEnd(12)} | ${bank.apiPort.toString().padEnd(14)} | ${bank.wsPort.toString().padEnd(14)} | ${bank.bin}`);
        index++;
    });
    
    console.log('='.repeat(70));
    console.log('\n🔥 CÁC PORT ĐANG CHẠY:');
    console.log(`   - Main API: ${MAIN_PORT}`);
    console.log(`   - Find Bank APIs: 1234 → 1243`);
    console.log(`   - WebSockets: 4321 → 4330`);
    console.log('='.repeat(70) + '\n');
});

// Xử lý lỗi main server
mainServer.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        console.error(`❌ Port ${MAIN_PORT} already in use!`);
        console.log('   Try: sudo kill $(sudo lsof -t -i:80)');
    } else {
        console.error('❌ Main server error:', err.message);
    }
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n👋 Shutting down servers...');
    mainServer.close();
    Object.keys(BANKS).forEach(bankKey => {
        const bank = BANKS[bankKey];
        console.log(`   Closing ${bank.name} ports...`);
    });
    process.exit(0);
});

// Export cho testing
module.exports = { app, BANKS, THIRD_PARTY_API };