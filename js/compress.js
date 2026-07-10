;(function (global) {
    'use strict'

    var MAX_DIMENSION = 800
    var QUALITY = 0.7
    var MAX_FILE_SIZE = 2 * 1024 * 1024
    var MAX_BARBER_PHOTOS = 3
    var MAX_SHOP_PHOTOS = 1

    function supportsWebP() {
        var canvas = document.createElement('canvas')
        canvas.width = 1; canvas.height = 1
        return canvas.toDataURL('image/webp').indexOf('image/webp') === 0
    }

    function compress(file) {
        return new Promise(function (resolve, reject) {
            if (file.size > MAX_FILE_SIZE) {
                reject(new Error('File terlalu besar. Maksimal 2MB'))
                return
            }

            var img = new Image()
            var url = URL.createObjectURL(file)

            img.onload = function () {
                URL.revokeObjectURL(url)

                var canvas = document.createElement('canvas')
                var ctx = canvas.getContext('2d')

                var w = img.width, h = img.height
                if (w > MAX_DIMENSION || h > MAX_DIMENSION) {
                    var ratio = Math.min(MAX_DIMENSION / w, MAX_DIMENSION / h)
                    w = Math.round(w * ratio)
                    h = Math.round(h * ratio)
                }

                canvas.width = w
                canvas.height = h
                ctx.drawImage(img, 0, 0, w, h)

                var format = supportsWebP() ? 'image/webp' : 'image/jpeg'
                var base64 = canvas.toDataURL(format, QUALITY)
                resolve(base64)
            }

            img.onerror = function () {
                URL.revokeObjectURL(url)
                reject(new Error('Gagal membaca gambar'))
            }

            img.src = url
        })
    }

    function getSizeInKB(base64) {
        if (!base64) return 0
        return Math.round((base64.length * 3) / 4 / 1024)
    }

    global.Compress = {
        compress: compress,
        getSizeInKB: getSizeInKB,
        MAX_BARBER_PHOTOS: MAX_BARBER_PHOTOS,
        MAX_SHOP_PHOTOS: MAX_SHOP_PHOTOS,
        supportsWebP: supportsWebP
    }
})(window)
