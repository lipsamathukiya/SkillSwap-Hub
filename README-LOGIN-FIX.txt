# SkillSwap Hub

## Run the project

1. Open a terminal in `skillswap-hub`.
2. Install dependencies with `npm install`.
3. Start the frontend with `npm run dev`.
4. Start the backend from `backend` using its existing start command.

## Login session separation

Client login data is stored in the current browser tab's `sessionStorage` under `user`.
Admin login data is stored separately in the current browser tab's `sessionStorage` under `admin`.

This keeps Client and Admin sessions isolated between browser tabs. Admin login/logout does not overwrite or clear the Client tab's login, and Client logout does not clear the Admin tab's login. After replacing the old project, log in again in each tab because the previous shared `localStorage` session is no longer used.
