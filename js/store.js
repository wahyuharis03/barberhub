;(function (global) {
    'use strict'

    var state = Vue.reactive({
        session: null,
        users: [],
        services: [],
        barbers: [],
        bookings: [],
        customers: [],
        expenses: [],
        settings: { shopName: 'BarberHub', currency: 'Rp', commissionDefault: 0 },
        currentScreen: 'authScreen',
        toast: null,
        isOnline: navigator.onLine,
        barberPhotos: {},
        shopPhoto: null,
        loading: false
    })

    var toastTimer = null

    function showToast(msg) {
        state.toast = msg
        if (toastTimer) clearTimeout(toastTimer)
        toastTimer = setTimeout(function () { state.toast = null }, 2000)
    }

    function go(screen) {
        if (screen === 'settingsScreen' || screen === 'manageServicesScreen' || screen === 'manageBarbersScreen') {
            if (!state.session || state.session.role !== 'admin') {
                showToast('Akses terbatas untuk admin')
                return
            }
        }
        state.currentScreen = screen
        window.scrollTo(0, 0)
    }

    function login(phone, password) {
        var users = state.users
        for (var i = 0; i < users.length; i++) {
            if (users[i].phone === phone && users[i].pwdHash === Utils.hashPwd(password)) {
                state.session = { id: users[i].id, name: users[i].name, phone: users[i].phone, role: users[i].role }
                DB.LS.set('session', state.session.id)
                backupUsers()
                go('dashboardScreen')
                return true
            }
        }
        showToast('Nomor HP / password salah')
        return false
    }

    function register(name, phone, password) {
        if (state.users.some(function (u) { return u.phone === phone })) {
            showToast('Nomor HP sudah terdaftar')
            return false
        }
        var role = state.users.length === 0 ? 'admin' : 'barber'
        var user = { id: Utils.genId(), name: name, phone: phone, pwdHash: Utils.hashPwd(password), role: role }
        state.users.push(user)
        backupUsers()
        DB.put('users', user)
        state.session = { id: user.id, name: user.name, phone: user.phone, role: user.role }
        DB.LS.set('session', user.id)
        go('dashboardScreen')
        return true
    }

    function logout() {
        state.session = null
        DB.LS.remove('session')
        state.currentScreen = 'authScreen'
    }

    function seedIfFirstRun() {
        if (state.services.length > 0) return
        var defaultServices = [
            { id: Utils.genId(), name: 'Potong Rambut', price: 25000, duration: 30, loyalty: true, commissionPercent: 0 },
            { id: Utils.genId(), name: 'Cukur + Creambath', price: 40000, duration: 60, loyalty: true, commissionPercent: 0 },
            { id: Utils.genId(), name: 'Anak-anak', price: 15000, duration: 20, loyalty: true, commissionPercent: 0 },
            { id: Utils.genId(), name: 'Hair Tattoo', price: 35000, duration: 45, loyalty: true, commissionPercent: 0 }
        ]
        state.services = defaultServices
        DB.putMany('services', defaultServices)

        var defaultBarber = { id: Utils.genId(), name: 'Barber Utama', phone: '', commissionPercent: 50 }
        state.barbers = [defaultBarber]
        DB.put('barbers', defaultBarber)

        // Create default admin if no users exist
        if (state.users.length === 0) {
            var admin = { id: Utils.genId(), name: 'Admin', phone: 'admin', pwdHash: Utils.hashPwd('admin'), role: 'admin' }
            state.users.push(admin)
            DB.put('users', admin)
        }
        backupUsers()
    }

    function backupUsers() {
        DB.LS.set('users_backup', state.users)
    }

    function addService(data) {
        var svc = { id: Utils.genId(), name: data.name, price: Number(data.price), duration: Number(data.duration), loyalty: data.loyalty, commissionPercent: Number(data.commissionPercent) || 0 }
        state.services.push(svc)
        DB.put('services', svc)
        showToast('Layanan ditambahkan')
    }

    function updateService(id, data) {
        for (var i = 0; i < state.services.length; i++) {
            if (state.services[i].id === id) {
                state.services[i].name = data.name
                state.services[i].price = Number(data.price)
                state.services[i].duration = Number(data.duration)
                state.services[i].loyalty = data.loyalty
                state.services[i].commissionPercent = Number(data.commissionPercent) || 0
                DB.put('services', state.services[i])
                showToast('Layanan diupdate')
                return
            }
        }
    }

    function deleteService(id) {
        var bookings = state.bookings
        for (var i = 0; i < bookings.length; i++) {
            if (bookings[i].serviceId === id) { showToast('Layanan masih dipakai di booking'); return }
        }
        state.services = state.services.filter(function (x) { return x.id !== id })
        DB.delete('services', id)
        showToast('Layanan dihapus')
    }

    function addBarber(data) {
        var barber = { id: Utils.genId(), name: data.name, phone: data.phone || '', commissionPercent: Number(data.commissionPercent) || 50 }
        state.barbers.push(barber)
        DB.put('barbers', barber)
        showToast('Barber ditambahkan')
    }

    function updateBarber(id, data) {
        for (var i = 0; i < state.barbers.length; i++) {
            if (state.barbers[i].id === id) {
                state.barbers[i].name = data.name
                state.barbers[i].phone = data.phone || ''
                state.barbers[i].commissionPercent = Number(data.commissionPercent) || 50
                DB.put('barbers', state.barbers[i])
                showToast('Barber diupdate')
                return
            }
        }
    }

    function deleteBarber(id) {
        var bookings = state.bookings
        for (var i = 0; i < bookings.length; i++) {
            if (bookings[i].barberId === id) { showToast('Barber masih punya booking'); return }
        }
        state.barbers = state.barbers.filter(function (x) { return x.id !== id })
        DB.delete('barbers', id)
        showToast('Barber dihapus')
    }

    function addBooking(data) {
        var clash = Utils.checkClash(state.bookings, data.barberId, data.date, data.time)
        if (clash) {
            showToast('Barber sudah ada jadwal di jam ini')
            return false
        }

        var bk = {
            id: Utils.genId(),
            customerPhone: data.customerPhone,
            serviceId: data.serviceId,
            barberId: data.barberId,
            date: data.date,
            time: data.time,
            status: 'waiting',
            paid: false,
            method: null,
            note: data.note || '',
            free: false,
            createdAt: Date.now()
        }
        state.bookings.push(bk)
        DB.put('bookings', bk)
        upsertCustomer(data.customerPhone, data.serviceId)
        setCustomerPrefBarber(data.customerPhone, data.barberId)

        if (!navigator.onLine) {
            Sync.enqueue({ type: 'create', store: 'bookings', data: bk })
        }

        showToast('Booking dibuat')
        return true
    }

    function updateBooking(id, data) {
        for (var i = 0; i < state.bookings.length; i++) {
            if (state.bookings[i].id === id) {
                var bk = state.bookings[i]
                bk.customerPhone = data.customerPhone
                bk.serviceId = data.serviceId
                bk.barberId = data.barberId
                bk.date = data.date
                bk.time = data.time
                bk.note = data.note || ''
                DB.put('bookings', bk)
                showToast('Booking diupdate')
                return
            }
        }
    }

    function updateBookingPayment(id, paid, method) {
        for (var i = 0; i < state.bookings.length; i++) {
            if (state.bookings[i].id === id) {
                var b = state.bookings[i]
                b.paid = paid
                b.method = method || 'Tunai'
                DB.put('bookings', b)
                showToast(paid ? 'Lunas (' + b.method + ')' : 'Tandai belum')
                return
            }
        }
    }

    function deleteBooking(id) {
        var bk = null
        for (var i = 0; i < state.bookings.length; i++) {
            if (state.bookings[i].id === id) { bk = state.bookings[i]; break }
        }
        state.bookings = state.bookings.filter(function (x) { return x.id !== id })
        DB.delete('bookings', id)

        if (bk && bk.status === 'done' && bk.customerPhone) {
            removeLoyaltyOnDelete(bk.customerPhone, bk.serviceId, !!bk.free)
        }
        showToast('Dihapus')
    }

    function completeBooking(id) {
        for (var i = 0; i < state.bookings.length; i++) {
            var b = state.bookings[i]
            if (b.id === id) {
                b.status = 'done'
                b.paid = true
                b.method = 'tunai'

                var ev = evaluateLoyalty(b.customerPhone, b.serviceId)
                if (ev.freeAvailable) {
                    redeemFree(b.customerPhone)
                    b.free = true
                    b.method = 'loyalty'
                } else {
                    var r = addStamp(b.customerPhone, b.serviceId)
                    if (r.earnedFree) showToast('Stempel 10/10! 1 potongan gratis')
                }

                DB.put('bookings', b)
                showToast(b.free ? 'Selesai (Gratis Loyalty)' : 'Selesai & lunas')
                return
            }
        }
    }

    function cancelBooking(id) {
        for (var i = 0; i < state.bookings.length; i++) {
            if (state.bookings[i].id === id) {
                state.bookings[i].status = 'cancel'
                DB.put('bookings', state.bookings[i])
                showToast('Dibatalkan')
                return
            }
        }
    }

    function togglePaid(id) {
        for (var i = 0; i < state.bookings.length; i++) {
            if (state.bookings[i].id === id) {
                state.bookings[i].paid = !state.bookings[i].paid
                if (state.bookings[i].paid && !state.bookings[i].method) state.bookings[i].method = 'tunai'
                DB.put('bookings', state.bookings[i])
                return
            }
        }
    }

    function getCustomerRef(phone) {
        phone = String(phone || '').trim()
        if (!phone) return null
        for (var i = 0; i < state.customers.length; i++) {
            if (state.customers[i].phone === phone) {
                return { cust: state.customers[i], index: i, all: state.customers }
            }
        }
        var c = {
            phone: phone, name: '', visitCount: 0, lastVisit: '',
            favServiceId: null, note: '', fav: {},
            stamps: 0, freeAvailable: false, prefBarberId: null
        }
        state.customers.push(c)
        DB.put('customers', c)
        return { cust: c, index: state.customers.length - 1, all: state.customers }
    }

    function upsertCustomer(phone, serviceId) {
        var ref = getCustomerRef(phone)
        if (!ref) return
        ref.cust.visitCount = (ref.cust.visitCount || 0) + 1
        ref.cust.lastVisit = Utils.todayStr()
        ref.cust.fav = ref.cust.fav || {}
        if (serviceId) ref.cust.fav[serviceId] = (ref.cust.fav[serviceId] || 0) + 1
        var bestId = null, bestN = 0
        for (var k in ref.cust.fav) {
            if (ref.cust.fav[k] > bestN) { bestN = ref.cust.fav[k]; bestId = k }
        }
        ref.cust.favServiceId = bestId
        DB.put('customers', ref.cust)
    }

    function addStamp(phone, serviceId) {
        var ref = getCustomerRef(phone)
        if (!ref) return { earnedFree: false }
        var svc = getServiceById(serviceId)
        if (!svc || !svc.loyalty) return { earnedFree: false }
        ref.cust.stamps = (ref.cust.stamps || 0) + 1
        var earned = false
        if (ref.cust.stamps >= 10) {
            ref.cust.stamps = 0
            ref.cust.freeAvailable = true
            earned = true
        }
        DB.put('customers', ref.cust)
        return { earnedFree: earned }
    }

    function redeemFree(phone) {
        var ref = getCustomerRef(phone)
        if (!ref) return
        ref.cust.freeAvailable = false
        ref.cust.stamps = 0
        DB.put('customers', ref.cust)
    }

    function evaluateLoyalty(phone, serviceId) {
        var ref = getCustomerRef(phone)
        if (!ref) return { freeAvailable: false }
        var svc = getServiceById(serviceId)
        return { freeAvailable: !!ref.cust.freeAvailable && !!(svc && svc.loyalty) }
    }

    function getLoyalty(cust) {
        return { stamps: (cust && cust.stamps) || 0, freeAvailable: !!(cust && cust.freeAvailable) }
    }

    function removeLoyaltyOnDelete(phone, serviceId, wasFree) {
        var ref = getCustomerRef(phone)
        if (!ref) return
        if (wasFree) ref.cust.freeAvailable = true
        else {
            var svc = getServiceById(serviceId)
            if (svc && svc.loyalty) ref.cust.stamps = Math.max(0, (ref.cust.stamps || 0) - 1)
        }
        DB.put('customers', ref.cust)
    }

    function setCustomerPrefBarber(phone, barberId) {
        var ref = getCustomerRef(phone)
        if (!ref) return
        ref.cust.prefBarberId = barberId || null
        DB.put('customers', ref.cust)
    }

    function updateCustomerDetail(phone, name, note) {
        var ref = getCustomerRef(phone)
        if (!ref) return
        ref.cust.name = name || ''
        ref.cust.note = note || ''
        DB.put('customers', ref.cust)
        showToast('Pelanggan disimpan')
    }

    function getServiceById(id) {
        for (var i = 0; i < state.services.length; i++) {
            if (state.services[i].id === id) return state.services[i]
        }
        return null
    }

    function getBarberById(id) {
        for (var i = 0; i < state.barbers.length; i++) {
            if (state.barbers[i].id === id) return state.barbers[i]
        }
        return null
    }

    function getBookingsByDate(date) {
        return state.bookings.filter(function (b) { return b.date === date })
    }

    function findById(list, id) {
        for (var i = 0; i < list.length; i++) { if (list[i].id === id) return list[i] }
        return null
    }

    function getReport(from, to) {
        var daily = {}
        var barberStats = {}
        var income = 0, count = 0, unpaid = 0

        for (var i = 0; i < state.bookings.length; i++) {
            var b = state.bookings[i]
            if (b.date < from || b.date > to) continue
            if (b.status !== 'done') continue

            var svc = getServiceById(b.serviceId)
            var bar = getBarberById(b.barberId)
            var price = b.free ? 0 : (svc ? Number(svc.price) : 0)

            if (!daily[b.date]) daily[b.date] = 0
            daily[b.date] += price

            if (b.paid) {
                income += price
                count++

                var commPercent = bar ? Number(bar.commissionPercent) : Number(state.settings.commissionDefault || 0)
                var svcComm = svc ? Number(svc.commissionPercent) : 0
                var finalComm = svcComm > 0 ? svcComm : commPercent
                var commission = Math.round(price * finalComm / 100)

                if (!barberStats[b.barberId]) {
                    barberStats[b.barberId] = { income: 0, count: 0, commission: 0, name: bar ? bar.name : '?' }
                }
                barberStats[b.barberId].income += price
                barberStats[b.barberId].count++
                barberStats[b.barberId].commission += commission
            } else {
                unpaid += price
            }
        }

        var dates = []
        var d = from
        var guard = 0
        while (d <= to && guard < 400) { dates.push(d); d = Utils.addDays(d, 1); guard++ }

        var unpaidList = state.bookings.filter(function (b) {
            return b.date >= from && b.date <= to && b.status === 'done' && !b.paid
        }).sort(function (a, b) { return (b.date + b.time).localeCompare(a.date + a.time) })

        return {
            dates: dates,
            daily: daily,
            barbers: barberStats,
            income: income,
            count: count,
            avg: count ? Math.round(income / count) : 0,
            unpaid: unpaid,
            unpaidList: unpaidList
        }
    }

    function exportCSV(from, to) {
        var bookings = state.bookings.filter(function (b) {
            return b.status === 'done' && b.date >= from && b.date <= to
        })
        bookings.sort(function (a, b) { return (a.date + a.time).localeCompare(b.date + b.time) })

        var rows = [['Tanggal', 'Waktu', 'Pelanggan', 'Layanan', 'Barber', 'Harga', 'Komisi', 'Status Bayar', 'Metode']]
        for (var i = 0; i < bookings.length; i++) {
            var b = bookings[i]
            var svc = getServiceById(b.serviceId)
            var bar = getBarberById(b.barberId)
            var price = b.free ? 0 : (svc ? svc.price : 0)
            var commPercent = bar ? Number(bar.commissionPercent) : 0
            var commission = b.free ? 0 : Math.round(price * commPercent / 100)

            rows.push([
                b.date, b.time, b.customerPhone,
                svc ? svc.name : '?', bar ? bar.name : '?',
                price, commission,
                b.paid ? 'Lunas' : 'Belum', b.method || ''
            ])
        }

        var csv = rows.map(function (r) {
            return r.map(function (c) {
                c = String(c == null ? '' : c)
                if (c.indexOf(',') !== -1 || c.indexOf('"') !== -1) c = '"' + c.replace(/"/g, '""') + '"'
                return c
            }).join(',')
        }).join('\r\n')

        var blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' })
        var url = URL.createObjectURL(blob)
        var a = document.createElement('a')
        a.href = url
        a.download = 'barberhub-laporan-' + from + '_' + to + '.csv'
        document.body.appendChild(a); a.click(); document.body.removeChild(a)
        URL.revokeObjectURL(url)
        showToast('CSV diunduh')
    }

    function saveBarberPhoto(barberId, base64) {
        var count = 0
        for (var key in state.barberPhotos) {
            if (state.barberPhotos[key]) count++
        }
        if (count >= Compress.MAX_BARBER_PHOTOS) {
            showToast('Maksimal ' + Compress.MAX_BARBER_PHOTOS + ' foto barber')
            return false
        }
        state.barberPhotos[barberId] = base64
        DB.put('images', { id: 'barber_' + barberId, base64: base64, type: 'barber', updatedAt: Date.now() })
        showToast('Foto barber disimpan (' + Compress.getSizeInKB(base64) + ' KB)')
        return true
    }

    function saveShopPhoto(base64) {
        state.shopPhoto = base64
        DB.put('images', { id: 'shop_photo', base64: base64, type: 'shop', updatedAt: Date.now() })
        showToast('Foto toko disimpan (' + Compress.getSizeInKB(base64) + ' KB)')
    }

    function getBarberPhoto(barberId) { return state.barberPhotos[barberId] || null }
    function getShopPhoto() { return state.shopPhoto }

    function generateBookingLink() {
        var params = 'shop=' + encodeURIComponent(state.settings.shopName)
        return window.location.origin + window.location.pathname + '?' + params
    }

    function shareBookingLink(booking) {
        var url = generateBookingLink()
        var svc = getServiceById(booking.serviceId)
        var text = 'Booking ' + (svc ? svc.name : '') + '\n' +
                   'Tanggal: ' + Utils.fmtDate(booking.date) + ' ' + booking.time + '\n' +
                   'Harga: ' + Utils.formatRp(svc ? svc.price : 0) + '\n\n' +
                   'Konfirmasi: ' + url

        if (navigator.share) {
            navigator.share({ text: text }).catch(function () {})
        } else {
            var num = Utils.toWa(booking.customerPhone)
            if (num) {
                window.open('https://wa.me/' + num + '?text=' + encodeURIComponent(text), '_blank')
            } else {
                showToast('Nomor HP pelanggan kosong')
            }
        }
    }

    function init() {
        state.loading = true

        return DB.init().then(function () {
            var promises = [
                DB.getAll('users').then(function (d) {
                    state.users = d || []
                    // Fallback to localStorage backup if IDB returned empty
                    if (state.users.length === 0) {
                        var bak = DB.LS.get('users_backup', [])
                        if (bak.length > 0) {
                            state.users = bak
                            // Sync back to IndexedDB
                            bak.forEach(function (u) { DB.put('users', u) })
                        }
                    }
                }),
                DB.getAll('services').then(function (d) { state.services = d || [] }),
                DB.getAll('barbers').then(function (d) { state.barbers = d || [] }),
                DB.getAll('bookings').then(function (d) { state.bookings = d || [] }),
                DB.getAll('customers').then(function (d) { state.customers = d || [] }),
                DB.getAll('expenses').then(function (d) { state.expenses = d || [] }),
                DB.getAll('images').then(function (d) {
                    if (d) {
                        d.forEach(function (img) {
                            if (img.type === 'barber') {
                                var barberId = img.id.replace('barber_', '')
                                state.barberPhotos[barberId] = img.base64
                            } else if (img.type === 'shop') {
                                state.shopPhoto = img.base64
                            }
                        })
                    }
                })
            ]

            return Promise.all(promises)
        }).then(function () {
            var set = DB.LS.get('settings', { shopName: 'BarberHub', currency: 'Rp', commissionDefault: 0 })
            state.settings = set

            seedIfFirstRun()

            var sessionId = DB.LS.get('session', null)
            if (sessionId) {
                for (var i = 0; i < state.users.length; i++) {
                    if (state.users[i].id === sessionId) {
                        state.session = {
                            id: state.users[i].id,
                            name: state.users[i].name,
                            phone: state.users[i].phone,
                            role: state.users[i].role
                        }
                        state.currentScreen = 'dashboardScreen'
                        break
                    }
                }
            }

            Sync.init()
            state.loading = false
        }).catch(function (err) {
            console.error('BarberHub init error:', err)
            state.loading = false
            showToast('Gagal memuat data: ' + (err.message || 'unknown'))
        })
    }

    global.Store = {
        state: state,
        go: go,
        showToast: showToast,
        init: init,
        login: login,
        register: register,
        logout: logout,
        addService: addService,
        updateService: updateService,
        deleteService: deleteService,
        getServiceById: getServiceById,
        addBarber: addBarber,
        updateBarber: updateBarber,
        deleteBarber: deleteBarber,
        getBarberById: getBarberById,
        addBooking: addBooking,
        updateBooking: updateBooking,
        updateBookingPayment: updateBookingPayment,
        deleteBooking: deleteBooking,
        completeBooking: completeBooking,
        cancelBooking: cancelBooking,
        togglePaid: togglePaid,
        getBookingsByDate: getBookingsByDate,
        findById: findById,
        getCustomerRef: getCustomerRef,
        upsertCustomer: upsertCustomer,
        addStamp: addStamp,
        redeemFree: redeemFree,
        evaluateLoyalty: evaluateLoyalty,
        getLoyalty: getLoyalty,
        updateCustomerDetail: updateCustomerDetail,
        getReport: getReport,
        exportCSV: exportCSV,
        saveBarberPhoto: saveBarberPhoto,
        saveShopPhoto: saveShopPhoto,
        getBarberPhoto: getBarberPhoto,
        getShopPhoto: getShopPhoto,
        generateBookingLink: generateBookingLink,
        shareBookingLink: shareBookingLink
    }
})(window)
