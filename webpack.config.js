const path = require('path');

module.exports = {
    entry: {
      home: './src/newsletter.js',
      register: './src/register.js',
      hack2nightRegister: './src/hack2night-register.js',
      admin: './src/admin.js'
    },
    output: {
      filename: '[name].bundle.js',
      path: path.resolve(__dirname, 'public/sys')
    },
    mode: 'development',
    optimization: {
      splitChunks: {
        cacheGroups: {
          commons: {
            test: /[\\/]src[\\/]firebase\.js$/,
            name: 'firebase',
            chunks: 'all',
          }
        }
      }
    }
};