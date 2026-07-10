;(function (global) {
    'use strict'

    function svcName(id) {
        var s = Store.getServiceById(id)
        return s ? s.name : '?'
    }

    function barName(id) {
        var b = Store.getBarberById(id)
        return b ? b.name : '-'
    }

    function stBadge(s) {
        if (s === 'done') return '<span class="text-xs px-1.5 py-0.5 rounded bg-green-900/30 text-accent2">Selesai</span>'
        if (s === 'cancel') return '<span class="text-xs px-1.5 py-0.5 rounded bg-red-900/30 text-danger">Batal</span>'
        return '<span class="text-xs px-1.5 py-0.5 rounded bg-yellow-900/30 text-amber">Menunggu</span>'
    }

    function getLoyal(c) { return Store.getLoyalty(c) }
    function getBP(id) { return Store.getBarberPhoto(id) }
    function getSP() { return Store.getShopPhoto() }

    // SVG Icons for navigation
    var ICONS = {
        home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5"><path d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-4 0a1 1 0 01-1-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 01-1 1"/></svg>',
        calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
        chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>',
        users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>',
        settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z"/></svg>',
        plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" class="w-6 h-6"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
        check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4"><polyline points="20 6 9 17 4 12"/></svg>',
        x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" class="w-4 h-4"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
        share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>',
        wallet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>'
    }

    var App = {
        setup: function () {
            var state = Store.state

            // Auth
            var authMode = Vue.ref('login')
            var authName = Vue.ref('')
            var authPhone = Vue.ref('')
            var authPassword = Vue.ref('')
            var authConfirm = Vue.ref('')

            var authHint = Vue.computed(function () {
                if (authMode.value === 'login') return 'Masuk'
                if (state.users.length === 0) return 'Daftar Admin'
                return 'Buat Akun (Barber)'
            })

            var sessionInitial = Vue.computed(function () {
                if (!state.session) return '?'
                var s = state.session.name || state.session.phone || ''
                return s.charAt(0).toUpperCase()
            })

            var todayDisplay = Vue.computed(function () {
                return 'Hari ini, ' + Utils.fmtDate(Utils.todayStr()) + (state.session ? ' - ' + Utils.escapeHtml(state.session.name) : '')
            })

            var prevScreen = Vue.ref('dashboardScreen')

            var navTabs = Vue.computed(function () {
                var tabs = [
                    { id: 'dashboardScreen', icon: ICONS.home, label: 'Beranda' },
                    { id: 'scheduleScreen', icon: ICONS.calendar, label: 'Jadwal' },
                    { id: 'reportsScreen', icon: ICONS.chart, label: 'Laporan' },
                    { id: 'customersScreen', icon: ICONS.users, label: 'Pelanggan' }
                ]
                if (state.session && state.session.role === 'admin') {
                    tabs.push({ id: 'settingsScreen', icon: ICONS.settings, label: 'Setelan' })
                }
                return tabs
            })

            function toggleAuthMode() {
                authMode.value = authMode.value === 'login' ? 'register' : 'login'
                authName.value = ''; authPhone.value = ''; authPassword.value = ''; authConfirm.value = ''
            }

            function handleAuth() {
                if (authMode.value === 'register') {
                    if (!authName.value) { Store.showToast('Isi nama'); return }
                    if (authPassword.value.length < 4) { Store.showToast('Password min 4 karakter'); return }
                    if (authPassword.value !== authConfirm.value) { Store.showToast('Password tidak cocok'); return }
                    Store.register(authName.value, authPhone.value, authPassword.value)
                } else {
                    Store.login(authPhone.value, authPassword.value)
                }
                authPassword.value = ''; authConfirm.value = ''
            }

            function go(s) {
                if (s === 'accountScreen') {
                    prevScreen.value = state.currentScreen
                }
                Store.go(s)
            }

            // Dashboard
            var dashIncome = Vue.ref(0), dashDone = Vue.ref(0), dashWaiting = Vue.ref(0), dashUnpaid = Vue.ref(0)
            var waitingList = Vue.ref([])

            Vue.watch(function () { return [state.bookings, state.currentScreen] }, function () {
                if (state.currentScreen !== 'dashboardScreen') return
                calcDashboard()
            }, { immediate: true })

            function calcDashboard() {
                var today = Utils.todayStr()
                var inc = 0, dn = 0, wt = 0, unp = 0, wl = []
                for (var i = 0; i < state.bookings.length; i++) {
                    var b = state.bookings[i]
                    if (b.status === 'waiting') { wt++; wl.push(b) }
                    if (b.status === 'done' && b.date === today) {
                        dn++
                        if (b.paid && !b.free) {
                            var svc = Store.getServiceById(b.serviceId)
                            inc += svc ? Number(svc.price) : 0
                        }
                        if (!b.paid && !b.free) unp++
                    }
                }
                wl.sort(function (a, c) { return a.time.localeCompare(c.time) })
                dashIncome.value = inc; dashDone.value = dn; dashWaiting.value = wt; dashUnpaid.value = unp
                waitingList.value = wl
            }

            function doComplete(id) { Store.completeBooking(id); calcDashboard() }
            function doCancel(id) { if (confirm('Batalkan booking?')) { Store.cancelBooking(id); calcDashboard() } }
            function doDelete(id) { if (confirm('Hapus booking?')) { Store.deleteBooking(id); calcDashboard() } }
            function doShare(b) { Store.shareBookingLink(b) }
            function doTogglePaid(id) { Store.togglePaid(id); loadSchedule() }

            function editBook(id) {
                var b = Store.findById(state.bookings, id)
                if (!b) return
                isEditing.value = true; editId.value = id
                bkPhone.value = b.customerPhone; bkService.value = b.serviceId
                bkBarber.value = b.barberId; bkDate.value = b.date
                bkTime.value = b.time; bkNote.value = b.note || ''
                go('bookingScreen')
            }

            // Schedule
            var schedDate = Vue.ref(Utils.todayStr())
            var schedList = Vue.ref([])

            Vue.watch(function () { return state.currentScreen }, function () {
                if (state.currentScreen === 'scheduleScreen') loadSchedule()
            })

            function loadSchedule() {
                if (!schedDate.value) schedDate.value = Utils.todayStr()
                var bs = Store.getBookingsByDate(schedDate.value).slice()
                bs.sort(function (a, b) { return a.time.localeCompare(b.time) })
                schedList.value = bs
            }

            // Reports
            var periods = [{ val: 'today', lbl: 'Hari Ini' }, { val: '7', lbl: '7 Hari' }, { val: '30', lbl: '30 Hari' }, { val: 'custom', lbl: 'Custom' }]
            var reportPeriod = Vue.ref('today')
            var reportFrom = Vue.ref(Utils.todayStr())
            var reportTo = Vue.ref(Utils.todayStr())
            var reportShowCustom = Vue.ref(false)
            var reportData = Vue.ref({ dates: [], daily: {}, barbers: {}, income: 0, count: 0, avg: 0, unpaid: 0 })
            var chartMax = Vue.ref(0)

            Vue.watch(function () { return [state.currentScreen, reportPeriod.value, reportFrom.value, reportTo.value] }, function () {
                if (state.currentScreen !== 'reportsScreen') return
                calcReport()
            }, { immediate: false })

            function setPeriod(p) {
                reportPeriod.value = p
                reportShowCustom.value = p === 'custom'
                calcReport()
            }

            function calcReport() {
                var today = Utils.todayStr()
                var from, to
                if (reportPeriod.value === 'today') { from = today; to = today }
                else if (reportPeriod.value === '7') { from = Utils.addDays(today, -6); to = today }
                else if (reportPeriod.value === '30') { from = Utils.addDays(today, -29); to = today }
                else { from = reportFrom.value || today; to = reportTo.value || today; if (from > to) { var t = from; from = to; to = t } }
                reportData.value = Store.getReport(from, to)
                chartMax.value = 0
                for (var i = 0; i < reportData.value.dates.length; i++) {
                    var v = reportData.value.daily[reportData.value.dates[i]] || 0
                    if (v > chartMax.value) chartMax.value = v
                }
            }

            function chartH(d) {
                var v = reportData.value.daily[d] || 0
                if (!chartMax.value) return 0
                return Math.max(v ? 6 : 0, Math.round((v / chartMax.value) * 100))
            }

            function doExport() {
                var today = Utils.todayStr()
                var from, to
                if (reportPeriod.value === 'today') { from = today; to = today }
                else if (reportPeriod.value === '7') { from = Utils.addDays(today, -6); to = today }
                else if (reportPeriod.value === '30') { from = Utils.addDays(today, -29); to = today }
                else { from = reportFrom.value || today; to = reportTo.value || today; if (from > to) { var t = from; from = to; to = t } }
                Store.exportCSV(from, to)
            }

            // Customers
            var custSearch = Vue.ref('')
            var filteredCust = Vue.computed(function () {
                var q = (custSearch.value || '').toLowerCase()
                var cs = state.customers.slice()
                cs.sort(function (a, b) { return (b.lastVisit || '').localeCompare(a.lastVisit || '') })
                if (!q) return cs
                return cs.filter(function (c) { return (c.phone + ' ' + (c.name || '')).toLowerCase().indexOf(q) !== -1 })
            })

            var custDetPhone = Vue.ref(''), custDetName = Vue.ref(''), custDetNote = Vue.ref('')
            var custDetVisit = Vue.ref(0), custDetLast = Vue.ref(''), custDetStamps = Vue.ref(0), custDetFree = Vue.ref(false)
            var custDetHist = Vue.ref([])
            var custDetTargetPhone = Vue.ref('')

            function viewCust(phone) {
                custDetTargetPhone.value = phone
                var c = null
                for (var i = 0; i < state.customers.length; i++) {
                    if (state.customers[i].phone === phone) { c = state.customers[i]; break }
                }
                if (!c) return
                custDetPhone.value = c.phone
                custDetName.value = c.name || ''
                custDetNote.value = c.note || ''
                custDetVisit.value = c.visitCount || 0
                custDetLast.value = c.lastVisit ? Utils.fmtDate(c.lastVisit) : '-'
                var loy = Store.getLoyalty(c)
                custDetStamps.value = loy.stamps
                custDetFree.value = loy.freeAvailable

                var hist = state.bookings.filter(function (b) { return b.customerPhone === phone }).slice()
                hist.sort(function (a, b) { return (b.date + b.time).localeCompare(a.date + a.time) })
                custDetHist.value = hist
                go('customerDetailScreen')
            }

            function saveCustDet() {
                Store.updateCustomerDetail(custDetTargetPhone.value, custDetName.value, custDetNote.value)
            }

            function bookForCust() {
                isEditing.value = false; editId.value = null
                bkPhone.value = custDetTargetPhone.value
                bkService.value = ''; bkBarber.value = ''; bkDate.value = Utils.todayStr(); bkTime.value = '09:00'; bkNote.value = ''
                go('bookingScreen')
            }

            // Booking Form
            var bkPhone = Vue.ref(''), bkService = Vue.ref(''), bkBarber = Vue.ref('')
            var bkDate = Vue.ref(Utils.todayStr()), bkTime = Vue.ref('09:00'), bkNote = Vue.ref('')
            var isEditing = Vue.ref(false), editId = Vue.ref(null)

            var timeSlots = []
            for (var h = 9; h <= 20; h++) {
                for (var m = 0; m < 60; m += 30) {
                    timeSlots.push(String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0'))
                }
            }

            var bookLink = Vue.computed(function () { return Store.generateBookingLink() })

            function submitBook() {
                if (!bkPhone.value || !bkService.value || !bkBarber.value || !bkDate.value || !bkTime.value) {
                    Store.showToast('Lengkapi semua field')
                    return
                }
                if (isEditing.value) {
                    Store.updateBooking(editId.value, { customerPhone: bkPhone.value, serviceId: bkService.value, barberId: bkBarber.value, date: bkDate.value, time: bkTime.value, note: bkNote.value })
                    isEditing.value = false; editId.value = null
                    go('dashboardScreen')
                } else {
                    Store.addBooking({ customerPhone: bkPhone.value, serviceId: bkService.value, barberId: bkBarber.value, date: bkDate.value, time: bkTime.value, note: bkNote.value })
                    bkPhone.value = ''; bkService.value = ''; bkBarber.value = ''
                    bkDate.value = Utils.todayStr(); bkTime.value = '09:00'; bkNote.value = ''
                    go('dashboardScreen')
                }
            }

            function copyLink() {
                navigator.clipboard.writeText(bookLink.value)
                Store.showToast('Link disalin')
            }

            function shareWA() {
                var text = 'Booking ' + state.settings.shopName + '\n' + bookLink.value
                window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank')
            }

            // Manage Services
            var svcFormName = Vue.ref(''), svcPrice = Vue.ref(''), svcDuration = Vue.ref(''), svcComm = Vue.ref(''), svcLoyalty = Vue.ref(true)
            var editingSvc = Vue.ref(false), editSvcId = Vue.ref(null)

            function saveSvc() {
                if (!svcFormName.value || !svcPrice.value || !svcDuration.value) {
                    Store.showToast('Isi semua field')
                    return
                }
                if (editingSvc.value) {
                    Store.updateService(editSvcId.value, { name: svcFormName.value, price: svcPrice.value, duration: svcDuration.value, commissionPercent: svcComm.value, loyalty: svcLoyalty.value })
                    editingSvc.value = false; editSvcId.value = null
                } else {
                    Store.addService({ name: svcFormName.value, price: svcPrice.value, duration: svcDuration.value, commissionPercent: svcComm.value, loyalty: svcLoyalty.value })
                }
                svcFormName.value = ''; svcPrice.value = ''; svcDuration.value = ''; svcComm.value = ''; svcLoyalty.value = true
            }

            function editSvc(s) {
                editingSvc.value = true; editSvcId.value = s.id
                svcFormName.value = s.name; svcPrice.value = s.price; svcDuration.value = s.duration
                svcComm.value = s.commissionPercent || ''; svcLoyalty.value = s.loyalty !== false
            }

            function delSvc(id) { if (confirm('Hapus layanan?')) Store.deleteService(id) }

            // Manage Barbers
            var barFormName = Vue.ref(''), barPhone = Vue.ref(''), barComm = Vue.ref('')
            var editingBar = Vue.ref(false), editBarId = Vue.ref(null)

            function saveBar() {
                if (!barFormName.value) { Store.showToast('Isi nama'); return }
                if (editingBar.value) {
                    Store.updateBarber(editBarId.value, { name: barFormName.value, phone: barPhone.value, commissionPercent: barComm.value })
                    editingBar.value = false; editBarId.value = null
                } else {
                    Store.addBarber({ name: barFormName.value, phone: barPhone.value, commissionPercent: barComm.value })
                }
                barFormName.value = ''; barPhone.value = ''; barComm.value = ''
            }

            function editBar(b) {
                editingBar.value = true; editBarId.value = b.id
                barFormName.value = b.name; barPhone.value = b.phone || ''; barComm.value = b.commissionPercent || ''
            }

            function delBar(id) { if (confirm('Hapus barber?')) Store.deleteBarber(id) }

            async function uploadBP(barberId, event) {
                var file = event.target.files && event.target.files[0]
                if (!file) return
                try {
                    var base64 = await Compress.compress(file)
                    Store.saveBarberPhoto(barberId, base64)
                } catch (err) {
                    Store.showToast(err.message || 'Gagal upload')
                }
                event.target.value = ''
            }

            // Settings
            var shopNameInput = Vue.ref('')
            Vue.watch(function () { return state.settings.shopName }, function (v) { shopNameInput.value = v || '' }, { immediate: true })

            function saveShop() {
                var set = state.settings
                set.shopName = shopNameInput.value.trim() || 'BarberHub'
                DB.LS.set('settings', set)
                Store.showToast('Nama toko disimpan')
            }

            async function uploadSP(event) {
                var file = event.target.files && event.target.files[0]
                if (!file) return
                try {
                    var base64 = await Compress.compress(file)
                    Store.saveShopPhoto(base64)
                } catch (err) {
                    Store.showToast(err.message || 'Gagal upload')
                }
                event.target.value = ''
            }

            // Users
            var newUName = Vue.ref(''), newUPhone = Vue.ref(''), newUPwd = Vue.ref('')

            function addUser() {
                if (!newUName.value || !newUPhone.value || !newUPwd.value) { Store.showToast('Lengkapi field'); return }
                if (newUPwd.value.length < 4) { Store.showToast('Password min 4 karakter'); return }
                for (var i = 0; i < state.users.length; i++) {
                    if (state.users[i].phone === newUPhone.value) { Store.showToast('Nomor HP sudah terdaftar'); return }
                }
                var user = { id: Utils.genId(), name: newUName.value, phone: newUPhone.value, pwdHash: Utils.hashPwd(newUPwd.value), role: 'barber' }
                state.users.push(user)
                DB.put('users', user)
                newUName.value = ''; newUPhone.value = ''; newUPwd.value = ''
                Store.showToast('Barber ditambahkan')
            }

            function delUser(id) {
                if (!confirm('Hapus user ini?')) return
                state.users = state.users.filter(function (x) { return x.id !== id })
                DB.delete('users', id)
            }

            // Backup / Restore / Reset
            function doBackup() {
                var data = {
                    type: 'barberhub-backup', exportedAt: new Date().toISOString(),
                    services: state.services, barbers: state.barbers,
                    bookings: state.bookings, customers: state.customers,
                    users: state.users, settings: state.settings
                }
                var blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
                var url = URL.createObjectURL(blob)
                var a = document.createElement('a')
                a.href = url; a.download = 'barberhub-backup-' + Utils.todayStr() + '.json'
                document.body.appendChild(a); a.click(); document.body.removeChild(a)
                URL.revokeObjectURL(url)
                Store.showToast('Backup diunduh')
            }

            function doRestore(event) {
                var file = event.target.files && event.target.files[0]
                if (!file) return
                var reader = new FileReader()
                reader.onload = function (e) {
                    try {
                        var data = JSON.parse(e.target.result)
                        if (!data || data.type !== 'barberhub-backup' || !Array.isArray(data.services)) {
                            alert('File backup tidak valid.'); return
                        }
                        if (!confirm('Impor akan menimpa data saat ini. Lanjut?')) return
                        state.services = data.services; state.barbers = data.barbers || []
                        state.bookings = data.bookings; state.customers = data.customers || []
                        state.users = data.users || []; if (data.settings) state.settings = data.settings
                        var p1 = DB.putMany('services', state.services)
                        var p2 = DB.putMany('barbers', state.barbers)
                        var p3 = DB.putMany('bookings', state.bookings)
                        var p4 = DB.putMany('customers', state.customers)
                        var p5 = DB.putMany('users', state.users)
                        Promise.all([p1, p2, p3, p4, p5]).then(function () {
                            DB.LS.set('settings', state.settings)
                            alert('Data berhasil diimpor.')
                        })
                    } catch (err) { alert('Gagal membaca file: ' + err.message) }
                }
                reader.readAsText(file)
                event.target.value = ''
            }

            function doReset() {
                if (!confirm('HAPUS SEMUA data layanan, barber, booking, pelanggan & user?')) return
                if (!confirm('Yakin? Data tidak bisa dikembalikan tanpa backup.')) return
                state.services = []; state.barbers = []; state.bookings = []; state.customers = []; state.users = []
                var stores = ['services', 'barbers', 'bookings', 'customers', 'users']
                Promise.all(stores.map(function (s) { return DB.delete(s, '__all__').catch(function () {}) }))
                Store.showToast('Semua data dihapus. Refresh halaman.')
            }

            // Logout
            function logout() { Store.logout() }

            function doUpdatePay(id, paid, method) {
                Store.updateBookingPayment(id, paid, method)
                if (state.currentScreen === 'reportsScreen') calcReport()
                if (state.currentScreen === 'scheduleScreen') loadSchedule()
                if (state.currentScreen === 'dashboardScreen') calcDashboard()
            }

            // Init
            Store.init().catch(function (err) {
                console.error('Store init failed:', err)
                var el = document.getElementById('initError')
                if (el) { el.textContent = 'Error: ' + (err.message || err); el.classList.remove('hidden') }
            })

            var payMethods = ['Tunai', 'Transfer', 'QRIS', 'Debit', 'E-Wallet']
            var reportPayFilter = Vue.ref('all')

            var reportUnpaidFilt = Vue.computed(function () {
                var list = reportData.value.unpaidList || []
                if (reportPayFilter.value === 'all') return list
                return list.filter(function (b) { return (b.method || 'Tunai') === reportPayFilter.value })
            })

            return {
                state: state, Utils: Utils,
                authMode: authMode, authName: authName, authPhone: authPhone,
                authPassword: authPassword, authConfirm: authConfirm, authHint: authHint,
                sessionInitial: sessionInitial, todayDisplay: todayDisplay, prevScreen: prevScreen,
                navTabs: navTabs, toggleAuthMode: toggleAuthMode, handleAuth: handleAuth, go: go,
                dashIncome: dashIncome, dashDone: dashDone, dashWaiting: dashWaiting, dashUnpaid: dashUnpaid,
                waitingList: waitingList, doComplete: doComplete, doCancel: doCancel, doDelete: doDelete,
                doShare: doShare, doTogglePaid: doTogglePaid, editBook: editBook,
                schedDate: schedDate, schedList: schedList, loadSchedule: loadSchedule,
                stBadge: stBadge, svcName: svcName, barName: barName,
                periods: periods, reportPeriod: reportPeriod, reportFrom: reportFrom, reportTo: reportTo,
                reportShowCustom: reportShowCustom, reportData: reportData, setPeriod: setPeriod,
                chartH: chartH, doExport: doExport,
                custSearch: custSearch, filteredCust: filteredCust, getLoyal: getLoyal, viewCust: viewCust,
                custDetPhone: custDetPhone, custDetName: custDetName, custDetNote: custDetNote,
                custDetVisit: custDetVisit, custDetLast: custDetLast, custDetStamps: custDetStamps,
                custDetFree: custDetFree, custDetHist: custDetHist, saveCustDet: saveCustDet, bookForCust: bookForCust,
                bkPhone: bkPhone, bkService: bkService, bkBarber: bkBarber,
                bkDate: bkDate, bkTime: bkTime, bkNote: bkNote, timeSlots: timeSlots,
                isEditing: isEditing, bookLink: bookLink, submitBook: submitBook, copyLink: copyLink, shareWA: shareWA,
                svcFormName: svcFormName, svcPrice: svcPrice, svcDuration: svcDuration, svcComm: svcComm, svcLoyalty: svcLoyalty,
                editingSvc: editingSvc, saveSvc: saveSvc, editSvc: editSvc, delSvc: delSvc,
                barFormName: barFormName, barPhone: barPhone, barComm: barComm,
                editingBar: editingBar, saveBar: saveBar, editBar: editBar, delBar: delBar,
                uploadBP: uploadBP, getBP: getBP,
                shopNameInput: shopNameInput, saveShop: saveShop, uploadSP: uploadSP, getSP: getSP,
                newUName: newUName, newUPhone: newUPhone, newUPwd: newUPwd, addUser: addUser, delUser: delUser,
                doBackup: doBackup, doRestore: doRestore, doReset: doReset, logout: logout,
                ICONS: ICONS, payMethods: payMethods, reportPayFilter: reportPayFilter,
                reportUnpaidFilt: reportUnpaidFilt,
                doUpdatePay: doUpdatePay
            }
        }
    }

    function bootstrap() {
        // Lock screen orientation on mobile
        try {
            if (screen.orientation && screen.orientation.lock) {
                screen.orientation.lock('portrait-primary').catch(function () {})
            }
        } catch (e) {}
        // Listen for orientation changes
        try {
            screen.orientation.addEventListener('change', function () {
                var el = document.getElementById('orientation-blocker')
                if (el && screen.orientation) {
                    el.style.display = screen.orientation.type.includes('landscape') ? 'flex' : 'none'
                }
            })
        } catch (e) {}

        var app = Vue.createApp(App)
        app.mount('#app')
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', bootstrap)
    } else {
        bootstrap()
    }
})(window)
