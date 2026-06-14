/* ============================================
   快递驿站管理系统 - 公共JavaScript工具库
   包含通用工具函数和API请求封装，便于后端对接
   ============================================ */

// ========== Toast 提示组件 ==========
const Toast = {
    container: null,

    init() {
        if (!this.container) {
            this.container = document.createElement('div');
            this.container.className = 'toast-container';
            document.body.appendChild(this.container);
        }
    },

    show(message, type = 'success', duration = 3000) {
        this.init();

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;

        const iconName = type === 'success' ? 'lucide:check-circle' : 'lucide:alert-circle';

        toast.innerHTML = `
            <iconify-icon class="toast-icon text-xl" icon="${iconName}"></iconify-icon>
            <span>${message}</span>
        `;

        this.container.appendChild(toast);

        setTimeout(() => toast.classList.add('show'), 10);

        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, duration);
    },

    success(message) {
        this.show(message, 'success');
    },

    error(message) {
        this.show(message, 'error');
    }
};

// ========== 日期时间工具 ==========
const DateTime = {
    now() {
        return new Date();
    },

    formatDate(date = new Date()) {
        const d = new Date(date);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    },

    formatTime(date = new Date()) {
        const d = new Date(date);
        const hours = String(d.getHours()).padStart(2, '0');
        const minutes = String(d.getMinutes()).padStart(2, '0');
        const seconds = String(d.getSeconds()).padStart(2, '0');
        return `${hours}:${minutes}:${seconds}`;
    },

    formatFull(date = new Date()) {
        return `${this.formatDate(date)} ${this.formatTime(date)}`;
    },

    formatChinese(date = new Date()) {
        const d = new Date(date);
        const year = d.getFullYear();
        const month = d.getMonth() + 1;
        const day = d.getDate();
        const weekDays = ['日', '一', '二', '三', '四', '五', '六'];
        const weekDay = weekDays[d.getDay()];
        return `${year}年${month}月${day}日 星期${weekDay}`;
    },

    diffHours(startTime, endTime = new Date()) {
        const start = new Date(startTime);
        const end = new Date(endTime);
        return Math.floor((end - start) / (1000 * 60 * 60));
    },

    getOverdueDays(inTime, limitHours = 24) {
        const hours = this.diffHours(inTime);
        if (hours > limitHours) {
            return Math.ceil((hours - limitHours) / 24);
        }
        return 0;
    }
};

