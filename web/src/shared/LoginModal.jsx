import React, { useState } from 'react';
import { api } from '../api/http.jsx';
import { useUser } from '../contexts/UserContext.jsx';
export default function LoginModal({ onSuccess }) {
    const [userName, setUserName] = useState('');
    const [pwd, setPwd] = useState('');
    const [loading, setLoading] = useState(false);
    const { user, setUser } = useUser();
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!userName.trim() || !pwd.trim()) return alert('请输入用户名和密码');
        setLoading(true);
        try {
            const res = await api.usersLogin(userName.trim(), pwd.trim());
            // 假设后端返回 { token: 'xxx' }
            localStorage.setItem('token', res.token);
            setUser(res);
            onSuccess?.();          // 通知父级关闭弹窗或跳转
            window.location.reload()
        } catch (err) {
            alert(err.message || '登录失败');
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-3">
            <input
                type="text"
                placeholder="用户名"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900 placeholder-gray-300 focus:outline-none focus:ring-1 focus:ring-blue-600"
            />
            <input
                type="password"
                placeholder="密码"
                value={pwd}
                onChange={(e) => setPwd(e.target.value)}
                className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900 placeholder-gray-300 focus:outline-none focus:ring-1 focus:ring-blue-600"
            />
            <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 text-white rounded py-2 hover:bg-blue-700 transition-colors disabled:opacity-60"
            >
                {loading ? '登录中…' : '登录'}
            </button>
        </form>
    );
}