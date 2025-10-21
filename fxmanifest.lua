fx_version 'adamant'
game 'gta5'

Author 'Jakrino'
description 'Jakrino Load Screen V1.1'
version '1.1'

loadscreen 'web/index.html'
loadscreen_cursor 'yes'
loadscreen_manual_shutdown 'yes'

server_scripts {
    'server/*.lua'
}

files {
    'config/*.js',
    'config/albums/**/*.*',
    'config/**/*.*',
    'web/index.html',
    'web/main.js',
    'web/style.css',
    'web/fonts/*.*',
    'web/images/*.*',
}

escrow_ignore {
    'server/*.lua',
    'config/*.js',
    'config/albums/**/*.*',
    'config/**/*.*',
    'web/index.html',
    'web/main.js',
    'web/style.css',
    'web/fonts/*.*',
    'web/images/*.*',
}

dependencies {
    "/native:0xA61C8FC6"
}

lua54 'yes'
dependency '/assetpacks'