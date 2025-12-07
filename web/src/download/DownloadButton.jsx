import React from 'react';

const SimpleDownloadButton = ({
    data,
    filename = 'data.json',
    buttonText = '下载JSON',
    className = 'px-4 py-2 bg-blue-600 text-white rounded hover:bg-green-700 transition-colors flex items-center gap-2',
    disabled = false
}) => {
    const handleDownload = () => {
        if (!data || !Array.isArray(data)) {
            console.warn('没有可下载的数据');
            return;
        }

        try {
            // 确保文件名以.json结尾
            const finalFilename = filename.endsWith('.json')
                ? filename
                : `${filename}.json`;

            // 格式化JSON
            const jsonString = JSON.stringify(data, null, 2);

            // 创建并下载文件
            const blob = new Blob([jsonString], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');

            link.href = url;
            link.download = finalFilename;
            link.click();

            // 清理
            setTimeout(() => {
                URL.revokeObjectURL(url);
            }, 100);

        } catch (error) {
            console.error('下载失败:', error);
        }
    };

    // 简单样式
    const buttonStyle = {
        padding: '10px 20px',
        backgroundColor: disabled ? '#ccc' : '#007bff',
        color: 'white',
        border: 'none',
        borderRadius: '4px',
        cursor: disabled ? 'not-allowed' : 'pointer',
        fontSize: '14px'
    };

    return (
        <button
            className={className}
            onClick={handleDownload}
            disabled={disabled || !data || !Array.isArray(data)}
        >
            {buttonText}
        </button>
    );
};

export default SimpleDownloadButton;