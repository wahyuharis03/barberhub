;(function (global) {
    'use strict'

    function formatRp(n) {
        n = Number(n) || 0
        try { return 'Rp ' + n.toLocaleString('id-ID') } catch (e) {}
        return 'Rp ' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.')
    }

    function hashPwd(str) {
        var h = 5381
        str = String(str)
        for (var i = 0; i < str.length; i++) {
            h = ((h << 5) + h + str.charCodeAt(i)) & 0xffffffff
        }
        return 'h' + (h >>> 0).toString(36)
    }

    function genId() {
        return Date.now().toString(36) + Math.random().toString(36).slice(2, 7)
    }

    function todayStr() {
        var d = new Date()
        var m = String(d.getMonth() + 1).padStart(2, '0')
        var day = String(d.getDate()).padStart(2, '0')
        return d.getFullYear() + '-' + m + '-' + day
    }

    function fmtDate(s) {
        var months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Ags', 'Sep', 'Okt', 'Nov', 'Des']
        var p = String(s).split('-')
        if (p.length < 3) return s
        return p[2] + ' ' + months[parseInt(p[1], 10) - 1] + ' ' + p[0]
    }

    function escapeHtml(s) {
        return String(s == null ? '' : s)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;')
            .replace(/>/g, '&gt;').replace(/"/g, '&quot;')
    }

    function toWa(phone) {
        var d = String(phone || '').replace(/\D/g, '')
        if (!d) return ''
        if (d.charAt(0) === '0') d = '62' + d.slice(1)
        else if (d.slice(0, 2) !== '62') d = '62' + d
        return d
    }

    function checkClash(bookings, barberId, date, time) {
        for (var i = 0; i < bookings.length; i++) {
            var b = bookings[i]
            if (b.status === 'waiting' && b.barberId === barberId && b.date === date && b.time === time) {
                return b
            }
        }
        return null
    }

    function addDays(s, n) {
        var p = s.split('-')
        var d = new Date(+p[0], +p[1] - 1, +p[2])
        d.setDate(d.getDate() + n)
        var m = String(d.getMonth() + 1).padStart(2, '0')
        var day = String(d.getDate()).padStart(2, '0')
        return d.getFullYear() + '-' + m + '-' + day
    }

    function debounce(fn, delay) {
        var timer = null
        return function () {
            var ctx = this, args = arguments
            if (timer) clearTimeout(timer)
            timer = setTimeout(function () { fn.apply(ctx, args) }, delay)
        }
    }

    global.Utils = {
        formatRp: formatRp,
        hashPwd: hashPwd,
        genId: genId,
        todayStr: todayStr,
        fmtDate: fmtDate,
        escapeHtml: escapeHtml,
        toWa: toWa,
        checkClash: checkClash,
        addDays: addDays,
        debounce: debounce
    }
})(window)
