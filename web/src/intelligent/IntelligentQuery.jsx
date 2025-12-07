import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Plus, Trash2 } from 'lucide-react';
import FrontHeader from '../shared/front.jsx'
import '../intelligent/IntelligentQuery.css';
import { api } from '../api/http.jsx';
import JsonDataPanel from '../datashow/JsonDataPanel.jsx';
import SimpleDownloadButton from '../download/DownloadButton.jsx';
export default function IntelligentQuery() {
    const [inputValue, setInputValue] = useState('');
    const [textContent, setTextContent] = useState('');
    const [isExpanded, setIsExpanded] = useState(false);
    const [jsonData, setJsonData] = useState([
    ]);
    const [queryExecuting, setQueryExecuting] = useState(false);
    const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
    const handleButtonClick = async () => {

        if (!inputValue.trim()) {
            alert('请输入内容');
            return;
        }
        setQueryExecuting(true)

        try {
            const data = await api.intelligentQueryApi(inputValue.trim())

            // await sleep(4000);
            setTextContent("生成sql:\n" + data['sql'] + "\n\n" + "思考过程:\n" + data['reasoning'])
            setIsExpanded(true)
            setJsonData(data['data'])
        } catch (err) {
            console.error(err);
            alert('请求失败：' + err.message);
        } finally {
            setQueryExecuting(false);
        }

    };



    return (
        <div className="min-h-screen bg-gray-100 ">
            <FrontHeader />

            <div className="container mx-auto px-6 py-8">
                {queryExecuting && <div className="loader-mask" />}
                {/* 输入框和按钮 */}
                <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                    <h2 className="text-xl font-semibold text-blue-900 mb-4">
                        写下你想知道的数据，开启智能查询～
                    </h2>
                    <div className="flex gap-3">
                        <input
                            type="text"
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            placeholder="示例：下潜深度最大的中国潜艇是哪一种？"
                            className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    handleButtonClick();
                                }
                            }}
                        />
                        <button
                            onClick={handleButtonClick}
                            className="px-6 py-3 bg-blue-900 text-white rounded-lg font-semibold hover:bg-blue-800 transition-colors"
                        >
                            提交
                        </button>
                    </div>
                </div>

                {/* 可折叠的文本展示框 */}
                {textContent.length > 0 &&
                    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                        <div
                            className="flex items-center gap-2 cursor-pointer select-none"
                            onClick={() => setIsExpanded(!isExpanded)}
                        >
                            <h2 className="text-xl font-semibold text-blue-900 flex-1">
                                大模型思考过程
                            </h2>
                            {isExpanded ? (
                                <ChevronDown className="w-6 h-6 text-gray-600" />
                            ) : (
                                <ChevronRight className="w-6 h-6 text-gray-600" />
                            )}
                        </div>

                        {isExpanded && (
                            <div className="mt-4">
                                <textarea
                                    value={textContent}
                                    onChange={(e) => setTextContent(e.target.value)}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    rows={5}
                                />
                            </div>
                        )}
                    </div>}
                {/* {jsonData.length > 0 &&
                    <div className="space-y-4 bg-white rounded-lg shadow-md p-6 mb-6">
                        <h2 className="text-xl font-semibold text-blue-900 flex-1">
                            数据
                        </h2>
                        {jsonData.map((item) => (
                            <div
                                key={item.id}
                                className="bg-gray-50 border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                            >
                               
                                <div className="flex flex-wrap gap-x-4 gap-y-2">
                                    {Object.entries(item).map(([key, value]) => (
                                        <div key={key} className="flex items-baseline gap-1">
                                            <span className="font-semibold text-blue-700">{key}:</span>
                                            <span className="text-gray-800">{String(value)}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                } */}
                {jsonData && jsonData.length > 0 ? <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                    <SimpleDownloadButton
                        data={jsonData}
                        buttonText='下载数据'
                        className="px-4 py-2 bg-blue-900 text-white rounded hover:bg-blue-1000 transition-colors flex items-center gap-2 mb-4"
                    />
                    <JsonDataPanel data={jsonData} title='' />
                </div> : null}
            </div>
        </div>
    );
}