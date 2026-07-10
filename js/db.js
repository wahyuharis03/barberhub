;(function (global) {
    'use strict'

    var DB_NAME = 'barberhub'
    var DB_VERSION = 1

    var STORES = {
        bookings: { keyPath: 'id', indexes: ['date', 'barberId', 'customerPhone', 'status'] },
        customers: { keyPath: 'phone' },
        services: { keyPath: 'id' },
        barbers: { keyPath: 'id' },
        users: { keyPath: 'id' },
        expenses: { keyPath: 'id' },
        syncQueue: { keyPath: 'id' },
        images: { keyPath: 'id' }
    }

    var dbPromise = null

    function openDB() {
        if (dbPromise) return dbPromise
        dbPromise = new Promise(function (resolve, reject) {
            var req = indexedDB.open(DB_NAME, DB_VERSION)
            req.onupgradeneeded = function (e) {
                var db = e.target.result
                for (var key in STORES) {
                    if (!db.objectStoreNames.contains(key)) {
                        var store = db.createObjectStore(key, { keyPath: STORES[key].keyPath })
                        STORES[key].indexes.forEach(function (idx) {
                            store.createIndex(idx, idx, { unique: false })
                        })
                    }
                }
            }
            req.onsuccess = function (e) { resolve(e.target.result) }
            req.onerror = function (e) { reject(e.target.error) }
        })
        return dbPromise
    }

    function withStore(storeName, mode, callback) {
        return openDB().then(function (db) {
            return new Promise(function (resolve, reject) {
                var tx = db.transaction(storeName, mode)
                var store = tx.objectStore(storeName)
                var result = callback(store)
                tx.oncomplete = function () { resolve(result) }
                tx.onerror = function (e) { reject(e.target.error) }
            })
        })
    }

    function getAll(storeName) {
        return withStore(storeName, 'readonly', function (store) {
            return store.getAll()
        })
    }

    function getById(storeName, id) {
        return withStore(storeName, 'readonly', function (store) {
            return store.get(id)
        })
    }

    function put(storeName, item) {
        return withStore(storeName, 'readwrite', function (store) {
            return store.put(item)
        })
    }

    function putMany(storeName, items) {
        return withStore(storeName, 'readwrite', function (store) {
            items.forEach(function (item) { store.put(item) })
        })
    }

    function del(storeName, id) {
        return withStore(storeName, 'readwrite', function (store) {
            return store.delete(id)
        })
    }

    function queryByIndex(storeName, indexName, value) {
        return withStore(storeName, 'readonly', function (store) {
            var index = store.index(indexName)
            return index.getAll(value)
        })
    }

    var LS = {
        get: function (key, def) {
            try {
                var raw = localStorage.getItem('bh_' + key)
                return raw ? JSON.parse(raw) : def
            } catch (e) { return def }
        },
        set: function (key, val) {
            localStorage.setItem('bh_' + key, JSON.stringify(val))
        },
        remove: function (key) {
            localStorage.removeItem('bh_' + key)
        }
    }

    function isIDBAvailable() {
        return !!global.indexedDB
    }

    var DB = {
        getAll: getAll,
        getById: getById,
        put: put,
        putMany: putMany,
        delete: del,
        queryByIndex: queryByIndex,
        LS: LS,
        STORES: STORES,
        isIDBAvailable: isIDBAvailable,
        init: function () {
            if (!isIDBAvailable()) {
                console.warn('IndexedDB tidak tersedia, fallback ke localStorage')
                this.getAll = function (s) {
                    var data = LS.get(s, [])
                    return Promise.resolve(data)
                }
                this.getById = function (s, id) {
                    var items = LS.get(s, [])
                    for (var i = 0; i < items.length; i++) {
                        if (items[i][STORES[s].keyPath] === id) return Promise.resolve(items[i])
                    }
                    return Promise.resolve(null)
                }
                this.put = function (s, item) {
                    var items = LS.get(s, [])
                    var key = STORES[s].keyPath
                    var found = false
                    for (var i = 0; i < items.length; i++) {
                        if (items[i][key] === item[key]) { items[i] = item; found = true; break }
                    }
                    if (!found) items.push(item)
                    LS.set(s, items)
                    return Promise.resolve()
                }
                this.putMany = function (s, newItems) {
                    var items = LS.get(s, [])
                    var key = STORES[s].keyPath
                    newItems.forEach(function (item) {
                        var found = false
                        for (var i = 0; i < items.length; i++) {
                            if (items[i][key] === item[key]) { items[i] = item; found = true; break }
                        }
                        if (!found) items.push(item)
                    })
                    LS.set(s, items)
                    return Promise.resolve()
                }
                this.delete = function (s, id) {
                    var items = LS.get(s, [])
                    var key = STORES[s].keyPath
                    items = items.filter(function (x) { return x[key] !== id })
                    LS.set(s, items)
                    return Promise.resolve()
                }
                this.queryByIndex = function (s, idx, val) {
                    var items = LS.get(s, [])
                    return Promise.resolve(items.filter(function (x) { return x[idx] === val }))
                }
            }
            return Promise.resolve()
        }
    }

    global.DB = DB
})(window)
