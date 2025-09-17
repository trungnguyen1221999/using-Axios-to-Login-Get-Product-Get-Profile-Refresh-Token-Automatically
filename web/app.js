class Https {
  constructor() {
    this.axios = axios.create({
      baseURL: "http://localhost:4000/",
      timeout: 5000,
      headers: { "Content-Type": "application/json" },
    });
    this.refreshRequest = null;
    this.axios.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem("access_token");
        if (token) {
          config.headers["Authorization"] = "Bearer " + token;
        }
        return config;
      },
      (error) => {
        console.log(error);

        return Promise.reject(error);
      }
    );
    this.axios.interceptors.response.use(
      (res) => {
        return res.data;
      },
      (error) => {
        console.log(error);
        if (
          error.response.status === 401 &&
          error.response.data.name === "EXPIRED_ACCESS_TOKEN"
        ) {
          this.refreshRequest = this.refreshRequest
            ? this.refreshRequest
            : refreshToken().finally(() => {
                this.refreshRequest = null;
              });
          return this.refreshRequest.then((newToken) => {
            error.response.headers["Authorization"] = "Bearer " + newToken;
            return this.axios.request(error.config);
          });
        }
        return Promise.reject(error);
      }
    );
  }
  get(url) {
    return this.axios.get(url);
  }
  post(url, data) {
    return this.axios.post(url, data);
  }
}
const https = new Https();

const refreshToken = async () => {
  try {
    const refresh_token = localStorage.getItem("refresh_token");
    const res = await https.post("refresh-token", { refresh_token });
    localStorage.setItem("access_token", res.data.access_token);
  } catch (err) {
    console.log(err);
  }
};

const getProducts = async () => {
  try {
    const res = await https.get("products");
    console.log(res);
  } catch (err) {
    console.log(err);
  }
};

const getProfile = async () => {
  try {
    const res = await https.get("profile");
    console.log(res);
  } catch (err) {
    console.log(err);
  }
};

document.getElementById("btn-login").onclick = async (e) => {
  e.preventDefault();
  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;
  try {
    const res = await https.post("login", { username, password });
    localStorage.setItem("access_token", res.data.access_token);
    localStorage.setItem("refresh_token", res.data.refresh_token);
  } catch (err) {
    console.log(err);
  }
};

document.getElementById("btn-get-profile").onclick = async (e) => {
  e.preventDefault();
  getProfile();
};

document.getElementById("btn-get-products").onclick = async (e) => {
  e.preventDefault();
  getProducts();
};

document.getElementById("btn-get-both").onclick = async (e) => {
  e.preventDefault();
  getProfile();
  getProducts();
};

document.getElementById("btn-refresh-token").onclick = async (e) => {
  e.preventDefault();
  refreshToken();
};
