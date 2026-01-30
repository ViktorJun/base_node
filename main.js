const http = require('http');
const fs = require('fs');
const path = require('path');
const filePath = path.resolve(__dirname, './data.txt');

const writeFileAsync = async(path, data) => {
    return new Promise((resolve, reject) => {
        fs.writeFile(path, data, (error) => {
            if (error) {
                return reject(error);
            }
            resolve(data);
        })
    })
}
const readFileAsync = async(path) => {
    return new Promise((resolve, reject) => {
        fs.readFile(path, 'utf8', (error, data) => {
            if (error) {
                return reject(error);
            }
            resolve(data);
        })
    })
}
async function getItems() {
    if (!fs.existsSync(path.join(__dirname, './data.txt'))) {
        const data = JSON.stringify(createMockData(), null, 2);
        await writeFileAsync(filePath, data);
    }
    const text = await readFileAsync(filePath);
    return JSON.parse(text);
}
function createMockData() {
    return [
        { "id": 1, "name": "Ivan" },
        { "id": 2, "name": "Anna" },
        { "id": 3, "name": "Pavel" },
        { "id": 4, "name": "Olga" },
        { "id": 5, "name": "Sergey" },
        { "id": 6, "name": "Maria" },
        { "id": 7, "name": "Dmitry" },
        { "id": 8, "name": "Elena" },
        { "id": 9, "name": "Nikita" },
        { "id": 10, "name": "Svetlana" }
    ]
}

function readData() {
    return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
}
function writeData(data) {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}
const server = http.createServer((req, res) => {
    const { method, url } = req;
    if(method === 'GET' && url === '/items') {
        const itemsFromFile = readData();
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(itemsFromFile));
        return;
    }
    if(method === 'POST' && url === '/items') {
        let body = '';
        req.on('data', (chunk) => {
            body += chunk.toString();
        })
        req.on('end', () => {
            const { name } = JSON.parse(body);
            const items = readData();
            const newItem = {
                id: items.length ? items[items.length - 1].id + 1 : 1,
                name
            };
            items.push(newItem);
            writeData(items);
            res.writeHead(201, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(newItem));
        })
        return;
    }
    if(method === 'PUT' && url.startsWith('/items/')) {
        const id = Number(url.split('/')[2]);
        let body = '';
        req.on('data', (chunk) => {
            body += chunk.toString();
        })
        req.on('end', () => {
            const { name } = JSON.parse(body);
            const items = readData();
            const newItem = items.find(item => item.id === id);
            if(!newItem) {
                res.writeHead(404);
                res.end(JSON.stringify({ message: 'Item not found' }));
                return;
            }
            newItem.name = name;
            writeData(items);
            res.writeHead(200);
            res.end(JSON.stringify(newItem));
        })
        return;
    }
    if(method === 'DELETE' && url.startsWith('/items/')) {
        const id = Number(url.split('/')[2]);
        let body = '';
        req.on('data', (chunk) => {
            body += chunk.toString();
        })
        req.on('end', () => {
            const items = readData();
            const newItems = items.filter(item => item.id !== id);
            if(!newItems) {
                res.writeHead(404);
                res.end(JSON.stringify({ message: 'Item not found' }));
                return;
            }
            writeData(newItems);
            res.writeHead(200);
            res.end(JSON.stringify(newItems));
        })
        return;
    }
    res.writeHead(404);
    res.end(JSON.stringify({ message: 'Not found' }));
});
let items = [];
getItems()
    .then((data) => {
        items = data;
        server.listen(3000, () => {
            console.log('Server is running on http://localhost:3000');
        });
    })
    .catch((error) => {
        console.error('Failed to load items:', error);
    });