import React, { useState } from 'react';
import { api } from '../api/http.jsx';
import { useUser } from '../contexts/UserContext.jsx';

export default function RegisterModal({ onClose }) {

    const { user, setUser } = useUser();
    const [userName, setUserName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [password2, setPassword2] = useState('');

    const [userBlur, setUserBlur] = useState(false);
    const [emailBlur, setEmailBlur] = useState(false);
    const [pwdBlur, setPwdBlur] = useState(false);
    const [pwd2Blur, setPwd2Blur] = useState(false);

    const userRegex = /^[A-Za-z0-9_]+$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const pwdRegex = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z0-9]).{6,}$/;

    const userOk = userRegex.test(userName);
    const emailOk = emailRegex.test(email);
    const pwdOk = pwdRegex.test(password);
    const pwd2Ok = password === password2 && pwdOk;


    const handleRegister = async (e) => {
        e.preventDefault();
        try {
            const res = await api.usersRegister(userName, password, email)
            setUser(res.data)
            const res2 = await api.usersLogin(userName, password)
        } catch (err) {
            console.error(err);
            alert('请求失败：' + err.message);
        } finally {

        }
    }
    return (
        <form
            onSubmit={(e) => {
                e.preventDefault();
                // 统一再校验一次
                if (!emailOk || !userOk || !pwdOk || !pwd2Ok) return;
                // TODO: 调接口
                console.log('注册提交', { userID: userName, email, password });
            }}
        >
            {/* 用户名 */}
            <div className="mb-2">
                <input
                    type="text"
                    placeholder="用户名（仅字母和数字）"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    onBlur={() => setUserBlur(true)}
                    className={`w-full border rounded px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-600 ${userBlur && !userOk ? 'border-red-500' : 'border-gray-300'
                        } text-gray-900 placeholder-gray-300`}
                />
                {userBlur && !userOk && (
                    <p className="text-xs text-red-500 mt-1">用户名只能包含字母、数字和下划线</p>
                )}
            </div>

            {/* 邮箱 */}
            <div className="mb-2">
                <input
                    type="email"
                    placeholder="邮箱"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onBlur={() => setEmailBlur(true)}
                    className={`w-full border rounded px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-600 ${emailBlur && !emailOk ? 'border-red-500' : 'border-gray-300'
                        } text-gray-900 placeholder-gray-300`}
                />
                {emailBlur && !emailOk && (
                    <p className="text-xs text-red-500 mt-1">邮箱格式不正确</p>
                )}
            </div>

            {/* 密码 */}
            <div className="mb-2">
                <input
                    type="password"
                    placeholder="设置密码（≥6位，含数字、字母、标点）"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onBlur={() => setPwdBlur(true)}
                    className={`w-full border rounded px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-600 ${pwdBlur && !pwdOk ? 'border-red-500' : 'border-gray-300'
                        } text-gray-900 placeholder-gray-300`}
                />
                {pwdBlur && !pwdOk && (
                    <p className="text-xs text-red-500 mt-1">密码长度≥6且必须包含数字、字母、标点符号</p>
                )}
            </div>

            {/* 确认密码 */}
            <div className="mb-3">
                <input
                    type="password"
                    placeholder="确认密码"
                    value={password2}
                    onChange={(e) => setPassword2(e.target.value)}
                    onBlur={() => setPwd2Blur(true)}
                    className={`w-full border rounded px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-600 ${pwd2Blur && !pwd2Ok ? 'border-red-500' : 'border-gray-300'
                        } text-gray-900 placeholder-gray-300`}
                />
                {pwd2Blur && !pwd2Ok && (
                    <p className="text-xs text-red-500 mt-1">两次密码不一致</p>
                )}
            </div>

            <div className="flex gap-3">
                <button
                    type="submit"
                    onClick={handleRegister}
                    disabled={!emailOk || !userOk || !pwdOk || !pwd2Ok}
                    className={`flex-1 rounded py-2 text-white transition-colors ${!emailOk || !userOk || !pwdOk || !pwd2Ok
                        ? 'bg-blue-300 cursor-not-allowed'
                        : 'bg-blue-600 hover:bg-blue-700'
                        }`}
                >
                    注册
                </button>
            </div>
        </form>
    );
}