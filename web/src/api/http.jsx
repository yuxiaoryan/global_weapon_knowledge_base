import { BASE_URL } from '../config/index';

function getToken() {
    // return 'valid-token-1231'
    if (sessionStorage.getItem('token')) {
        return sessionStorage.getItem('token')
    } else {
        localStorage.getItem('token')
    }
}

export function saveToken(token, remember = false) {
    if (remember) {
        localStorage.setItem('token', token);
    } else {
        sessionStorage.setItem('token', token);
    }
}

export function removeToken() {
    localStorage.removeItem('token');
    sessionStorage.removeItem('token');
}

export const delay = ms => new Promise(res => setTimeout(res, ms));

async function request(path, opts = {}) {
    const url = `${BASE_URL}${path}`;
    const headers = {
        'Content-Type': 'application/json',
        ...opts.headers,
    };
    const token = getToken();
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }
    const config = {
        headers: headers,
        ...opts,
    };
    const res = await fetch(url, config);
    if (!res.ok) {
        const msg = await res.text();
        console.log(`Request failed(${res.status}): ${msg}`)
        throw new Error(`Request failed(${res.status}): ${msg}`);

    }
    return res.json();
}

export const api = {
    async intelligentQueryApi(q) {
        return await request('/intelligent/query', {
            method: 'POST',
            body: JSON.stringify({ q: q, }),
        });
    },
    async getIntelligentQueriesApi() {
        return await request('/intelligent/get_queries')
    },
    async reIntelligentQueryApi(query_id) {
        return await request('/intelligent/requery_sql/' + query_id)
    },

    async allWeaponMetaQueryApi() {
        return await request('/weapons_data_get/all_meta')
    },
    async getWeaponDetailApi(category_id) {
        return await request('/weapons_data_get/weapon_detail/' + category_id)
    },

    async usersRegister(name, pwd, email) {
        return await request('/users/register', {
            method: 'POST',
            body: JSON.stringify({ username: name, password: pwd, email: email, phone: "", nickname: "" }),
        })
    },
    async usersLogin(name, pwd) {
        const res = await request('/users/login', {
            method: 'POST',
            body: JSON.stringify({ username: name, password: pwd, remember_me: false }),
        })
        saveToken(res['access_token'])
        return res
    },
    async usersProfile() {
        return await request('/users/profile')
    },
    async usersProfileUpdate(nickname, phone) {
        return await request('/users/update_profile', {
            method: 'PUT',
            body: JSON.stringify({ nickname: nickname, phone: phone }),
        })
    }
};