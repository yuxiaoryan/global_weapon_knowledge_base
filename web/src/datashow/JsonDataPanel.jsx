import React from 'react';

export default function JsonDataPanel({ data, title = "数据" }) {
    if (!Array.isArray(data) || data.length === 0) return null;

    return (
        <div className={`space-y-4 bg-white  rounded-lg shadow-md p-6 mb-6`}>
            {title ? <h2 className="text-xl font-semibold text-blue-900">{title}</h2> : null}

            {data.map((item) => (

                <div key={item.id} className="flex flex-wrap gap-x-4 gap-y-2">
                    {Object.entries(item).map(([key, value]) => (
                        <div key={key} className="flex items-baseline gap-1">
                            <span className="font-semibold text-blue-700">{key}:</span>
                            <span className="text-gray-800">{String(value ?? '')}</span>
                        </div>
                    ))}
                </div>

            ))}
        </div>
    );
}

