const express = require('express');
const { User, Role } = require('./database');

const app = express();
app.use(express.json());

// ==========================================
// 1) QUẢN LÝ ROLE (CRUD CƠ BẢN)
// ==========================================

// Lấy danh sách Role
app.get('/roles', async (req, res) => {
    const data = await Role.find();
    res.json(data);
});

// Tạo Role mới
app.post('/roles', async (req, res) => {
    try {
        const doc = await Role.create(req.body);
        res.status(201).json(doc);
    } catch (err) {
        res.status(400).json({ error: "Lỗi tạo Role", detail: err.message });
    }
});

// ==========================================
// 1) QUẢN LÝ USER (CRUD + SOFT DELETE)
// ==========================================

// Read All: Chỉ lấy User chưa bị xóa (deletedAt: null)
app.get('/users', async (req, res) => {
    const list = await User.find({ deletedAt: null }).populate('role');
    res.json(list);
});

// Read One: Tìm theo ID
app.get('/users/:id', async (req, res) => {
    const item = await User.findOne({ _id: req.params.id, deletedAt: null });
    if (!item) return res.status(404).json({ message: "Không tìm thấy" });
    res.json(item);
});

// Update: Cập nhật thông tin
app.put('/users/:id', async (req, res) => {
    const updated = await User.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
});

// Delete: Xóa mềm (Gán thời gian vào deletedAt)
app.delete('/users/:id', async (req, res) => {
    await User.findByIdAndUpdate(req.params.id, { deletedAt: new Date() });
    res.json({ message: "Xóa mềm thành công" });
});

// ==========================================
// 2 & 3) XỬ LÝ TRẠNG THÁI (ENABLE/DISABLE)
// ==========================================

// Hàm xử lý chung để tối ưu code
const patchStatus = async (req, res, target) => {
    const { email, username } = req.body;
    
    // Tìm đúng user dựa trên email + username và chưa bị xóa
    const account = await User.findOneAndUpdate(
        { email, username, deletedAt: null },
        { status: target },
        { new: true }
    );

    if (!account) {
        return res.status(404).json({ error: "Thông tin sai hoặc tài khoản không tồn tại" });
    }
    
    res.json({ 
        msg: `Trạng thái hiện tại: ${target ? 'Đã bật' : 'Đã tắt'}`, 
        data: account 
    });
};

app.post('/enable', (req, res) => patchStatus(req, res, true));
app.post('/disable', (req, res) => patchStatus(req, res, false));

// --- Khởi chạy ---
const PORT = 3000;
app.listen(PORT, () => console.log(`🚀 Server ready at http://localhost:${PORT}`));