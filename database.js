const mongoose = require('mongoose');

// Cấu hình chuỗi kết nối (Connection String)
const MONGODB_URI = 'mongodb://127.0.0.1:27017/LabDB';

// Thiết lập kết nối đến MongoDB
mongoose.connect(MONGODB_URI)
    .then(() => console.log("--- 🟢 Kết nối cơ sở dữ liệu thành công! ---"))
    .catch(err => console.error("--- 🔴 Lỗi kết nối Database:", err.message));

// -----------------------------------------
// 1. Định nghĩa Schema cho vai trò (Role)
// -----------------------------------------
const roleSchema = new mongoose.Schema({
    name: { 
        type: String, 
        unique: true, 
        required: [true, "Tên Role là bắt buộc"] 
    },
    description: { 
        type: String, 
        default: "" 
    }
}, { 
    timestamps: true // Tự động tạo createdAt và updatedAt
});

// -----------------------------------------
// 2. Định nghĩa Schema cho người dùng (User)
// -----------------------------------------
const userSchema = new mongoose.Schema({
    username: { type: String, unique: true, required: true },
    password: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    fullName: { type: String, default: "" },
    avatarUrl: { 
        type: String, 
        default: "https://i.sstatic.net/l6OHf.png" 
    },
    status: { 
        type: Boolean, 
        default: false 
    },
    // Tham chiếu đến bảng Role (ObjectID)
    role: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'Role' 
    },
    loginCount: { 
        type: Number, 
        default: 0, 
        min: 0 
    },
    // Thuộc tính phục vụ chức năng "Xóa mềm"
    deletedAt: { 
        type: Date, 
        default: null 
    }
}, { 
    timestamps: true 
});

// Khởi tạo các Model
const Role = mongoose.model('Role', roleSchema);
const User = mongoose.model('User', userSchema);

// Xuất các Model để file app.js sử dụng
module.exports = { Role, User };