
import api from './api';

async function testBackendConnection() {
  try {
    const response = await api.get('/ai/health');

    console.log('Backend connection successful!');
    console.log('Response:', response.data);
  } catch (error) {
    console.error('Backend connection failed:', error);
  }
}

testBackendConnection();
