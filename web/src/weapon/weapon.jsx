import React from 'react';
import FrontHeader from '../shared/front.jsx'
// 首页主组件
const HomePage = () => {
    return (
        <div className="min-h-screen flex flex-col">
            < FrontHeader />
            {/* 第一部分：带底图的横幅区域 */}
            <div className="relative w-full h-[60vh] md:h-[70vh] overflow-hidden">
                {/* 背景图（使用在线示例图，实际项目替换为自己的图片路径） */}
                <video
                    className="absolute inset-0 w-full h-full object-cover"
                    autoPlay
                    // loop
                    muted
                    playsInline // 移动端内联播放，避免自动全屏
                // poster="https://picsum.photos/id/180/1920/1080" // 视频加载前的占位图
                >
                    {/* 兼容不同浏览器的视频格式，至少提供mp4（主流），可选webm */}
                    <source src="./public/bg.mp4" type="video/mp4" />
                    {/* 可选：添加webm格式提升兼容性
          <source src="/path/to/your/video.webm" type="video/webm" />
          */}
                    您的浏览器不支持HTML5视频播放，请升级浏览器
                </video>

                {/* 半透明遮罩层：提升文字可读性（保留原有逻辑） */}
                <div className="absolute inset-0 bg-black/40"></div>
                {/* 标题与副标题（居中显示） */}
                <div className="absolute inset-0 flex flex-col justify-center items-center text-white px-4">
                    <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-4 text-center">
                        军事爱好者的智能情报站
                    </h1>
                    <p className="text-lg md:text-xl max-w-2xl text-center text-gray-100 mb-8">
                        中美日澳多国军事数据，大模型智能查询
                    </p>

                    {/* 登录/注册按钮 */}
                    {/* <div className="flex gap-4 mt-4">
                        <button
                            onClick={handleLogin}
                            className="px-6 py-3 bg-white text-blue-700 font-medium rounded-lg hover:bg-gray-100 transition-colors shadow-lg hover:shadow-xl"
                        >
                            登录
                        </button>
                        <button
                            onClick={handleRegister}
                            className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors shadow-lg hover:shadow-xl"
                        >
                            注册
                        </button>
                    </div> */}
                </div>
            </div>

            {/* 第二部分：页面剩余区域（可根据需求扩展） */}
            <div className="flex-grow bg-white">
                {/* 这里可以添加首页的其他内容，比如功能介绍、使用指南等 */}
                <div className="max-w-7xl mx-auto px-4 py-12">
                    {/* <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">平台核心优势</h2> */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="text-center p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow">
                            <h3 className="text-xl font-semibold text-blue-600 mb-2">全球信息</h3>
                            <p className="text-gray-600">拥有来自全球多个主要国家的武器装备数据，包含潜艇、飞机、舰艇，参数齐全</p>
                        </div>
                        <div className="text-center p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow">
                            <h3 className="text-xl font-semibold text-blue-600 mb-2">简单易用</h3>
                            <p className="text-gray-600">自然语言提问，无需编写复杂SQL，为你的军事分析插上数据的翅膀</p>
                        </div>
                        <div className="text-center p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow">
                            <h3 className="text-xl font-semibold text-blue-600 mb-2">历史追溯</h3>
                            <p className="text-gray-600">完整保存查询历史，支持随时回溯、复用过往的查询逻辑</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default HomePage;