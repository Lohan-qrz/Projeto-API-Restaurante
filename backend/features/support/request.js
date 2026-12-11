import { PassThrough, Readable } from 'node:stream';

export function request(app, { method = 'GET', path, token, body }) {
  return new Promise((resolve, reject) => {
    const payload = body === undefined ? '' : JSON.stringify(body);
    const req = Readable.from(payload ? [Buffer.from(payload)] : []);
    req._read = req._read.bind(req);
    req.method = method;
    req.url = path;
    req.originalUrl = path;
    req.baseUrl = '';
    req.headers = {
      ...(payload
        ? {
            'content-type': 'application/json',
            'content-length': Buffer.byteLength(payload),
          }
        : {}),
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    };
    req.socket = { encrypted: false, remoteAddress: '127.0.0.1' };
    req.connection = req.socket;

    const res = new PassThrough();
    res._write = (_chunk, _encoding, callback) => callback();
    res._read = () => {};
    const headers = new Map();
    const chunks = [];
    let headersSent = false;
    res.statusCode = 200;
    res.locals = {};
    res.setHeader = (name, value) =>
      headers.set(String(name).toLowerCase(), value);
    res.getHeader = (name) => headers.get(String(name).toLowerCase());
    res.getHeaders = () => Object.fromEntries(headers);
    res.hasHeader = (name) => headers.has(String(name).toLowerCase());
    res.removeHeader = (name) => headers.delete(String(name).toLowerCase());
    res.writeHead = (status, responseHeaders = {}) => {
      res.statusCode = status;
      for (const [name, value] of Object.entries(responseHeaders))
        res.setHeader(name, value);
      headersSent = true;
      return res;
    };
    const write = res.write.bind(res);
    res.write = (chunk, ...args) => {
      headersSent = true;
      if (chunk) chunks.push(Buffer.from(chunk));
      return write(chunk, ...args);
    };
    const end = res.end.bind(res);
    res.end = (chunk, ...args) => {
      headersSent = true;
      if (chunk) chunks.push(Buffer.from(chunk));
      const result = end(chunk, ...args);
      resolve({
        status: res.statusCode,
        headers: Object.fromEntries(headers),
        body: Buffer.concat(chunks).toString(),
      });
      return result;
    };
    Object.defineProperty(res, 'headersSent', { get: () => headersSent });
    res.on('error', reject);
    app.handle(req, res, reject);
  });
}
