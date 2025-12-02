
// export default function FrontHeader() {
//     return (
//         <header className="bg-gradient-to-r from-blue-900 to-blue-700 text-white shadow-lg">
//             <div className="container mx-auto px-6 py-4 flex items-center justify-between">
//                 <div className="flex items-center gap-3">
//                     <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center">
//                         <span className="text-2xl">🛡️</span>
//                     </div>
//                     <h1 className="text-xl font-bold">国际武器装备知识库</h1>
//                 </div>
//                 <nav className="flex gap-8">
//                     <a href="#" className="hover:text-blue-200 transition">首页</a>
//                     <a href="#" className="hover:text-blue-200 transition">数据查询</a>
//                     <a href="#" className="hover:text-blue-200 transition">智能分析</a>
//                     <a href="#" className="hover:text-blue-200 transition">历史记录</a>
//                 </nav>
//                 <div className="flex items-center gap-2 bg-white bg-opacity-20 px-4 py-2 rounded-full">
//                     <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
//                         <span className="text-blue-900 font-bold">王</span>
//                     </div>
//                     <span>王军迷</span>
//                 </div>
//             </div>
//         </header>
//     )
// }

import { useNavigate } from 'react-router-dom';

// interface Props {
//     base?: string; // 当前模块根路径，默认 /weapon
// }

export default function FrontHeader({ base = '/weapon' }) {
    const nav = useNavigate();

    const go = (sub) => (e) => {
        e.preventDefault();
        nav(`${sub}`);
    };

    return (
        <header className="bg-gradient-to-r from-blue-900 to-blue-700 text-white shadow-lg">

            <div className="container mx-auto px-6 py-4 flex items-center justify-between">

                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center">
                        <span className="text-2xl">🛡️</span>
                    </div>
                    <h1 className="text-xl font-bold">国际武器装备知识库</h1>
                </div>

                {/* 中间导航 */}
                <nav className="flex gap-8">
                    <button onClick={go('/weapon')} className="hover:text-blue-200 transition">首页</button>
                    <button onClick={go('/data')} className="hover:text-blue-200 transition">数据查询</button>
                    <button onClick={go('/ai')} className="hover:text-blue-200 transition">智能分析</button>
                    <button onClick={go('/history')} className="hover:text-blue-200 transition">历史记录</button>
                </nav>

                {/* 右侧用户 */}
                <div className="flex items-center gap-2 bg-white bg-opacity-20 px-4 py-2 rounded-full">
                    <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
                        <span className="text-blue-900 font-bold">王</span>
                    </div>
                    <span>王军迷</span>
                </div>
            </div>
        </header>
    );

}