import React, { useState, useEffect } from 'react';
import FrontHeader from '../shared/front.jsx'
import { api } from '../api/http.jsx';
import JsonDataPanel from './JsonDataPanel.jsx'



const WeaponCard = ({ weapon }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const [details, setDetails] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleToggleExpand = async () => {
        if (!isExpanded && !details) {
            // 第一次展开，自动查询详情
            setIsLoading(true);
            setError(null);
            try {
                const weaponDetails = await api.getWeaponDetailApi(weapon.id);
                setDetails(weaponDetails);
                console.log('a', weaponDetails)
                console.log('b', details)
            } catch (err) {
                setError(err.message || '获取详情失败');
            } finally {
                setIsLoading(false);
            }
        }
        setIsExpanded(!isExpanded);
        console.log('c', details)
    };
    return (
        <div key={weapon.id} className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition">
            <div className="flex items-start justify-between mb-4">
                <div>
                    <h3 className="text-2xl font-bold text-gray-800 mb-2">{weapon.platform_name}</h3>
                    <div className="flex gap-3">
                        <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                            {weapon.category}
                        </span>
                        <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                            {weapon.district}
                        </span>
                        {weapon.commission_year &&
                            <span className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm font-medium">
                                {weapon.commission_year}
                            </span>
                        }
                    </div>
                </div>
                <button
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center gap-2"
                    onClick={handleToggleExpand}
                >
                    {isExpanded ? '收起' : '详情'}
                    <svg
                        className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                </button>
            </div>

            {/* 可展开的详情区域 */}
            {isExpanded && (
                <JsonDataPanel data={[details]} title="" />
            )}
        </div>

    );
};

export default function WeaponsDataShow() {
    const [weaponsData, setWeaponsData] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('全部');
    const [selectedCountry, setSelectedCountry] = useState('全部');
    const [selectedType, setSelectedType] = useState('全部');
    const [sortBy, setSortBy] = useState('name');
    const [categoryEnums, setCategoryEnums] = useState(['全部']);
    const [districtEnums, setDistrictEnums] = useState(['全部']);

    useEffect(() => {
        let ignore = false; // 防止组件卸载后还 setState

        async function loadData() {

            const data = await api.allWeaponMetaQueryApi();

            const uniqueCategories = ['全部', ...new Set(data.map(d => d.category))];
            const uniqueDistricts = ['全部', ...new Set(data.map(d => d.district))];
            if (!ignore) { setWeaponsData(data); setDistrictEnums(uniqueDistricts); setCategoryEnums(uniqueCategories); }

        }
        loadData();

        // 清理函数：组件卸载时标记 ignore，避免内存泄漏
        return () => (ignore = true);
    }, []); // 空数组 → 只运行一次



    // 筛选逻辑
    const filteredWeapons = weaponsData.filter(weapon => {
        const matchesSearch = weapon.platform_name.toLowerCase().includes(searchTerm.toLowerCase())
        const matchesCategory = selectedCategory === '全部' || weapon.category === selectedCategory;
        const matchesCountry = selectedCountry === '全部' || weapon.district === selectedCountry;

        return matchesSearch && matchesCategory && matchesCountry;
    });

    // 排序逻辑
    const sortedWeapons = [...filteredWeapons].sort((a, b) => {
        if (sortBy === 'name') return a.platform_name.localeCompare(b.platform_name);
        if (sortBy === 'country') return a.district.localeCompare(b.district);
        if (sortBy === 'year') {
            const valA = a.commission_year ?? '';  // null → ''
            const valB = b.commission_year ?? '';
            return valB.localeCompare(valA);       // 结果：'' < '2010' < '2020'
        }
        return 0;
    });

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <FrontHeader />

            {/* Main Content */}
            <main className="container mx-auto px-6 py-8">


                {/* Filter Section */}
                <div className="bg-white rounded-xl shadow-md p-6 mb-6">
                    <h3 className="text-lg font-bold text-gray-700 mb-4">🔍 筛选条件</h3>

                    {/* Search Bar */}
                    <div className="mb-4">
                        <input
                            type="text"
                            placeholder="搜索装备名称"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none"
                        />
                    </div>

                    {/* Filters Row */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        {/* Category Filter */}
                        <div>
                            <label className="block text-sm font-medium text-gray-600 mb-2">装备类别</label>
                            <select
                                value={selectedCategory}
                                onChange={(e) => setSelectedCategory(e.target.value)}
                                className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none"
                            >
                                {categoryEnums.map(cat => (
                                    <option key={cat} value={cat}>{cat}</option>
                                ))}
                            </select>
                        </div>

                        {/* Country Filter */}
                        <div>
                            <label className="block text-sm font-medium text-gray-600 mb-2">国家</label>
                            <select
                                value={selectedCountry}
                                onChange={(e) => setSelectedCountry(e.target.value)}
                                className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none"
                            >
                                {districtEnums.map(country => (
                                    <option key={country} value={country}>{country}</option>
                                ))}
                            </select>
                        </div>

                        {/* Type Filter */}
                        {/*  */}

                        {/* Sort By */}
                        <div>
                            <label className="block text-sm font-medium text-gray-600 mb-2">排序方式</label>
                            <select
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value)}
                                className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none"
                            >
                                <option value="name">按名称</option>
                                <option value="country">按国家</option>
                                <option value="year">按年份</option>
                            </select>
                        </div>
                    </div>

                    {/* Reset Button */}
                    <div className="mt-4 flex justify-end">
                        <button
                            onClick={() => {
                                setSearchTerm('');
                                setSelectedCategory('全部');
                                setSelectedCountry('全部');
                                setSelectedType('全部');
                                setSortBy('name');

                            }}
                            className="px-6 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg transition font-medium"
                        >
                            重置筛选
                        </button>
                    </div>
                </div>

                {/* Results Summary */}
                <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-6 flex justify-between items-center">
                    <p className="text-blue-800 font-medium">
                        共找到 <span className="font-bold text-xl">{sortedWeapons.length}</span> 条装备记录
                    </p>

                </div>

                {/* Weapons List */}
                <div className="space-y-4">
                    {sortedWeapons.map(weapon => <WeaponCard key={weapon.id} weapon={weapon} />)}
                </div>

                {/* No Results */}
                {sortedWeapons.length === 0 && (
                    <div className="bg-white rounded-xl shadow-md p-12 text-center">
                        <div className="text-6xl mb-4">🔍</div>
                        <h3 className="text-xl font-bold text-gray-700 mb-2">未找到匹配的装备</h3>
                        <p className="text-gray-500">请尝试调整筛选条件或搜索关键词</p>
                    </div>
                )}
            </main>
        </div>
    );
}