// ========== API 请求封装（对接后端 Servlet）==========
const API = {
    baseURL: '/api',

    async request(url, options = {}) {
        const fullUrl = this.baseURL + url;
        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        };

        try {
            if (window.MOCK_MODE) {
                return this.mockResponse(url, options);
            }

            const response = await fetch(fullUrl, config);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || '请求失败');
            }

            return data;
        } catch (error) {
            Toast.error(error.message);
            throw error;
        }
    },

    inbound: {
        async submit(data) {
            return API.request('/inbound', {
                method: 'POST',
                body: JSON.stringify(data)
            });
        },

        async getList(params = {}) {
            const query = new URLSearchParams(params).toString();
            return API.request(`/inbound/list?${query}`);
        }
    },

    outbound: {
        async verifyCode(code) {
            return API.request(`/outbound/verify?code=${code}`);
        },

        async confirm(packageId, fee = 0) {
            return API.request('/outbound/confirm', {
                method: 'POST',
                body: JSON.stringify({ packageId, fee })
            });
        },

        async getList(params = {}) {
            const query = new URLSearchParams(params).toString();
            return API.request(`/outbound/list?${query}`);
        }
    },

    inventory: {
        async getShelfInfo(shelfId) {
            return API.request(`/inventory/shelf/${shelfId}`);
        },

        async submitAudit(data) {
            return API.request('/inventory/audit', {
                method: 'POST',
                body: JSON.stringify(data)
            });
        },

        async getAuditList(params = {}) {
            const query = new URLSearchParams(params).toString();
            return API.request(`/inventory/audit/list?${query}`);
        }
    },

    query: {
        async search(keyword, type = 'id') {
            return API.request(`/query/search?keyword=${keyword}&type=${type}`);
        },

        async getLogistics(packageId) {
            return API.request(`/query/logistics/${packageId}`);
        }
    },

    dashboard: {
        async getStats() {
            return API.request('/dashboard/stats');
        },

        async getRecentInbound(limit = 10) {
            return API.request(`/dashboard/recent?limit=${limit}`);
        }
    },

    send: {
        async submitOrder(data) {
            return API.request('/send/order', {
                method: 'POST',
                body: JSON.stringify(data)
            });
        },

        async submitBatch(dataList) {
            return API.request('/send/batch', {
                method: 'POST',
                body: JSON.stringify({ orders: dataList })
            });
        },

        async getList(params = {}) {
            const query = new URLSearchParams(params).toString();
            return API.request(`/send/list?${query}`);
        },

        async getOrderDetail(orderId) {
            return API.request(`/send/order/${orderId}`);
        }
    },

    reconciliation: {
        async getCompanyList() {
            return API.request('/reconciliation/companies');
        },

        async getStats(data) {
            return API.request('/reconciliation/stats', {
                method: 'POST',
                body: JSON.stringify(data)
            });
        }
    },

    exception: {
        async submit(data) {
            return API.request('/exception/submit', {
                method: 'POST',
                body: JSON.stringify(data)
            });
        },

        async getList(params = {}) {
            const query = new URLSearchParams(params).toString();
            return API.request(`/exception/list?${query}`);
        },

        async reply(id, content) {
            return API.request('/exception/reply', {
                method: 'POST',
                body: JSON.stringify({ id, content })
            });
        },

        async submitFeedback(data) {
            return API.request('/exception/feedback', {
                method: 'POST',
                body: JSON.stringify(data)
            });
        }
    },

    user: {
        async getList(params = {}) {
            const query = new URLSearchParams(params).toString();
            return API.request(`/user/list?${query}`);
        }
    },

    // ========== 模拟数据（开发阶段使用）==========
    mockResponse(url, options) {
        return new Promise((resolve) => {
            setTimeout(() => {
                if (url.includes('/inbound') && options.method === 'POST') {
                    resolve({
                        success: true,
                        data: {
                            shelf: 'B-08',
                            code: '12-3-405'
                        }
                    });
                } else if (url.includes('/outbound/verify')) {
                    resolve({
                        success: true,
                        data: {
                            packageId: 'SF20240518001',
                            phone: '138****8888',
                            receiver: '李*强',
                            shelf: 'B-08',
                            inTime: '2024-05-16 09:00:00',
                            overdueHours: 50,
                            overdueFee: 2.00,
                            status: 'overdue'
                        }
                    });
                } else if (url.includes('/outbound/confirm')) {
                    resolve({ success: true });
                } else if (url.includes('/inventory/shelf')) {
                    resolve({
                        success: true,
                        data: {
                            shelfId: 'B-08',
                            type: '普通区',
                            capacity: 200,
                            used: 145,
                            remaining: 55
                        }
                    });
                } else if (url.includes('/inventory/audit')) {
                    resolve({ success: true });
                } else if (url.includes('/query/search')) {
                    resolve({
                        success: true,
                        data: {
                            packageId: 'SF1423889012',
                            phone: '135****0001',
                            receiver: '王*',
                            shelf: 'B-08',
                            shelfType: '普通区',
                            inTime: '2024-05-18 10:45:00',
                            status: 'storing',
                            code: '12-3-405',
                            storageHours: 6
                        }
                    });
                } else if (url.includes('/dashboard/stats')) {
                    resolve({
                        success: true,
                        data: {
                            todayInbound: 128,
                            pending: 56,
                            overdue: 12,
                            shelfUsage: 78,
                            trend: '+12%'
                        }
                    });
                } else if (url.includes('/user/list')) {
                    const mockUsers = [
                        { id: 1, no: 'U100001', name: 'wzz', phone: '13800138001', password: '123456', address: '北京市朝阳区建国路 88 号', role: 1, status: 1, createTime: '2026-06-12 09:28:05' },
                        { id: 2, no: 'U100002', name: 'wjs', phone: '13900139002', password: '123456', address: '北京市海淀区中关村大街 1',  role: 1, status: 1, createTime: '2026-06-12 09:28:05' },
                        { id: 3, no: 'U100003', name: 'zby', phone: '13700137003', password: '123456', address: '北京市西城区西直门外大街',   role: 1, status: 1, createTime: '2026-06-12 09:28:05' },
                        { id: 4, no: 'U100004', name: 'xrq', phone: '13200165019', password: '123456', address: '',                            role: 1, status: 1, createTime: '2026-06-12 09:28:05' },
                        { id: 5, no: 'C200001', name: '王五', phone: '13600136000', password: '',       address: '北京市东城区东长安街 1 号',  role: 0, status: 1, createTime: '2026-06-12 09:28:05' },
                        { id: 6, no: 'C200002', name: '孙倩', phone: '13500135000', password: '',       address: '',                            role: 0, status: 1, createTime: '2026-06-12 09:28:05' },
                        { id: 7, no: 'C200003', name: '周吉', phone: '13400134000', password: '',       address: '',                            role: 0, status: 1, createTime: '2026-06-12 09:28:05' }
                    ];
                    const urlObj = new URL(url, 'http://localhost');
                    const roleParam = urlObj.searchParams.get('role');
                    let data = mockUsers;
                    if (roleParam !== null) {
                        data = mockUsers.filter(u => u.role === parseInt(roleParam));
                    }
                    resolve({ success: true, data: data });
                } else {
                    resolve({ success: true, data: [] });
                }
            }, 300);
        });
    }
};

