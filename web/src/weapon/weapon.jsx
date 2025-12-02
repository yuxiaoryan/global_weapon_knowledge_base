import React, { useState } from 'react';
import FrontHeader from '../shared/front.jsx'
import { BrowserRouter } from 'react-router-dom';
export default function WeaponMain() {
    const [searchTerm, setSearchTerm] = useState('');

    const categories = [
        { icon: '🚁', label: '战斗机' },
        { icon: '🚢', label: '驱逐舰' },
        { icon: '💣', label: '主战坦克' },
        { icon: '🚀', label: '直升机' },
        { icon: '🎯', label: '导弹系统' },
        { icon: '🇺🇸', label: '美国装备' },
        { icon: '🇷🇺', label: '俄罗斯装备' },
        { icon: '🇨🇳', label: '中国装备' }
    ];

    const features = [
        {
            icon: '⚖️',
            title: '对比分析',
            desc: '选择多个装备进行全面性能对比'
        },
        {
            icon: '📈',
            title: '趋势分析',
            desc: '分析装备技术发展趋势'
        },
        {
            icon: '🎯',
            title: '战术应用',
            desc: '分析装备在不同场景的应用'
        },
        {
            icon: '✨',
            title: '自定义分析',
            desc: '自主设定分析主题'
        }
    ];

    return (
        <div>
            {/* Header */}

            <FrontHeader base="/" />


            {/* Navigation Tabs */}
            {/* <div className="bg-white shadow-sm border-b">
                <div className="container mx-auto px-6 py-4">
                    <div className="flex gap-4 overflow-x-auto">
                        {['首页', '登录/注册', '数据查询', '高级筛选', '装备详情', '智能分析', '对比分析', '历史记录'].map((tab, idx) => (
                            <button
                                key={idx}
                                className={`px-6 py-2 rounded-lg font-medium whitespace-nowrap transition ${idx === 0
                                    ? 'bg-blue-900 text-white'
                                    : 'bg-white border-2 border-blue-900 text-blue-900 hover:bg-blue-50'
                                    }`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>
                </div>
            </div> */}

            {/* Main Content */}
            <main className="container mx-auto px-6 py-12">
                {/* Search Section */}
                <div className="bg-white rounded-2xl shadow-lg p-8 mb-12">
                    <div className="flex items-center gap-3 mb-6">
                        <span className="text-3xl">🔍</span>
                        <h2 className="text-2xl font-bold text-gray-800">快速检索</h2>
                    </div>

                    <div className="flex gap-4 mb-6">
                        <input
                            type="text"
                            placeholder="输入武器装备名称、型号或关键词..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="flex-1 px-6 py-4 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none text-lg"
                        />
                        <button className="px-8 py-4 bg-blue-900 text-white rounded-xl hover:bg-blue-800 transition font-medium">
                            搜索
                        </button>
                    </div>

                    <div className="flex flex-wrap gap-3">
                        {categories.map((cat, idx) => (
                            <button
                                key={idx}
                                className="px-6 py-3 bg-gray-50 hover:bg-blue-50 border-2 border-gray-200 hover:border-blue-300 rounded-full transition flex items-center gap-2 font-medium"
                            >
                                <span>{cat.icon}</span>
                                <span>{cat.label}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Features Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {features.map((feature, idx) => (
                        <div
                            key={idx}
                            className="bg-white rounded-2xl shadow-lg p-8 hover:shadow-xl transition cursor-pointer"
                        >
                            <div className="text-5xl mb-4">{feature.icon}</div>
                            <h3 className="text-xl font-bold text-gray-800 mb-2">{feature.title}</h3>
                            <p className="text-gray-600">{feature.desc}</p>
                        </div>
                    ))}
                </div>
            </main>
        </div>
    );
}