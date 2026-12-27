const http = require('http');
const fs = require('fs');
const path = require('path');

const publicPath = path.resolve(__dirname, '..', 'public');
const port = process.env.PORT || 3000;
const contentTypes = {
    '.css': 'text/css; charset=utf-8',
    '.html': 'text/html; charset=utf-8',
    '.ico': 'image/x-icon',
    '.js': 'application/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.png': 'image/png',
    '.svg': 'image/svg+xml',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg'
};

const server = http.createServer((req, res) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
        res.writeHead(405, { Allow: 'GET, HEAD' });
        return res.end();
    }

    let pathname;
    try {
        pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    } catch (error) {
        res.writeHead(400);
        return res.end('Bad Request');
    }

    const requestedPath = path.resolve(publicPath, '.' + pathname);
    if (requestedPath !== publicPath && !requestedPath.startsWith(publicPath + path.sep)) {
        res.writeHead(403);
        return res.end('Forbidden');
    }

    fs.stat(requestedPath, (error, stats) => {
        const filePath = !error && stats.isFile()
            ? requestedPath
            : path.join(publicPath, 'index.html');

        fs.readFile(filePath, (readError, content) => {
            if (readError) {
                res.writeHead(404);
                return res.end('Not Found');
            }
            res.writeHead(200, {
                'Content-Type': contentTypes[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
                'X-Content-Type-Options': 'nosniff'
            });
            if (req.method === 'HEAD') return res.end();
            res.end(content);
        });
    });
});

server.listen(port, () => {
    console.log('Server is up!');
});
