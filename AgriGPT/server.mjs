import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT || 4173);

function parseEnv(text) {
  return text.split(/\r?\n/).reduce((values, line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) return values;
    const separator = trimmed.indexOf('=');
    if (separator === -1) return values;
    const key = trimmed.slice(0, separator).trim();
    const rawValue = trimmed.slice(separator + 1).trim();
    values[key] = rawValue.replace(/^['"]|['"]$/g, '');
    return values;
  }, {});
}

async function loadConfig() {
  try {
    const envFile = await readFile(path.join(root, '.env'), 'utf8');
    return { ...parseEnv(envFile), ...process.env };
  } catch {
    return process.env;
  }
}

function hasAiConfig(config) {
  const values = [config.AI_API_KEY, config.AI_BASE_URL, config.AI_MODEL];
  return values.every(value => (
    typeof value === 'string'
    && value.trim().length > 0
    && !/replace-with|your-provider|your-model-id/i.test(value)
  ));
}

function sendJson(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(body));
}

async function readRequestJson(req) {
  let body = '';
  for await (const chunk of req) {
    body += chunk;
    if (body.length > 24_000) throw new Error('请求内容过长');
  }
  return JSON.parse(body || '{}');
}

function buildSystemPrompt(context) {
  const farmContext = typeof context === 'string' ? context.slice(0, 4_000) : '暂无场景数据';
  return `你是“栖田 AI”，一个服务于智慧农业数字孪生平台的农业决策助手。\n\n工作边界：\n- 平台基于农场运营数据、预测模型和管理规则生成分析与建议，不直接控制现场设备。\n- 不要声称已经执行实际灌溉、施肥或其他现场动作；使用“建议”“计划”“分析结果”等准确表述。\n- 以简洁、可操作的中文回答。优先给出判断、依据与下一步。\n- 当信息不足时，提出一个最关键的澄清问题，不要编造田间观测。\n- 对高风险的农业建议，提示用户在现实部署前由农艺师或当地技术人员复核。\n\n当前数字孪生状态：\n${farmContext}`;
}

async function askModel({ message, context }) {
  const config = await loadConfig();
  const apiKey = config.AI_API_KEY;
  const baseUrl = (config.AI_BASE_URL || '').replace(/\/$/, '');
  const model = config.AI_MODEL;
  if (!hasAiConfig(config)) {
    const missing = [!apiKey && 'AI_API_KEY', !baseUrl && 'AI_BASE_URL', !model && 'AI_MODEL'].filter(Boolean).join('、');
    const error = new Error(`尚未配置 ${missing}`);
    error.statusCode = 503;
    throw error;
  }

  const useAnthropicFormat = config.AI_API_STYLE === 'anthropic' || /\/anthropic$/i.test(baseUrl);
  const endpoint = useAnthropicFormat ? `${baseUrl}/v1/messages` : `${baseUrl}/chat/completions`;
  const requestOptions = useAnthropicFormat
    ? {
        model,
        max_tokens: 1024,
        system: buildSystemPrompt(context),
        messages: [{ role: 'user', content: message }],
      }
    : {
        model,
        temperature: 0.35,
        messages: [
          { role: 'system', content: buildSystemPrompt(context) },
          { role: 'user', content: message },
        ],
      };

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(useAnthropicFormat
        ? { 'x-api-key': apiKey, 'anthropic-version': '2023-06-01' }
        : { Authorization: `Bearer ${apiKey}` }),
    },
    body: JSON.stringify(requestOptions),
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = payload?.error?.message || `模型服务返回 HTTP ${response.status}`;
    const error = new Error(detail);
    error.statusCode = response.status;
    throw error;
  }
  const reply = useAnthropicFormat
    ? payload?.content?.find?.(block => block.type === 'text')?.text
    : payload?.choices?.[0]?.message?.content;
  if (!reply || typeof reply !== 'string') {
    const error = new Error('模型服务未返回可用文本');
    error.statusCode = 502;
    throw error;
  }
  return { reply: reply.trim(), model };
}

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
};

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);

  if (req.method === 'GET' && url.pathname === '/api/health') {
    const config = await loadConfig();
    return sendJson(res, 200, {
      configured: hasAiConfig(config),
      model: config.AI_MODEL || null,
    });
  }

  if (req.method === 'POST' && url.pathname === '/api/chat') {
    try {
      const { message, context } = await readRequestJson(req);
      if (typeof message !== 'string' || !message.trim()) return sendJson(res, 400, { error: '请输入消息内容。' });
      const result = await askModel({ message: message.trim().slice(0, 4_000), context });
      return sendJson(res, 200, result);
    } catch (error) {
      return sendJson(res, error.statusCode || 500, { error: error.message || 'AI 服务暂时不可用。' });
    }
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') return sendJson(res, 405, { error: '不支持的请求方法。' });
  const relativePath = url.pathname === '/' ? '/index.html' : decodeURIComponent(url.pathname);
  const filePath = path.resolve(root, `.${relativePath}`);
  if (!filePath.startsWith(root)) return sendJson(res, 403, { error: '访问被拒绝。' });

  try {
    const fileInfo = await stat(filePath);
    if (!fileInfo.isFile()) return sendJson(res, 404, { error: '文件不存在。' });
    const content = await readFile(filePath);
    res.writeHead(200, {
      'Content-Type': mimeTypes[path.extname(filePath)] || 'application/octet-stream',
      'Cache-Control': 'no-store, max-age=0',
    });
    res.end(req.method === 'HEAD' ? undefined : content);
  } catch {
    sendJson(res, 404, { error: '文件不存在。' });
  }
});

server.on('error', error => {
  if (error.code === 'EADDRINUSE') {
    console.log(`栖田平台已在运行：http://localhost:${port}`);
    console.log('无需重复执行 npm start；直接在浏览器打开上述地址即可。');
    process.exit(0);
  }
  console.error('平台服务启动失败：', error.message);
  process.exit(1);
});

server.listen(port, () => {
  console.log(`栖田平台已启动：http://localhost:${port}`);
});
