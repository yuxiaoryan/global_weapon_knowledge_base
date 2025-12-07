import React, { useEffect, useState } from 'react';
import { format } from 'date-fns'; // 用于格式化时间，需安装 date-fns
import FrontHeader from '../shared/front.jsx'
import { api, delay } from '../api/http.jsx';
import JsonDataPanel from '../datashow/JsonDataPanel.jsx';
import SimpleDownloadButton from '../download/DownloadButton.jsx';

// 历史记录卡片组件
const HistoryRecordCard = ({ record }) => {
    const [expanded, setExpanded] = useState(false); // 控制卡片展开/折叠
    const [loading, setLoading] = useState(false); // 查询数据按钮加载状态
    const [dataJson, setDataJson] = useState()
    // 格式化时间显示
    const formattedTime = format(record.created_at, 'yyyy-MM-dd HH:mm:ss');

    // 模拟查询数据按钮点击事件
    const handleQueryData = async () => {
        setLoading(true);
        await delay(500)
        try {
            const data = await api.reIntelligentQueryApi(record.id)
            setDataJson(data)
            console.log(data)
        } catch (error) {
            console.error(error)
        } finally {
            setLoading(false);
        }

    };

    return (
        <div className="bg-white rounded-lg shadow-md border border-gray-100 mb-4 overflow-hidden transition-all hover:shadow-lg">
            {/* 卡片头部 - 基础信息 */}
            <div className="p-4 bg-gray-50 border-b border-gray-100 flex justify-between items-center cursor-pointer" onClick={() => setExpanded(!expanded)}>
                <div>
                    <div className="text-sm text-gray-500 mb-1">
                        <span className="font-medium">查询时间：</span>
                        {formattedTime}
                    </div>
                    <div className="font-medium text-gray-800 truncate w-[600px]">
                        <span className="text-blue-600 mr-2">#{record.rid}</span>
                        {record.query}
                    </div>
                </div>
                <button
                    className="text-gray-500 hover:text-blue-600 transition-colors"
                    aria-label={expanded ? "折叠卡片" : "展开卡片"}
                >
                    {expanded ? '▲' : '▼'}
                </button>
            </div>

            {/* 卡片内容 - 展开时显示 */}
            {expanded && (
                <div className="p-4 space-y-4">
                    {/* SQL 部分 */}
                    <div>
                        <h3 className="text-sm font-medium text-gray-700 mb-2">SQL 语句</h3>
                        <div className="bg-gray-50 p-3 rounded border border-gray-200 text-sm font-mono overflow-x-auto">
                            {record.sql_res}
                        </div>
                    </div>

                    {/* 大模型思考过程 */}
                    <div>
                        <h3 className="text-sm font-medium text-gray-700 mb-2">大模型思考过程</h3>
                        <div className="bg-gray-50 p-3 rounded border border-gray-200 text-sm text-gray-700">
                            {record.think_content}
                        </div>
                    </div>

                    {/* 操作按钮 */}
                    <div className="flex justify-end pt-2 gap-2"> {/* 关键：flex布局 + 右对齐 + 按钮间距 */}
                        {/* 下载按钮：仅当 dataJson 非空时渲染，放在左侧 */}
                        {dataJson?.length > 0 && (
                            <SimpleDownloadButton
                                data={dataJson}
                                buttonText='下载数据'
                                className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 transition-colors flex items-center gap-2"
                            />
                        )}

                        {/* 查询按钮：放在右侧 */}
                        <button
                            onClick={handleQueryData}
                            disabled={loading}
                            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center gap-2"
                        >
                            {loading ? (
                                <>
                                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    查询中...
                                </>
                            ) : (
                                '查询数据'
                            )}
                        </button>
                    </div>
                    <JsonDataPanel data={dataJson} title="" />
                </div>
            )}
        </div>
    );
};

// 历史记录页面主组件
const HistoryRecordPage = () => {
    const [fetched, setFetched] = useState(false);
    const [historyData, setHistoryData] = useState([]);
    const getQueries = async () => {
        try {
            const res = await api.getIntelligentQueriesApi()
            const dst = res.map((v, i) => ({
                ...v,
                rid: i + 1,
                created_at: new Date(v.created_at)
            }));
            setHistoryData(dst)
            console.log(dst)
        }
        catch (err) {
            console.error(err)
        }
    }
    useEffect(() => {
        if (fetched) return;
        setFetched(true);
        getQueries();

    }, [fetched])
    return (
        <div className="min-h-screen bg-gray-50">
            <FrontHeader />
            {/* 页面标题 - 调整布局使统计文字和卡片对齐 */}
            <div className="max-w-7xl mx-auto mb-6">
                <p className="text-gray-500 mt-1">共 {historyData.length} 条查询记录</p>
            </div>

            {/* 历史记录列表 */}
            <div className="max-w-7xl mx-auto">
                {historyData.length > 0 ? (
                    historyData.map(record => (
                        <HistoryRecordCard key={record.id} record={record} />
                    ))
                ) : (
                    <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-12 text-center">
                        <p className="text-gray-500">暂无查询历史记录</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default HistoryRecordPage;