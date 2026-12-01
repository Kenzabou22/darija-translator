import { createApp } from './app.js';
import { createLlm } from './llm/index.js';
import { parseUsers } from './auth.js';

const users = parseUsers(process.env.AUTH_USERS || 'admin:changeme');
const app = createApp({ llm: createLlm(), users });
const port = Number(process.env.PORT) || 8080;
app.listen(port, () => console.log(`Darija translator listening on http://localhost:${port}`));
