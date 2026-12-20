const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
module.exports = {
  entry: './src/index.js',
  output: {
    path: path.resolve(__dirname, 'docs'),
    filename: 'main.[contenthash].js',
    publicPath: './',
    clean: true,
  },
  resolve: { extensions: ['.js', '.jsx'] },
  module: {
    rules: [
      {
        test: /\.jsx?$/,
        exclude: /node_modules/,
        use: {
          loader: 'babel-loader',
          options: { presets: [['@babel/preset-react', { runtime: 'automatic' }]] },
        },
      },
      { test: /\.css$/i, use: ['style-loader', 'css-loader'] },
      { test: /\.(ttf|woff2?|png|jpe?g|webp|mp4)$/i, type: 'asset/resource' },
      { test: /\.svg$/i, type: 'asset/resource' },
    ],
  },
  plugins: [new HtmlWebpackPlugin({ template: './src/index.html' })],
  devServer: {
    host: '127.0.0.1', port: 3000,
    setupMiddlewares(middlewares, server) {
      server.app.use('/api/chat', require('./server/chat.cjs')());
      return middlewares;
    },
  },
};
