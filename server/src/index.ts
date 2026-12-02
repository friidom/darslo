import { createApp } from './app.ts'
import { env } from './env.ts'

createApp().listen(env.PORT, () => {
  console.log(`Darslo API → http://localhost:${env.PORT}/api/health`)
})
