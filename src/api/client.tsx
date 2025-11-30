import axios from 'axios/dist/axios';

const API_BASE = 'http://92.5.79.20:3000';
const client = axios.create({
  baseURL: API_BASE,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

export default client;
