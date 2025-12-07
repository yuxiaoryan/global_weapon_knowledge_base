import React, { useState } from 'react';
import { api } from '../api/http.jsx';
import RegisterModal from './RegisterModal.jsx';
import LoginModal from './LoginModal.jsx';

export default function LoginRegisterModal({ onClose }) {
    const [activeTab, setActiveTab] = useState('login'); // login | register

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40"
            onClick={onClose}
        >
            <div
                className="bg-white rounded-xl p-6 w-96 shadow-2xl"
                onClick={(e) => e.stopPropagation()}
            >
                {/* 顶部栏：tabs 左侧，取消按钮右侧 */}
                <div className="flex items-center justify-between mb-4 border-b">
                    {/* 登录 / 注册切换 */}
                    <div className="flex">
                        <button
                            onClick={() => setActiveTab('login')}
                            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'login'
                                ? 'border-blue-600 text-blue-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700'
                                }`}
                        >
                            登录
                        </button>
                        <button
                            onClick={() => setActiveTab('register')}
                            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'register'
                                ? 'border-blue-600 text-blue-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700'
                                }`}
                        >
                            注册
                        </button>
                    </div>

                    {/* 取消小圆圈 × */}
                    <button
                        onClick={onClose}
                        className="w-6 h-6 rounded-full bg-gray-200 hover:bg-gray-300
             flex items-center justify-center text-blue-600
             text-sm leading-none focus:outline-none"
                        aria-label="关闭"
                    >
                        ×
                    </button>
                </div>

                {/* 表单区域 */}
                {activeTab === 'login' && <LoginModal onSuccess={() => {

                }} />}
                {activeTab === 'register' && <RegisterModal />}
            </div>
        </div>
    );
}