import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../api/http.jsx';
const UserContext = createContext();

export const UserProvider = ({ children }) => {
    // 模拟登录后写入的数据
    const [user, setUser] = useState({ user_id: '' });

    const fetchUserProfile = async () => {
        try {

            const res = await api.usersProfile();
            // 校验返回数据格式，避免非预期数据导致崩溃
            if (res && typeof res === 'object') {
                setUser(res);
                console.log("abc ", res)
            } else {
                setUser({ user_id: '' }); // 数据格式异常时兜底
            }
        } catch (err) {
            console.error('用户信息请求失败：', err);
            setUser({ user_id: '' }); // 请求失败时兜底，保证user有默认值
        } finally {

        }
    };
    useEffect(() => {
        fetchUserProfile()
    }
        , [])
    return (
        <UserContext.Provider value={{ user, setUser }}>{children}</UserContext.Provider>
    );
};

/* 全局取用户数据的钩子 */
export const useUser = () => {
    const ctx = useContext(UserContext);
    if (!ctx) throw new Error('useUser 必须在 UserProvider 内部使用');
    return ctx;
};