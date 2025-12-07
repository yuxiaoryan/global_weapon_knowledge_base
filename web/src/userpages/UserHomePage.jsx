// UserPage.jsx
import React, { useEffect, useState } from 'react';
import FrontHeader from '../shared/front';
// 定义用户数据类型（TS 可保留，JS 可删除）
import { api } from '../api/http';

const UserHomePage = () => {
    // 模拟后端数据
    const initialUserData = {
        username: '',
        nickname: '',
        phone: '',
        email: '',
        status: ''
    };

    const [userData, setUserData] = useState(initialUserData);
    const [editForm, setEditForm] = useState(initialUserData);
    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');

    const handleEdit = () => {
        setEditForm({ ...userData });
        setErrorMsg('');
        setIsEditing(true);
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setEditForm(prev => ({ ...prev, [name]: value }));
    };

    const handleSave = async () => {
        if (!editForm.nickname.trim()) {
            setErrorMsg('昵称不能为空');
            return;
        }
        if (!/^1[3-9]\d{9}$/.test(editForm.phone)) {
            setErrorMsg('手机号格式不正确');
            return;
        }

        try {
            setIsSaving(true);
            // 模拟接口请求
            await new Promise(resolve => setTimeout(resolve, 100));
            setUserData({ ...editForm });
            setIsEditing(false);
            await api.usersProfileUpdate(editForm.nickname, editForm.phone)
            window.location.reload()
            alert('修改成功！');
        } catch (error) {
            setErrorMsg('保存失败，请稍后重试');
            console.error('保存失败：', error);
        } finally {
            setIsSaving(false);
        }
    };

    const handleCancel = () => {
        setIsEditing(false);
        setErrorMsg('');
    };

    const getUserInfo = async () => {
        try {
            const res = await api.usersProfile()
            setUserData(res)
        }
        catch (err) {
            console.error(err)
        }
    }
    useEffect(() => {
        getUserInfo()
    }, [])
    return (
        <div>
            <FrontHeader />
            <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">

                <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-md overflow-hidden">
                    <div className="bg-blue-600 text-white p-6 flex justify-between items-center">
                        <h1 className="text-2xl font-bold">个人中心</h1>
                        {!isEditing ? (
                            <button
                                onClick={handleEdit}
                                className="bg-white text-blue-600 px-4 py-2 rounded-md hover:bg-gray-100 transition-colors"
                            >
                                编辑资料
                            </button>
                        ) : (
                            <div className="space-x-3">
                                <button
                                    onClick={handleCancel}
                                    className="bg-gray-200 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-300 transition-colors"
                                >
                                    取消
                                </button>
                                <button
                                    onClick={handleSave}
                                    disabled={isSaving}
                                    className="bg-white text-blue-600 px-4 py-2 rounded-md hover:bg-gray-100 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                                >
                                    {isSaving ? '保存中...' : '保存修改'}
                                </button>
                            </div>
                        )}
                    </div>

                    {errorMsg && (
                        <div className="bg-red-50 text-red-600 p-3 mx-6 mt-4 rounded-md text-sm">
                            {errorMsg}
                        </div>
                    )}

                    <div className="p-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-sm text-gray-600 font-medium">用户名</label>
                                <p className="text-gray-800">{userData.username}</p>
                                <span className="text-xs text-gray-500">（不可修改）</span>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm text-gray-600 font-medium">昵称</label>
                                {isEditing ? (
                                    <input
                                        type="text"
                                        name="nickname"
                                        value={editForm.nickname}
                                        onChange={handleInputChange}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        placeholder="请输入昵称"
                                    />
                                ) : (
                                    <p className="text-gray-800">{userData.nickname}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm text-gray-600 font-medium">手机号</label>
                                {isEditing ? (
                                    <input
                                        type="tel"
                                        name="phone"
                                        value={editForm.phone}
                                        onChange={handleInputChange}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        placeholder="请输入手机号"
                                    />
                                ) : (
                                    <p className="text-gray-800">{userData.phone}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm text-gray-600 font-medium">邮箱</label>
                                <p className="text-gray-800">{userData.email}</p>
                                <span className="text-xs text-gray-500">（不可修改）</span>
                            </div>

                            <div className="space-y-2 md:col-span-2">
                                <label className="text-sm text-gray-600 font-medium">账号状态</label>
                                <p className={`text-gray-800 ${userData.status === 'active' ? 'text-green-600 font-medium' : 'text-red-600 font-medium'}`}>
                                    {userData.status}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UserHomePage;