import axios from 'axios';

// 创建API实例
const api = axios.create({
    baseURL: process.env.REACT_APP_API_URL || 'http://localhost:3000/api',
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
    },
});

// 请求拦截器
api.interceptors.request.use(
    (config) => {
        // 添加认证token
        const token = localStorage.getItem('auth_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// 响应拦截器
api.interceptors.response.use(
    (response) => {
        return response;
    },
    (error) => {
        if (error.response?.status === 401) {
            // 清除认证信息
            localStorage.removeItem('auth_token');
            localStorage.removeItem('user_info');
            
            // 重定向到登录页
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// API服务函数
export const calculationService = {
    // 计算购房费用
    calculate: (data: any) => api.post('/calculations', data),
    
    // 获取计算历史
    getHistory: (params?: any) => api.get('/calculations', { params }),
    
    // 获取单个计算记录
    getCalculation: (id: string) => api.get(`/calculations/${id}`),
    
    // 更新计算记录
    updateCalculation: (id: string, data: any) => api.put(`/calculations/${id}`, data),
    
    // 删除计算记录
    deleteCalculation: (id: string) => api.delete(`/calculations/${id}`),
};

export const cityService = {
    // 获取城市列表
    getCities: () => api.get('/cities'),
    
    // 获取城市政策
    getCityPolicy: (cityCode: string) => api.get(`/cities/${cityCode}`),
};

export const userService = {
    // 用户注册
    register: (data: any) => api.post('/users/register', data),
    
    // 用户登录
    login: (data: any) => api.post('/users/login', data),
    
    // 获取用户信息
    getProfile: () => api.get('/users/profile'),
    
    // 更新用户信息
    updateProfile: (data: any) => api.put('/users/profile', data),
};

export const reportService = {
    // 生成PDF报告
    generatePDF: (calculationId: string) => api.post(`/reports/pdf`, { calculationId }),
    
    // 生成Excel报告
    generateExcel: (calculationId: string) => api.post(`/reports/excel`, { calculationId }),
};

export default api;