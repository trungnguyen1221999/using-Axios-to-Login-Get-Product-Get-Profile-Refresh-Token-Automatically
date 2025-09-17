# Axios API Client with Refresh Token Support

This project demonstrates a JavaScript/Frontend setup using **Axios** to call APIs from `localhost`, including:

- Login
- Fetching products
- Fetching user profile
- Automatic refresh of expired access tokens
- Storing access and refresh tokens in `localStorage`

---

## Features

1. **Axios wrapped in a Class**
   - Centralizes API logic in a reusable `Http` class.
   - Provides `get` and `post` methods for making API calls.
   - Constructor initializes the Axios instance with base URL and timeout.

2. **Request Interceptor**
   - Automatically attaches the `Authorization` header with the `access_token` from `localStorage`.
   - Ensures that all requests use the latest access token.

3. **Response Interceptor**
   - Handles API responses globally.
   - Detects `401 Unauthorized` errors caused by expired access tokens (`EXPIRED_ACCESS_TOKEN`).
   - Calls `refreshToken()` to obtain a new access token.
   - Retries the failed request automatically with the new token.

4. **Refresh Token Mechanism**
   - Stores both `access_token` and `refresh_token` in `localStorage`.
   - When an access token expires:
     1. The first request triggers `refreshToken()`.
     2. Other requests wait for the token to refresh.
     3. Once refreshed, all failed requests retry automatically.
   - Avoids multiple concurrent refresh token calls by using a shared promise: `this.refreshTokenRequest`.

5. **Token Retry Algorithm**
   ```text
   1. Intercept a failed response with 401 and EXPIRED_ACCESS_TOKEN.
   2. Check if a refresh request is already running (this.refreshTokenRequest):
      - If yes, wait for it to complete.
      - If no, call refreshToken() and store the promise in this.refreshTokenRequest.
   3. When refreshToken() succeeds:
      - Save the new access token in localStorage.
      - Retry the failed request using the new token.
      - Reset this.refreshTokenRequest to null.
   4. If refreshToken() fails:
      - Reject the original request with an error.
      - Optionally, redirect to login or clear localStorage.
6. **Avoiding Multiple Refresh Calls**
   ```text
    - Using a cached promise in this.refreshTokenRequest ensures that even if multiple API requests fail simultaneously, only one refresh token request is made.
    - All other requests wait for the shared promise and retry automatically after success.