// ========== 表单验证工具 ==========
const Validator = {
    isPhone(phone) {
        return /^1[3-9]\d{9}$/.test(phone);
    },

    isPickupCode(code) {
        return /^\d{6}$/.test(code.replace(/-/g, ''));
    },

    isTrackingId(id) {
        return id && id.length >= 5;
    },

    required(value, message = '此字段不能为空') {
        if (!value || (typeof value === 'string' && !value.trim())) {
            Toast.error(message);
            return false;
        }
        return true;
    }
};

// ========== 字符串工具 ==========
const Utils = {
    generatePickupCode() {
        return Math.floor(100000 + Math.random() * 900000).toString();
    },

    formatCode(code) {
        const str = String(code).replace(/\D/g, '');
        if (str.length === 6) {
            return `${str.slice(0, 2)}-${str.slice(2, 3)}-${str.slice(3)}`;
        }
        return code;
    },

    maskPhone(phone) {
        return phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2');
    },

    getShelfByType(type) {
        const prefix = {
            'fresh': 'A',
            'normal': 'B',
            'large': 'C'
        };
        const num = Math.floor(Math.random() * 20) + 1;
        return `${prefix[type] || 'B'}-${String(num).padStart(2, '0')}`;
    },

    getTypeName(type) {
        const names = {
            'fresh': '生鲜',
            'normal': '普通',
            'large': '大件'
        };
        return names[type] || '普通';
    },

    getStatusName(status) {
        const names = {
            'storing': '驿站存件中',
            'taken': '已取件',
            'overdue': '已逾期'
        };
        return names[status] || '未知';
    }
};

// ========== 页面初始化 ==========
document.addEventListener('DOMContentLoaded', () => {
    const dateEl = document.getElementById('current-date');
    if (dateEl) {
        dateEl.textContent = DateTime.formatChinese();
    }

    const currentPath = window.location.pathname;
    const pageName = currentPath.split('/').pop().replace('.html', '');
    const navItem = document.getElementById(`nav-${pageName}`);
    if (navItem) {
        navItem.classList.add('active');
    }
});

window.MOCK_MODE = true;
