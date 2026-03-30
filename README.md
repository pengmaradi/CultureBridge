# React + TypeScript + Vite

install project: `cd frontend` `npm i`

frontend start with `npm run dev`

## Install test dependencies

`npm i -D vitest jsdom @testing-library/react @testing-library/jest-dom @types/jsdom`

option `npm install -D @testing-library/user-event`

```vite.config.ts
/// <reference types="vitest" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    css: true,
  },
})
```


###### vitest: run `npx vitest --ui` or `npm test`
