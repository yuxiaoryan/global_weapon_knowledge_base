

import { useNavigate } from 'react-router-dom';
import UserBadge from './UserBadge';
import LoginRegister from './LoginRegisterButton.jsx';
import { useUser } from '../contexts/UserContext.jsx';
export default function FrontHeader({ }) {
    const nav = useNavigate();
    const { user } = useUser();
    const go = (sub) => (e) => {
        e.preventDefault();
        nav(`${sub}`);
    };

    return (
        <header className="bg-gradient-to-r from-blue-900 to-blue-700 text-white shadow-lg">
            <div className="container mx-auto px-6 py-4 flex items-center">

                {/* 左侧 logo / 标题 */}
                <div className="w-[250px] flex items-center gap-3">
                    <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center">
                        <span className="text-2xl">🛡️</span>
                    </div>
                    <h1 className="text-xl font-bold">国际武器装备知识库</h1>
                </div>



                <nav className="flex-1 flex justify-center gap-8">
                    <button onClick={go('/')} className="hover:text-blue-200 transition">首页</button>
                    <button onClick={go('/data')} className="hover:text-blue-200 transition">数据查询</button>
                    <button onClick={go('/ai')} className="hover:text-blue-200 transition">智能分析</button>
                    <button onClick={go('/history')} className="hover:text-blue-200 transition">历史记录</button>
                </nav>


                <div className="w-[200px] flex justify-end">
                    {user.username ? <UserBadge /> : <LoginRegister />}
                </div>

            </div>
        </header>
    );

}