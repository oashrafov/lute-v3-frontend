<h1 align="center">
  <img src="public/images/logo.png" style="vertical-align: -6px" width="48"  />
  Lute 3 React Frontend
</h1>

[Lute](https://github.com/LuteOrg/lute-v3) (Learning Using Texts) is a web application for learning languages by reading texts. The core application is written in Python/Flask.
This repo adds React frontend which works with backend's API endpoints.

 <img src="public/images/screenshot.png" style="vertical-align: -6px" width="1280"  />

Demo: https://lute-v3-frontend.onrender.com _(might need up to a minute for the server to spin up)_

## Built With

![React](https://img.shields.io/badge/React%20-%20%23169ac4?style=for-the-badge&logo=react&logoColor=fff)
![TypeScript](https://img.shields.io/badge/TypeScript%20-%20%233178c6?style=for-the-badge&logo=typescript&logoColor=fff)
![TanStack Router](https://img.shields.io/badge/Router%20-%20%2300bc7d?style=for-the-badge&logo=tanstack&logoColor=fff)
![TanStack Query](https://img.shields.io/badge/Query%20-%20%23fb2c36?style=for-the-badge&logo=tanstack&logoColor=fff)
![Mantine](https://img.shields.io/badge/Mantine%20-%20%23339af0?style=for-the-badge&logo=mantine&logoColor=fff)
![React Hook Form](https://img.shields.io/badge/Hook%20Form%20-%20%23ec5990?style=for-the-badge&logo=reacthookform&logoColor=fff)
![Zod](https://img.shields.io/badge/Zod%20-%20%232b7fff?style=for-the-badge&logo=zod&logoColor=fff)
![Vite](https://img.shields.io/badge/Vite%20-%20%23b39aff?style=for-the-badge&logo=vite&logoColor=fff)

## Installation

Installation will be in two parts. First we install the backend with API endpoints and then this frontend app.

### Backend

Use the `api` branch from the below repo. See installation instructions [here](https://github.com/LuteOrg/lute-v3/wiki/Development).

```
https://github.com/oashrafov/lute-v3/tree/api
```

Install backend and launch it.

### Frontend

Clone this repo.

```sh
git clone https://github.com/oashrafov/lute-v3-frontend.git
```

`cd` into `lute-v3-frontend` and install packages.

```sh
npm install
```

The app calls the backend at `/api` on its own address, and the dev and preview servers forward those requests to the backend. If the backend doesn't run at `http://localhost:5001`, create an `.env` file in the root folder (see `.env.example`) with its url:

```sh
LUTE_BACKEND_URL=http://localhost:5001
```

Build the app.

```sh
npm run build
```

Launch the server.

```sh
npm run preview
```

Your app should be live at http://localhost:4173

### Docker

The image serves the app with nginx on port 1007 and forwards `/api` to the backend. Set the backend url, as the container reaches it, with `LUTE_BACKEND_URL` (default `http://host.docker.internal:5001`, the backend's default port on the Docker host):

```sh
docker run -p 1007:1007 -e LUTE_BACKEND_URL=http://host.docker.internal:5001 oashrafov/lute3-frontend
```

## API types

The app's api types are generated from the backend's OpenAPI spec. The spec snapshot (`openapi/lute.json`) and the generated types (`src/api/schema.d.ts`) are both committed, so the app builds without a running backend. Don't edit either file by hand.

When the backend's api changes, copy its spec into the snapshot and regenerate the types:

```sh
npm run api:sync                             # from Lute at http://localhost:5001
npm run api:sync -- http://localhost:5002    # from Lute at another url
npm run api:sync -- ../lute-v3/openapi.json  # from the spec in a lute-v3 checkout
```

Then commit both files.

`npm run api:types` regenerates the types from the snapshot alone. It runs openapi-typescript through its Node API rather than its CLI, so that file uploads and downloads (`format: binary`) are typed as `Blob` instead of `string`. To check that the committed types match the snapshot:

```sh
npm run api:types && git diff --exit-code src/api/schema.d.ts
```

## End-to-end tests

The Playwright tests click through the app in Chromium. They start their own Lute, from your lute-v3 checkout, on fresh demo data in a temporary folder, and the app's production build, so neither has to be running. They use ports 5099 (Lute) and 5175 (the app).

Install the browser once:

```sh
npx playwright install chromium
```

If the checkout isn't at `../lute-v3`, or its Python isn't in the checkout's `.venv`, set `LUTE_BACKEND_DIR` and `LUTE_PYTHON` in `.env` (see `.env.example`). Then run the tests:

```sh
npm run test:e2e
```
