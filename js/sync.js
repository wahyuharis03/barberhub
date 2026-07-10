;(function (global) {
    'use strict'

    var SYNC_STORE = 'syncQueue'

    function getQueue() {
        return DB.getAll(SYNC_STORE)
    }

    function enqueue(operation) {
        operation.id = Utils.genId()
        operation.timestamp = Date.now()
        operation.status = 'pending'
        return DB.put(SYNC_STORE, operation).then(function () {
            if (navigator.onLine) {
                return processQueue()
            }
        })
    }

    function processQueue() {
        if (!navigator.onLine) return Promise.resolve()

        return getQueue().then(function (queue) {
            var pending = queue.filter(function (op) { return op.status === 'pending' })
            if (pending.length === 0) return

            var promises = pending.map(function (op) {
                var p
                if (op.type === 'create' || op.type === 'update') {
                    p = DB.put(op.store, op.data)
                } else if (op.type === 'delete') {
                    p = DB.delete(op.store, op.data.id || op.data)
                } else {
                    return Promise.resolve()
                }

                return p.then(function () {
                    op.status = 'synced'
                    return DB.put(SYNC_STORE, op)
                }).catch(function (err) {
                    op.status = 'failed'
                    op.error = err.message
                    return DB.put(SYNC_STORE, op)
                })
            })

            return Promise.all(promises)
        })
    }

    function retryFailed() {
        return getQueue().then(function (queue) {
            var failed = queue.filter(function (op) { return op.status === 'failed' })
            failed.forEach(function (op) { op.status = 'pending' })
            return DB.putMany(SYNC_STORE, failed).then(processQueue)
        })
    }

    function registerSync() {
        if ('serviceWorker' in navigator && 'SyncManager' in window) {
            navigator.serviceWorker.ready.then(function (reg) {
                return reg.sync.register('sync-barberhub')
            }).catch(function () {})
        }
    }

    function getCount() {
        return getQueue().then(function (q) {
            return q.filter(function (op) { return op.status === 'pending' }).length
        })
    }

    global.Sync = {
        enqueue: enqueue,
        processQueue: processQueue,
        retryFailed: retryFailed,
        getQueue: getQueue,
        getCount: getCount,
        registerSync: registerSync,
        init: function () {
            window.addEventListener('online', function () {
                if (global.Store && global.Store.state) {
                    global.Store.state.isOnline = true
                }
                processQueue()
            })
            window.addEventListener('offline', function () {
                if (global.Store && global.Store.state) {
                    global.Store.state.isOnline = false
                }
            })
            registerSync()
            return processQueue()
        }
    }
})(window)
