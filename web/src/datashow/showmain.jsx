import React, { useState, useEffect } from 'react';
import FrontHeader from '../shared/front.jsx'
export default function WeaponsDataShow() {
    const [weaponsData, setWeaponsData] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('全部');
    const [selectedCountry, setSelectedCountry] = useState('全部');
    const [selectedType, setSelectedType] = useState('全部');
    const [sortBy, setSortBy] = useState('name');
    const [categoryEnums, setCategoryEnums] = useState(['全部']);
    const [districtEnums, setDistrictEnums] = useState(['全部']);


    // 模拟武器装备数据
    // const weaponsData = [
    //     {
    //         id: 1,
    //         name: 'F-35闪电II',
    //         category: '战斗机',
    //         district: '美国',
    //     },
    // ];
    useEffect(() => {
        let ignore = false; // 防止组件卸载后还 setState

        async function loadData() {

            const res = await fetch('http://localhost:8000/weapons_data_get/all_meta');
            if (!res.ok) throw new Error(res.statusText);
            const data = await res.json();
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
                <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-6">
                    <p className="text-blue-800 font-medium">
                        共找到 <span className="font-bold text-xl">{sortedWeapons.length}</span> 条装备记录
                    </p>
                </div>

                {/* Weapons List */}
                <div className="space-y-4">
                    {sortedWeapons.map(weapon => (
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
                                <button className="px-4 py-2 bg-blue-900 text-white rounded-lg hover:bg-blue-800 transition">
                                    查看详情
                                </button>
                            </div>

                            {/* Parameters Grid */}
                            {/* <div className="grid grid-cols-2 md:grid-cols-4 gap-4 border-t pt-4">
                                <div>
                                    <p className="text-sm text-gray-500 mb-1">制造商</p>
                                    <p className="font-semibold text-gray-800">{weapon.manufacturer}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500 mb-1">首飞/服役年份</p>
                                    <p className="font-semibold text-gray-800">{weapon.firstFlight}</p>
                                </div>
                                {weapon.maxSpeed && (
                                    <div>
                                        <p className="text-sm text-gray-500 mb-1">最大速度</p>
                                        <p className="font-semibold text-gray-800">{weapon.maxSpeed}</p>
                                    </div>
                                )}
                                {weapon.range && (
                                    <div>
                                        <p className="text-sm text-gray-500 mb-1">航程/续航</p>
                                        <p className="font-semibold text-gray-800">{weapon.range}</p>
                                    </div>
                                )}
                                {weapon.ceiling && (
                                    <div>
                                        <p className="text-sm text-gray-500 mb-1">升限</p>
                                        <p className="font-semibold text-gray-800">{weapon.ceiling}</p>
                                    </div>
                                )}
                                {weapon.weight && (
                                    <div>
                                        <p className="text-sm text-gray-500 mb-1">重量</p>
                                        <p className="font-semibold text-gray-800">{weapon.weight}</p>
                                    </div>
                                )}
                                {weapon.displacement && (
                                    <div>
                                        <p className="text-sm text-gray-500 mb-1">排水量</p>
                                        <p className="font-semibold text-gray-800">{weapon.displacement}</p>
                                    </div>
                                )}
                                {weapon.length && (
                                    <div>
                                        <p className="text-sm text-gray-500 mb-1">长度</p>
                                        <p className="font-semibold text-gray-800">{weapon.length}</p>
                                    </div>
                                )}
                                {weapon.armament && (
                                    <div>
                                        <p className="text-sm text-gray-500 mb-1">武器系统</p>
                                        <p className="font-semibold text-gray-800">{weapon.armament}</p>
                                    </div>
                                )}
                            </div> */}
                        </div>
                    ))}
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