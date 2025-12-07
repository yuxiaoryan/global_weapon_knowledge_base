import React, { useState, useRef, useEffect } from 'react';
import { useUser } from '../contexts/UserContext.jsx';
import { removeToken } from '../api/http.jsx';
import { useNavigate } from 'react-router-dom';

export default function UserBadge() {
    const { user, setUser } = useUser();
    const navigate = useNavigate();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const menuRef = useRef(null);

    // 处理点击外部关闭菜单
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setIsMenuOpen(false);
            }
        };

        if (isMenuOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isMenuOpen]);

    const handleMenuItemClick = (action) => {
        console.log(`执行操作: ${action}`);
        setIsMenuOpen(false);
        if (action === 'logout') {
            setUser({ username: "" })
            removeToken()
            window.location.reload()


        } else if (action === 'profile') {
            navigate('/user');
        }
        // 这里可以根据不同的 action 执行不同的逻辑
        // 例如：if (action === 'logout') { handleLogout(); }
    };

    const menuItems = [
        { id: 'profile', label: '个人资料', },
        { id: 'logout', label: '退出登录' },
    ];

    return (
        <div className="relative" ref={menuRef}>
            {/* 用户徽章 */}
            <div
                className="
                    flex items-center gap-2
                    px-4 py-2 rounded-full
                    bg-white bg-opacity-20
                    cursor-pointer
                    transition-all duration-200
                    hover:bg-opacity-40 hover:scale-105
                    active:scale-95
                "
                onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
                <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
                    <span className="text-blue-900 font-bold">{user.username && user.nickname && user.nickname.length > 0 ? user.nickname.charAt(0) : ""}</span>
                </div>
                {/* <span className="text-white"> {user.name}</span> */}
                {/* 下拉箭头 */}
                <svg
                    className={`w-4 h-4 text-white transition-transform duration-200 ${isMenuOpen ? 'rotate-180' : ''
                        }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 9l-7 7-7-7"
                    />
                </svg>
            </div>

            {/* 下拉菜单 */}
            {isMenuOpen && (
                <div className="
                    absolute right-0 top-full mt-2
                    w-48 py-2
                    bg-white dark:bg-gray-800
                    rounded-lg shadow-xl
                    border border-gray-200 dark:border-gray-700
                    z-50
                    animate-in fade-in slide-in-from-top-2 duration-200
                ">
                    {menuItems.map((item) => {
                        if (item.type === 'divider') {
                            return (
                                <hr
                                    key="divider"
                                    className="my-2 border-gray-200 dark:border-gray-700"
                                />
                            );
                        }

                        return (
                            <button
                                key={item.id}
                                className="
                                    w-full flex items-center gap-3
                                    px-4 py-2.5
                                    text-left
                                    transition-all duration-150
                                    hover:bg-gray-100 dark:hover:bg-gray-700
                                    active:bg-gray-200 dark:active:bg-gray-600
                                    focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50
                                "
                                onClick={() => handleMenuItemClick(item.id)}
                            >
                                {/* <span className="text-lg">{item.icon}</span> */}
                                <span className={`
                                    flex-1
                                    ${item.danger
                                        ? 'text-red-500 dark:text-red-400'
                                        : 'text-gray-700 dark:text-gray-300'
                                    }
                                `}>
                                    {item.label}
                                </span>
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}