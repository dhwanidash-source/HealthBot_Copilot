# Healthbot Frontend (React + Vite)

React replacement for the Streamlit `app.py`. 


## Features

- Phone-number login (`GET /users/phone/{phone}`), with a simple onboarding form for new numbers (`POST /users/onboard`)
- WhatsApp-style dark chat with live token streaming, typing indicator, Markdown rendering and timestamps
- Attach a JPG / PNG image (max 10 MB) — sent as `image_base64` like the Streamlit version
- Edit-profile page (`GET`/`PUT /users/profile/{id}`)
- Chat history is kept while you switch pages and cleared on logout / refresh; the login itself survives a refresh (tab-scoped `sessionStorage`)

## Structure

```
src/
  api.js                 all backend calls + streaming reader
  App.jsx                routing between login / onboarding / chat / profile
  styles.css             plain CSS, dark theme
  components/
    Login.jsx  Onboarding.jsx  Sidebar.jsx
    Chat.jsx  ProfileView.jsx  ProfileForm.jsx
```
