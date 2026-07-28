# 栖田智慧农业数字孪生平台

## 启动真实 AI

1. 复制 `.env.example` 为 `.env`。
2. 在 `.env` 填写模型服务商提供的 `AI_API_KEY`、`AI_BASE_URL` 和 `AI_MODEL`。
3. 在此目录运行：

   ```powershell
   npm start
   ```

4. 浏览器打开 `http://localhost:4173`。

平台通过本地 `server.mjs` 代理请求模型服务，密钥仅保留在 `.env`，不会下发到浏览器。该服务兼容 OpenAI Chat Completions 格式的 API；其他兼容服务只需替换 `.env` 中的地址和模型名。

DeepSeek 的 Anthropic 兼容地址（例如以 `/anthropic` 结尾）会自动使用 Anthropic Messages 格式，无需修改前端。

未配置 API 时，页面仍能浏览数字孪生、数据洞察和生产运营功能；输入框会明确提示缺少配置。
