import { createApp } from './app'; import { PgStore } from './pg-store'; const port=Number(process.env.API_PORT||4000); const store=new PgStore(); createApp(store).listen(port,()=>console.log(`FinCore API listening on ${port} using PostgreSQL`));

