import React, { useState } from 'react';
import LoginModal from './LoginRegisterModal';   // 你的登录弹窗组件

export default function LoginRegisterBadge() {
    const [show, setShow] = useState(false);

    return (
        <>
            {/* 按钮 */}
            <div
                onClick={() => setShow(true)}
                className="
          flex items-center gap-2
          px-4 py-3 rounded-full
          bg-white bg-opacity-20
          cursor-pointer
          transition-all duration-200
          hover:bg-opacity-40 hover:scale-105
          active:scale-95
        "
            >
                <span className="text-white">登录 / 注册</span>
            </div>

            {/* 弹窗 */}
            {show && <LoginModal onClose={() => setShow(false)} />}
        </>
    );
}